"use client";

import { useSettingsCopy } from "@/hooks/useSettingsCopy.hook";
import { Button } from "@/components/ui/button.ui";
import { Input } from "@/components/ui/input.ui";
import { Label } from "@/components/ui/label.ui";
import { useId, useMemo, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { getErrorMessage } from "@/lib/axios";
import { applyApiFieldErrors } from "@/lib/axios/form-error";
import { useForm, UseFormRegister } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useUserActions } from "@/lib/services/user.service";
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from "@/lib/auth/password-policy";
import { SectionHeading } from "@/components/ui/section-heading.ui";
// import { Separator } from "@/components/ui/separator.ui"; // TODO: bỏ comment cùng khối "Phiên đăng nhập" bên dưới
import type { SettingsDictionary } from "@/lib/i18n/settings.dictionary";

/* ─── Change-password schema ─── */
// Mirrors gateway `changePasswordSchema`: the current password only needs to be non-empty
// (old passwords may predate the rules); the new one must match the full policy.
// Built from a copy so validation messages follow the active language.
export function createChangePasswordSchema(v: SettingsDictionary["security"]["validation"]) {
  return z
    .object({
      currentPassword: z.string().min(1, v.currentRequired),
      newPassword: z
        .string()
        .min(PASSWORD_MIN_LENGTH, v.min)
        .max(PASSWORD_MAX_LENGTH, v.max)
        .regex(/[A-Z]/, v.upper)
        .regex(/[a-z]/, v.lower)
        .regex(/[0-9]/, v.digit)
        .regex(/[^A-Za-z0-9]/, v.special),
      confirmPassword: z.string().min(1, v.confirmRequired),
    })
    .refine((d) => d.newPassword === d.confirmPassword, {
      message: v.mismatch,
      path: ["confirmPassword"],
    });
}


export type ChangePasswordValues = z.infer<
  ReturnType<typeof createChangePasswordSchema>
>;


export const CHANGE_PASSWORD_DEFAULTS: ChangePasswordValues = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};


export function PasswordInput({
  label,
  show,
  onToggle,
  registration,
  error,
}: {
  label: string;
  show: boolean;
  onToggle: () => void;
  registration?: ReturnType<UseFormRegister<ChangePasswordValues>>;
  error?: string;
}) {
  const { security: copy } = useSettingsCopy();
  const inputId = useId();

  return (
    <div>
      <Label
        htmlFor={inputId}
        className="mb-1.5 block text-sm font-medium text-foreground"
      >
        {label}
      </Label>
      <div className="relative">
        <Input
          {...registration}
          id={inputId}
          type={show ? "text" : "password"}
          invalid={Boolean(error)}
          className={cn(
            "h-10 w-full rounded-lg border bg-card px-3 pr-10 text-sm text-foreground transition-colors focus:outline-none focus:ring-2",
            error
              ? "border-destructive focus:border-destructive focus:ring-destructive/20"
              : "border-border focus:border-primary focus:ring-primary/20",
          )}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onToggle}
          aria-label={show ? copy.hidePassword : copy.showPassword}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
        >
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </Button>
      </div>
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}


export function SecurityPanel() {
  const { security: copy } = useSettingsCopy();
  const schema = useMemo(
    () => createChangePasswordSchema(copy.validation),
    [copy.validation],
  );
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(schema),
    defaultValues: CHANGE_PASSWORD_DEFAULTS,
  });

  const { mutate, isPending } = useUserActions().changePassword;

  const onSubmit = (values: ChangePasswordValues) =>
    mutate(
      {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      },
      {
        onSuccess: () => {
          toast.success(copy.updateSuccess);
          reset();
        },
        onError: (err) => {
          // 422 → gạch chân đúng ô theo errors[]; mọi mã khác (400, 401, 5xx...) → toast.
          if (
            applyApiFieldErrors(err, setError, [
              "currentPassword",
              "newPassword",
            ])
          ) {
            return;
          }
          toast.error(getErrorMessage(err));
        },
      },
    );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1">
          <SectionHeading>{copy.changePasswordTitle}</SectionHeading>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
          >
            <PasswordInput
              label={copy.currentPassword}
              show={showCurrent}
              onToggle={() => setShowCurrent((v) => !v)}
              registration={register("currentPassword")}
              error={errors.currentPassword?.message}
            />
            <PasswordInput
              label={copy.newPassword}
              show={showNew}
              onToggle={() => setShowNew((v) => !v)}
              registration={register("newPassword")}
              error={errors.newPassword?.message}
            />
            <PasswordInput
              label={copy.confirmPassword}
              show={showConfirm}
              onToggle={() => setShowConfirm((v) => !v)}
              registration={register("confirmPassword")}
              error={errors.confirmPassword?.message}
            />
            <p className="text-xs text-muted-foreground">
              {copy.passwordHint}
            </p>

            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                loading={isPending}
                className="flex items-center gap-2 rounded-lg px-5 text-sm font-semibold"
              >
                {isPending ? copy.updatingPassword : copy.updatePassword}
              </Button>
            </div>
          </form>
        </div>

      </div>

      {/* TODO: tạm ẩn phần "Phiên đăng nhập" (dữ liệu mẫu, chưa có API) — bỏ comment khi có API phiên
      <Separator className="my-6" />
      <SectionHeading>{copy.sessionsTitle}</SectionHeading>

      <div className="grid grid-cols-2 gap-3">
        {copy.sessions.map((s) => (
          <div
            key={s.device}
            className="flex items-center justify-between rounded-lg border border-border-light px-4 py-3"
          >
            <div>
              <p className="text-sm font-medium text-foreground">
                {s.device}
                {s.current && (
                  <span className="ml-2 rounded-full bg-primary-light px-2 py-0.5 text-[11px] font-semibold text-primary">
                    {copy.currentBadge}
                  </span>
                )}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {s.location} · {s.time}
              </p>
            </div>
            {!s.current && (
              <Button variant="ghost"
                type="button"
                className="text-xs font-medium text-[#ef4444] hover:underline"
              >
                {copy.signOut}
              </Button>
            )}
          </div>
        ))}
      </div>

      <Button variant="ghost"
        type="button"
        className="w-full rounded-lg border border-[#ef4444]/30 py-2 text-sm font-medium text-[#ef4444] hover:bg-[#ef4444]/5 transition-colors"
      >
        {copy.signOutAll}
      </Button>
      */}
    </div>
  );
}
