"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Mail } from "lucide-react";

import { useAuthCopy } from "@/hooks/useAuthCopy.hook";
import { OTP_RESEND_COOLDOWN_SECONDS } from "@/lib/auth/otp";
import { showFormApiError } from "@/lib/axios/form-error";
import { useAuthActions } from "@/lib/services/auth.service";
import { AuthSubmitButton, AuthTextField } from "./auth-ui";

type ResendVerifyEmailFormValues = { email: string };

/** Xin liên kết xác minh mới khi liên kết trong email thiếu mã, sai hoặc đã hết hạn. */
export const ResendVerifyEmail = () => {
  const { verifyEmail: t, shared } = useAuthCopy();
  const [sent, setSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const form = useForm<ResendVerifyEmailFormValues>({
    defaultValues: { email: "" },
  });
  const { resendVerifyEmail } = useAuthActions();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    form.clearErrors();
    setSent(false);
    const email = form.getValues("email").trim();
    if (!email) {
      form.setError("email", { message: shared.requiredField });
      return;
    }
    resendVerifyEmail.mutate(
      { email },
      {
        onSuccess: () => {
          setSent(true);
          setCooldown(OTP_RESEND_COOLDOWN_SECONDS);
          toast.success(t.resendToast);
        },
        onError: (error: Error) => {
          showFormApiError<ResendVerifyEmailFormValues>(error, form.setError, ["email"], t.resendErrorFallback);
        },
      },
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex w-full flex-col gap-4 text-left"
    >
      <AuthTextField
        id="resend-verify-email"
        type="email"
        label={t.resendEmailLabel}
        autoComplete="email"
        placeholder={t.resendEmailPlaceholder}
        icon={<Mail className="size-4" aria-hidden />}
        error={form.formState.errors.email?.message}
        {...form.register("email")}
      />

      <AuthSubmitButton
        pending={resendVerifyEmail.isPending}
        disabled={cooldown > 0}
        withArrow={false}
      >
        {cooldown > 0
          ? t.resendIn.replace("{s}", String(cooldown))
          : t.resendSubmit}
      </AuthSubmitButton>

      {/* BE trả lời giống nhau cho mọi địa chỉ, nên không khẳng định email có tài khoản. */}
      {sent ? (
        <p
          role="status"
          className="rounded-xl bg-muted px-4 py-3 text-center text-sm text-muted-foreground"
        >
          {t.resendSent}
        </p>
      ) : null}    </form>
  );
};

export default ResendVerifyEmail;
