"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { ArrowLeft, Mail, MailCheck } from "lucide-react";

import { Button } from "@/components/ui/button.ui";
import { showFormApiError } from "@/lib/axios/form-error";
import { unwrapApiData } from "@/lib/axios/api-unwrap";
import { useAuthCopy } from "@/hooks/useAuthCopy.hook";
import { useResendResetCode } from "@/hooks/useResendResetCode.hook";
import { useAuthActions } from "@/lib/services/auth.service";
import { saveResetSession, verifyOtpUrl } from "@/lib/auth/reset-session";
import type { ForgotPasswordResponse } from "@/types/auth.types";
import { AuthSubmitButton, AuthTextField } from "./auth-ui";

type ForgotPasswordFormValues = {
  email: string;
};

const ForgotPass = () => {
  const router = useRouter();
  const { forgotPassword: t, shared } = useAuthCopy();
  const [sentTo, setSentTo] = useState<{ email: string; key: string } | null>(
    null,
  );

  const form = useForm<ForgotPasswordFormValues>({
    defaultValues: { email: "" },
  });

  const { forgotPassword: forgotPasswordMutation } = useAuthActions();

  const mutateOptions = {
    onSuccess: (raw: unknown) => {
      const { key } = unwrapApiData<ForgotPasswordResponse>(raw);
      if (!key) {
        toast.error(t.errorFallback);
        return;
      }
      const email = form.getValues("email").trim();
      saveResetSession({ key, email, sentAt: Date.now() });
      setSentTo({ email, key });
      toast.success(t.sentToast);
    },
    onError: (error: Error) => {
      showFormApiError<ForgotPasswordFormValues>(error, form.setError, ["email"], t.errorFallback);
    },
  };

  // Gửi lại xong thì sang thẳng bước nhập mã, vì mã trong email trước không còn dùng được.
  const { resend, cooldown, isPending: resending } = useResendResetCode({
    key: sentTo?.key ?? "",
    copy: { success: t.resentToast, error: t.resendErrorFallback },
    onResent: (key) => router.push(verifyOtpUrl(key)),
    onExpired: () => setSentTo(null),
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    form.clearErrors();
    const values = form.getValues();
    forgotPasswordMutation.mutate(
      { email: values.email.trim() },
      mutateOptions,
    );
  };

  if (sentTo) {
    return (
      <div className="flex flex-col gap-7">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <MailCheck className="size-8" aria-hidden />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {t.sentTitle}
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {t.sentSubtitle}
            </p>
          </div>
        </div>

        <p className="rounded-xl bg-muted px-4 py-3 text-center text-sm text-muted-foreground">
          {t.sentMessagePrefix}{" "}
          <span className="font-semibold text-foreground">{sentTo.email}</span>.{" "}
          {t.sentMessageSuffix}
        </p>

        <Link
          href={verifyOtpUrl(sentTo.key)}
          className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground shadow-md transition hover:bg-primary-hover"
        >
          {t.enterCode}
        </Link>

        <div className="flex flex-col gap-3">
          <Button
            type="button"
            variant="link"
            onClick={resend}
            disabled={resending || cooldown > 0}
            className="h-auto! w-full! text-center text-sm font-medium text-primary transition-colors hover:text-primary-hover hover:no-underline disabled:opacity-60"
          >
            {cooldown > 0
              ? t.resendIn.replace("{s}", String(cooldown))
              : t.resend}
          </Button>
        </div>

        <Link
          href="/login"
          className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {shared.backToLogin}
        </Link>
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

      <form
        onSubmit={handleSubmit}
        noValidate
        data-testid="forgot-pass-form"
        className="flex flex-col gap-4"
      >
        <AuthTextField
          id="forgot-email"
          type="email"
          label={t.emailLabel}
          autoComplete="email"
          placeholder={t.emailPlaceholder}
          icon={<Mail className="size-4" aria-hidden />}
          error={form.formState.errors.email?.message}
          {...form.register("email")}
        />

        <AuthSubmitButton
          pending={forgotPasswordMutation.isPending}
          pendingLabel={t.pendingLabel}
        >
          {t.submit}
        </AuthSubmitButton>
      </form>

      <div className="flex flex-col items-center gap-3 text-sm text-muted-foreground">
        <Link
          href="/login"
          className="flex items-center gap-1.5 transition hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {shared.backToLogin}
        </Link>
      </div>
    </div>
  );
};

export default ForgotPass;
