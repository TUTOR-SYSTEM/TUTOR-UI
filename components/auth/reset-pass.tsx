"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Lock } from "lucide-react";

import { Button } from "@/components/ui/button.ui";
import { getErrorMessage } from "@/lib/axios/api-error";
import { handleFormApiError } from "@/lib/axios/form-error";
import { useAuthCopy } from "@/hooks/useAuthCopy.hook";
import { useAuthActions } from "@/lib/services/auth.service";
import { newPasswordError } from "@/lib/auth/password-policy";
import {
  clearResetSession,
  readResetSession,
  saveResetSession,
  verifyOtpUrl,
} from "@/lib/auth/reset-session";
import type { ResetSession } from "@/lib/auth/reset-session";
import { isOtpError } from "@/lib/auth/otp";
import { AuthSubmitButton, AuthTextField } from "./auth-ui";

type ResetPasswordFormValues = {
  password: string;
  confirmPassword: string;
};

/** Bước 2: đặt mật khẩu mới. `key` + mã OTP lấy từ bước /verify-otp (sessionStorage). */
export const ResetPass = () => {
  const router = useRouter();
  const { resetPassword: t, shared } = useAuthCopy();

  const [session, setSession] = useState<Required<
    Pick<ResetSession, "key" | "otp">
  > | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [done, setDone] = useState(false);

  const form = useForm<ResetPasswordFormValues>({
    defaultValues: { password: "", confirmPassword: "" },
  });

  const { resetPassword: resetMutation } = useAuthActions();

  useEffect(() => {
    const stored = readResetSession();
    if (!stored?.otp) {
      router.replace(stored ? verifyOtpUrl(stored.key) : "/forgot-password");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSession({ key: stored.key, otp: stored.otp });
  }, [router]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    form.clearErrors();

    if (!session) return;
    const values = form.getValues();
    let valid = true;

    const passwordError = newPasswordError(values.password, {
      tooShort: shared.passwordTooShort,
      tooLong: shared.newPasswordTooLong,
      complexity: shared.passwordComplexity,
    });
    if (passwordError) {
      form.setError("password", { message: passwordError });
      valid = false;
    }
    if (values.password !== values.confirmPassword) {
      form.setError("confirmPassword", { message: t.passwordMismatch });
      valid = false;
    }
    if (!valid) return;

    resetMutation.mutate(
      {
        key: session.key,
        otp: session.otp,
        password: values.password,
        confirmPassword: values.confirmPassword,
      },
      {
        onSuccess: () => {
          clearResetSession();
          setDone(true);
        },
        onError: (error) => {
          // Mã sai/hết hạn: quay lại bước nhập mã.
          if (isOtpError(error)) {
            toast.error(getErrorMessage(error, t.errorFallback));
            saveResetSession({
              ...readResetSession(),
              key: session.key,
              otp: undefined,
            });
            router.replace(verifyOtpUrl(session.key));
            return;
          }
          handleFormApiError<ResetPasswordFormValues>(
            error,
            form.setError,
            t.errorFallback,
          );
        },
      },
    );
  };

  const rootError =
    form.formState.errors.root?.message ??
    form.formState.errors.root?.serverError?.message;

  if (done) {
    return (
      <div className="flex flex-col items-center gap-7 text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <CheckCircle2 className="size-8" aria-hidden />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {t.successTitle}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {t.successSubtitle}
          </p>
        </div>
        <Button
          type="button"
          onClick={() => router.push("/login")}
          className="h-12! w-full! rounded-xl text-sm font-bold shadow-md"
        >
          {t.loginNow}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-7">
      {/* Heading */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">{t.heading}</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">{t.subtitle}</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <AuthTextField
          id="reset-password"
          type={showPassword ? "text" : "password"}
          label={t.passwordLabel}
          autoComplete="new-password"
          placeholder={t.passwordPlaceholder}
          icon={<Lock className="size-4" aria-hidden />}
          error={form.formState.errors.password?.message}
          endAdornment={
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={
                showPassword ? shared.hidePassword : shared.showPassword
              }
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden />
              ) : (
                <Eye className="size-4" aria-hidden />
              )}
            </Button>
          }
          {...form.register("password")}
        />

        <AuthTextField
          id="reset-confirm"
          type={showConfirm ? "text" : "password"}
          label={t.confirmLabel}
          autoComplete="new-password"
          placeholder={t.confirmPlaceholder}
          icon={<Lock className="size-4" aria-hidden />}
          error={form.formState.errors.confirmPassword?.message}
          endAdornment={
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => setShowConfirm((v) => !v)}
              aria-label={
                showConfirm ? shared.hidePassword : shared.showPassword
              }
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {showConfirm ? (
                <EyeOff className="size-4" aria-hidden />
              ) : (
                <Eye className="size-4" aria-hidden />
              )}
            </Button>
          }
          {...form.register("confirmPassword")}
        />

        <AuthSubmitButton
          pending={resetMutation.isPending}
          pendingLabel={t.pendingLabel}
        >
          {t.submit}
        </AuthSubmitButton>

        {rootError ? (
          <p className="text-center text-xs text-red-500">{rootError}</p>
        ) : null}
      </form>

      <div className="flex flex-col items-center gap-3 text-sm">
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

export default ResetPass;
