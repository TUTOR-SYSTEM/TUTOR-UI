"use client";

import { useState } from "react";
import { Check, Eye, EyeOff, KeyRound } from "lucide-react";
import { toast } from "sonner";

import { Dialog } from "@/components/ui/dialog-form.ui";
import { FormField } from "@/components/ui/form-field.ui";
import { Input } from "@/components/ui/input.ui";
import { getErrorMessage } from "@/lib/axios";
import { newPasswordError } from "@/lib/auth/password-policy";
import { useStudentActions } from "@/lib/services/student.service";
import { useStudentsCopy } from "@/hooks/useStudentsCopy.hook";
import { useAuthCopy } from "@/hooks/useAuthCopy.hook";
import { useCommonCopy } from "@/hooks/useCommonCopy.hook";
import type { Student } from "@/types";

export type SetStudentPasswordDialogProps = {
  open: boolean;
  student: Student | null;
  onClose: () => void;
};

/** Gia sư (chủ học sinh) hoặc admin đặt mật khẩu mới cho học sinh. */
export function SetStudentPasswordDialog({
  open,
  student,
  onClose,
}: SetStudentPasswordDialogProps) {
  const copy = useStudentsCopy();
  const common = useCommonCopy();
  const { shared } = useAuthCopy();
  const { setPassword: setStudentPassword } = useStudentActions({
    generateCodeOptions: { enabled: false },
  });
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const t = copy.setPasswordDialog;

  const handleClose = () => {
    setPassword("");
    setConfirm("");
    setError(null);
    onClose();
  };

  const handleSubmit = () => {
    if (!student) return;
    const policyError = newPasswordError(password, {
      tooShort: copy.validation.passwordTooShort,
      tooLong: copy.validation.passwordTooLong,
      complexity: copy.validation.passwordComplexity,
    });
    if (policyError) {
      setError(policyError);
      return;
    }
    if (password !== confirm) {
      setError(t.mismatch);
      return;
    }
    setError(null);
    setStudentPassword.mutate(
      { id: student.id, password },
      {
        onSuccess: () => {
          toast.success(t.toastSuccess);
          handleClose();
        },
        onError: (err) => toast.error(getErrorMessage(err, t.toastError)),
      },
    );
  };

  return (
    <Dialog
      isOpen={open}
      icon={KeyRound}
      title={t.title}
      subtitle={`${t.subtitle}${student ? ` · ${student.name} (${student.studentId})` : ""}`}
      className="max-w-md"
      cancelText={common.actions.cancel}
      onCancel={handleClose}
      submitText={t.submitText}
      submitIcon={Check}
      onSubmit={handleSubmit}
      loading={setStudentPassword.isPending}
    >
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
      >
        <FormField label={t.passwordLabel} htmlFor="set-student-password" error={error ?? undefined}>
                    <div className="relative">
  <Input
              id="set-student-password"
              type={showPassword ? "text" : "password"}
              className="pr-10"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={copy.addDialog.passwordPlaceholder}
              invalid={!!error}
              autoFocus
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? shared.hidePassword : shared.showPassword}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground transition hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
            </button>
          </div>
        </FormField>
        <FormField label={t.confirmLabel} htmlFor="set-student-password-confirm">
                    <div className="relative">
  <Input
              id="set-student-password-confirm"
              type={showConfirm ? "text" : "password"}
              className="pr-10"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder={copy.addDialog.passwordPlaceholder}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              aria-label={showConfirm ? shared.hidePassword : shared.showPassword}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground transition hover:text-foreground"
            >
              {showConfirm ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
            </button>
          </div>
        </FormField>
      </form>
    </Dialog>
  );
}
