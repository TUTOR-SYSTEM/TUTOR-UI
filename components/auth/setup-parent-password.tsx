"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { useForm } from "react-hook-form";
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Lock } from "lucide-react";

import { Button } from "@/components/ui/button.ui";
import { handleFormApiError } from "@/lib/axios/form-error";
import { useAuthCopy } from "@/hooks/useAuthCopy.hook";
import { useAuthActions } from "@/lib/services/auth.service";
import { newPasswordError } from "@/lib/auth/password-policy";
import { AuthSubmitButton, AuthTextField } from "./auth-ui";

type SetupFormValues = {
  password: string;
  confirmPassword: string;
};

/**
 * Parent opens the one-time link from the mail and chooses their own password. The token is the
 * `token` query parameter; the server consumes it once and verifies the address with it.
 */
export const SetupParentPassword = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const { resetPassword: t, shared } = useAuthCopy();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [done, setDone] = useState(false);

  const form = useForm<SetupFormValues>({
    defaultValues: { password: "", confirmPassword: "" },
  });
  const { setupParentPassword: setupMutation } = useAuthActions();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    form.clearErrors();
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

    setupMutation.mutate(
      { token, password: values.password },
      {
        onSuccess: () => setDone(true),
        onError: (error) =>
          handleFormApiError<SetupFormValues>(
            error,
            form.setError,
            t.errorFallback,
          ),
      },
    );
  };

  const rootError =
    form.formState.errors.root?.message ??
    form.formState.errors.root?.serverError?.message;

  if (!token) {
    return (
      <div className="flex flex-col items-center gap-5 text-center">
        <h1 className="text-2xl font-bold text-foreground">
          Liên kết không hợp lệ
        </h1>
        <p className="text-sm text-muted-foreground">
          Hãy mở lại liên kết trong email mới nhất.
        </p>
      </div>
    );
  }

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
      <div>
        <h1 className="text-3xl font-bold text-foreground">Tạo mật khẩu</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Chọn mật khẩu để đăng nhập tài khoản phụ huynh. Liên kết này chỉ dùng được một lần.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <AuthTextField
          id="setup-password"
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
          id="setup-confirm"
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
          pending={setupMutation.isPending}
          pendingLabel={t.pendingLabel}
        >
          {t.submit}
        </AuthSubmitButton>

        {rootError ? (
          <p className="text-center text-xs text-red-500">{rootError}</p>
        ) : null}
      </form>

      <div className="flex items-center justify-center gap-1.5 text-sm">
        <Link
          href="/login"
          className="flex items-center gap-1.5 text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {shared.backToLogin}
        </Link>
      </div>
    </div>
  );
};

export default SetupParentPassword;
