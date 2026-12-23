"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { FormEvent } from "react";
import { toast } from "sonner";
import { ArrowLeft, Mail, ShieldCheck } from "lucide-react";

import { OtpInput } from "@/components/ui/otp-input.ui";
import { Button } from "@/components/ui/button.ui";
import { useAuthCopy } from "@/hooks/useAuthCopy.hook";
import { useResendResetCode } from "@/hooks/useResendResetCode.hook";
import { useAuthActions } from "@/lib/services/auth.service";
import { getErrorMessage } from "@/lib/axios";
import {
  isResetKey,
  readResetSession,
  saveResetSession,
  verifyOtpUrl,
} from "@/lib/auth/reset-session";
import {
  OTP_LENGTH,
  isCompleteOtp,
  isOtpError,
} from "@/lib/auth/otp";
import { ApiError } from "@/types";
import { AuthSubmitButton, AuthTextField } from "./auth-ui";

const noSubscribe = () => () => {};

/**
 * Bước 1 của đặt lại mật khẩu: nhập mã 6 số trong email, rồi chuyển sang /reset-password.
 * URL chỉ mang `key` do BE cấp, không mang email.
 * `POST /auth/verify-otp` kiểm mã nhưng không tiêu mã; BE kiểm lại lần nữa khi gửi mật khẩu mới.
 */
export const VerifyOtp = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { verifyOtp: t, shared } = useAuthCopy();
  const { verifyResetOtp } = useAuthActions();

  const key = searchParams.get("key") ?? "";
  const validKey = isResetKey(key);
  // Email chỉ để hiển thị; mở link ở tab khác thì không có, nhưng `key` vẫn đủ để đặt lại mật khẩu.
  const email = useSyncExternalStore(
    noSubscribe,
    () => {
      const session = readResetSession();
      return session?.key === key ? (session.email ?? "") : "";
    },
    () => "",
  );
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);

  useEffect(() => {
    if (!validKey) router.replace("/forgot-password");
  }, [validKey, router]);

  const { resend, cooldown, isPending: resending } = useResendResetCode({
    key,
    copy: { success: t.codeResent, error: t.errorFallback },
    onResent: (nextKey) => {
      setOtp("");
      setOtpError(null);
      if (nextKey !== key) router.replace(verifyOtpUrl(nextKey));
    },
    onExpired: () => router.replace("/forgot-password"),
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setOtpError(null);
    if (!isCompleteOtp(otp)) {
      setOtpError(t.otpIncomplete);
      return;
    }
    verifyResetOtp.mutate(
      { key, otp },
      {
        onSuccess: () => {
          const session = readResetSession();
          saveResetSession({ ...(session?.key === key ? session : {}), key, otp });
          router.push("/reset-password");
        },
        onError: (error) => {
          // Chỉ lỗi validate (422) của mã báo dưới ô nhập; 400 (mã sai/hết hạn) và lỗi khác thì toast.
          const message = getErrorMessage(error, t.verifyErrorFallback);
          if (error instanceof ApiError && error.statusCode === 422 && isOtpError(error))
            setOtpError(message);
          else toast.error(message);
        },
      },
    );
  };

  if (!validKey) return null;

  return (
    <div className="flex flex-col gap-7">
      <div>
        <h1 className="text-3xl font-bold text-foreground">{t.heading}</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">{t.subtitle}</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {email ? (
          <AuthTextField
            id="verify-email"
            type="email"
            label={t.emailLabel}
            icon={<Mail className="size-4" aria-hidden />}
            value={email}
            readOnly
            disabled
          />
        ) : null}

        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-foreground">
            {t.otpLabel}
          </span>
          <OtpInput
            length={OTP_LENGTH}
            value={otp}
            onChange={(v) => {
              setOtp(v);
              setOtpError(null);
            }}
            aria-label={t.otpLabel}
          />
          {otpError ? (
            <p className="text-xs text-red-500">{otpError}</p>
          ) : (
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="size-3.5" aria-hidden />
              {t.otpHint}
            </p>
          )}
        </div>

        <AuthSubmitButton pending={verifyResetOtp.isPending}>
          {t.submit}
        </AuthSubmitButton>
      </form>

      <div className="flex flex-col items-center gap-3 text-sm">
        <Button
          type="button"
          variant="link"
          onClick={resend}
          disabled={cooldown > 0 || resending}
          className="h-auto! font-medium text-primary transition-colors hover:text-primary-hover hover:no-underline disabled:cursor-not-allowed disabled:text-muted-foreground"
        >
          {cooldown > 0
            ? t.resendIn.replace("{s}", String(cooldown))
            : t.resendCode}
        </Button>
        <Link
          href="/login"
          className="flex items-center justify-center gap-1.5 text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {shared.backToLogin}
        </Link>
      </div>
    </div>
  );
};

export default VerifyOtp;
