"use client";

import { useCallback, useSyncExternalStore } from "react";
import { toast } from "sonner";

import { OTP_RESEND_COOLDOWN_SECONDS } from "@/lib/auth/otp";
import { readLastSentAt, readResetSession, saveResetSession } from "@/lib/auth/reset-session";
import { getErrorMessage } from "@/lib/axios/api-error";
import { unwrapApiData } from "@/lib/axios/api-unwrap";
import { useAuthActions } from "@/lib/services/auth.service";
import { ApiError } from "@/types";
import type {
  ForgotPasswordPayload,
  ForgotPasswordResponse,
} from "@/types/auth.types";

function subscribeEverySecond(onTick: () => void) {
  const timer = setInterval(onTick, 1000);
  return () => clearInterval(timer);
}

/** Số giây còn phải chờ, tính từ lần gửi gần nhất của `key` nên giữ nguyên khi đổi màn hoặc tải lại. */
function secondsLeft(key: string): number {
  const sentAt = readLastSentAt(key);
  if (!sentAt) return 0;
  const elapsed = Math.floor((Date.now() - sentAt) / 1000);
  return Math.min(
    OTP_RESEND_COOLDOWN_SECONDS,
    Math.max(0, OTP_RESEND_COOLDOWN_SECONDS - elapsed),
  );
}

type ResendOptions = {
  key: string;
  copy: { success: string; error: string };
  /** `key` hiện hành sau khi gửi lại; khác `key` cũ khi yêu cầu cũ đã hết hạn. */
  onResent: (key: string) => void;
  /** Yêu cầu đã hết hạn và không còn email để tạo yêu cầu mới. */
  onExpired: () => void;
};

/** Gửi lại mã đặt lại mật khẩu theo `key`, dùng chung cho /forgot-password và /verify-otp. */
export function useResendResetCode({ key, copy, onResent, onExpired }: ResendOptions) {
  const { forgotPassword } = useAuthActions();
  const cooldown = useSyncExternalStore(
    subscribeEverySecond,
    useCallback(() => secondsLeft(key), [key]),
    () => 0,
  );

  const send = (payload: ForgotPasswordPayload, email?: string) => {
    forgotPassword.mutate(payload, {
      onSuccess: (raw: unknown) => {
        const nextKey = unwrapApiData<ForgotPasswordResponse>(raw).key;
        if (!nextKey) {
          toast.error(copy.error);
          return;
        }
        // Mã cũ hết hiệu lực khi có mã mới, nên không giữ `otp` đã nhập.
        saveResetSession({ key: nextKey, email, sentAt: Date.now() });
        toast.success(copy.success);
        onResent(nextKey);
      },
      onError: (error: Error) => {
        // 400 khi gửi bằng `key`: yêu cầu đã hết hạn. Còn email thì tạo yêu cầu mới.
        const expired =
          "key" in payload && error instanceof ApiError && error.statusCode === 400;
        if (expired && email) {
          send({ email }, email);
          return;
        }
        toast.error(getErrorMessage(error, copy.error));
        if (expired) onExpired();
      },
    });
  };

  const resend = () => {
    const session = readResetSession();
    send({ key }, session?.key === key ? session.email : undefined);
  };

  return { resend, cooldown, isPending: forgotPassword.isPending };
}
