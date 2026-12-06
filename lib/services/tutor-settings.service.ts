import type { UseQueryOptions } from "@tanstack/react-query";

import { unwrapApiData } from "@/lib/axios/api-unwrap";
import { useGet, usePut } from "@/lib/axios/query";
import type { ApiResponse, PaymentSettings, TeachingSettings } from "@/types";

// ─── Query keys ──────────────────────────────────────────────────────────────

export const TUTOR_SETTINGS_QUERY_KEY = ["tutor-settings"] as const;

// ─── Actions ─────────────────────────────────────────────────────────────────

/**
 * Cài đặt gia sư: giảng dạy (`teaching`/`updateTeaching`) và thanh toán (`payment`/`updatePayment`).
 * Call site chỉ cần 1 nhóm thì tắt query còn lại qua `{ teachingOptions: { enabled: false } }` /
 * `{ paymentOptions: { enabled: false } }` để tránh request thừa.
 */
export function useTutorSettingsActions(args?: {
  teachingOptions?: Omit<
    UseQueryOptions<ApiResponse<TeachingSettings>, Error, TeachingSettings>,
    "queryKey" | "queryFn"
  >;
  paymentOptions?: Omit<
    UseQueryOptions<ApiResponse<PaymentSettings>, Error, PaymentSettings>,
    "queryKey" | "queryFn"
  >;
}) {
  const teaching = useGet<ApiResponse<TeachingSettings>, TeachingSettings>(
    [...TUTOR_SETTINGS_QUERY_KEY, "teaching"],
    "/settings/teaching",
    {
      select: (raw) => unwrapApiData<TeachingSettings>(raw),
      ...args?.teachingOptions,
    },
  );

  const updateTeaching = usePut<ApiResponse<TeachingSettings>, TeachingSettings>(
    "/settings/teaching",
  );

  const payment = useGet<ApiResponse<PaymentSettings>, PaymentSettings>(
    [...TUTOR_SETTINGS_QUERY_KEY, "payment"],
    "/settings/payment",
    {
      select: (raw) => unwrapApiData<PaymentSettings>(raw),
      ...args?.paymentOptions,
    },
  );

  const updatePayment = usePut<ApiResponse<PaymentSettings>, PaymentSettings>(
    "/settings/payment",
  );

  return { teaching, updateTeaching, payment, updatePayment };
}
