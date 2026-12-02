"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check, KeyRound, Pencil, Plus, Search, Trash2, UserPlus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button.ui";
import {
  DataTable,
  TABLE_CARD_CLASS,
  TABLE_FOOTER_CLASS,
  TABLE_HEAD_ROW_CLASS,
  TABLE_ROW_CLASS,
  type DataTableColumn,
} from "@/components/ui/data-table.ui";
import { Dialog } from "@/components/ui/dialog-form.ui";
import { FormField } from "@/components/ui/form-field.ui";
import { Input } from "@/components/ui/input.ui";
import { Pagination } from "@/components/ui/pagination.ui";
import { getErrorMessage } from "@/lib/axios";
import { cn } from "@/lib/utils";
import { PARENTS_QUERY_KEY, useParentActions } from "@/lib/services/parent.service";
import { ConfirmDialog } from "@/components/ui/confirm-dialog.ui";
import { useParentsCopy } from "@/hooks/useParentsCopy.hook";
import { useTutorsCopy } from "@/hooks/useTutorsCopy.hook";
import { useLocale } from "@/hooks/useLocale.hook";
import { formatPersonName } from "@/lib/format/person-name";
import { buildTutorPasswordSchema } from "@/lib/validation/tutor-form.schema";
import type { ApiParent, ParentCreatePayload, ParentUpdatePayload } from "@/types";

const PAGE_SIZE = 10;

/** Email giả do BE sinh khi phụ huynh không có email thật. */
const isPlaceholderEmail = (email: string | null) =>
  !email || email.endsWith("@no-email.local");

type PasswordForm = { password: string; confirm: string };

export function ParentsPage() {
  const copy = useParentsCopy();
  const tutorsCopy = useTutorsCopy();
  const { language } = useLocale();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [target, setTarget] = useState<ApiParent | null>(null);
  const [editTarget, setEditTarget] = useState<ApiParent | null>(null);
  const [deleteTargetRow, setDeleteTargetRow] = useState<ApiParent | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const queryClient = useQueryClient();

  const { list, createParent, setPassword, updateParent, deleteParent } = useParentActions({
    list: { page, limit: PAGE_SIZE, search },
  });
  const refresh = () => queryClient.invalidateQueries({ queryKey: PARENTS_QUERY_KEY });
  const payload = list.data;
  const parents = payload?.parents ?? [];
  const totalPages = payload?.pagination.totalPages ?? 1;

  const columns: DataTableColumn<ApiParent>[] = [
    {
      key: "index",
      header: copy.columns.index,
      width: "56px",
      align: "center",
      cellClassName: "font-medium text-muted-foreground",
      render: (_p, i) => String((page - 1) * PAGE_SIZE + i + 1).padStart(2, "0"),
    },
    {
      key: "name",
      header: copy.columns.name,
      render: (p) => (
        <span className="font-medium text-foreground">
          {formatPersonName(p.firstName, p.lastName, language) || copy.unnamed}
        </span>
      ),
    },
    {
      key: "email",
      header: copy.columns.email,
      render: (p) => (isPlaceholderEmail(p.email) ? copy.noEmail : p.email),
    },
    {
      key: "phone",
      header: copy.columns.phone,
      render: (p) => p.phone || copy.noPhone,
    },
    {
      key: "status",
      header: copy.columns.status,
      render: (p) => (
        <span
          className={cn(
            "inline-flex rounded-md px-2.5 py-0.5 text-xs font-semibold",
            p.isActive
              ? "bg-[#E4F6EF] text-[#0B7A6D] dark:bg-primary-light dark:text-[#5EEAD4]"
              : "bg-[#FEE2E2] text-[#DC2626] dark:bg-[#ef4444]/15 dark:text-red-400",
          )}
        >
          {p.isActive ? copy.statusActive : copy.statusInactive}
        </span>
      ),
    },
    {
      key: "actions",
      header: copy.columns.actions,
      align: "center",
      render: (p) => (
        <div className="flex items-center justify-center gap-1.5">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={copy.actions.edit}
            title={copy.actions.edit}
            onClick={() => setEditTarget(p)}
          >
            <Pencil className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={copy.actions.changePassword}
            title={copy.actions.changePassword}
            onClick={() => setTarget(p)}
          >
            <KeyRound className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={copy.actions.delete}
            title={copy.actions.delete}
            className="text-rose-500 hover:text-rose-600"
            onClick={() => setDeleteTargetRow(p)}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
      <form
        className="relative w-full max-w-sm"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setSearch(searchInput.trim());
        }}
      >
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder={copy.searchPlaceholder}
          className="pl-9"
          aria-label={copy.searchPlaceholder}
        />
      </form>
        <Button type="button" onClick={() => setAddOpen(true)} className="w-auto! gap-1.5 px-4">
          <Plus className="size-4" />
          {copy.addButton}
        </Button>
      </div>

      {addOpen && (
        <AddParentDialog
          loading={createParent.isPending}
          onClose={() => setAddOpen(false)}
          onSubmit={(body) =>
            createParent.mutate(body, {
              onSuccess: () => {
                toast.success(copy.addDialog.toastSuccess);
                setAddOpen(false);
                setPage(1);
                void refresh();
              },
              onError: (err) => toast.error(getErrorMessage(err, copy.addDialog.toastError)),
            })
          }
        />
      )}

      <div className={TABLE_CARD_CLASS}>
      <DataTable
        headerRowClassName={TABLE_HEAD_ROW_CLASS}
        rowClassName={TABLE_ROW_CLASS}
        data={parents}
        columns={columns}
        rowKey={(p) => p.id}
        isLoading={list.isPending}
        isError={list.isError}
        errorMessage={copy.errorMessage}
        emptyMessage={copy.emptyMessage}
      />

      {totalPages > 1 && (
        <div className={TABLE_FOOTER_CLASS}>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
      </div>

      {editTarget && (
        <EditParentDialog
          key={editTarget.id}
          parent={editTarget}
          loading={updateParent.isPending}
          onClose={() => setEditTarget(null)}
          onSubmit={(body) =>
            updateParent.mutate(
              { id: editTarget.id, body },
              {
                onSuccess: () => {
                  toast.success(copy.editDialog.toastSuccess);
                  setEditTarget(null);
                  void refresh();
                },
                onError: (err) =>
                  toast.error(getErrorMessage(err, copy.editDialog.toastError)),
              },
            )
          }
        />
      )}

      <ConfirmDialog
        open={!!deleteTargetRow}
        onClose={() => setDeleteTargetRow(null)}
        loading={deleteParent.isPending}
        title={copy.deleteDialog.title}
        description={copy.deleteDialog.description}
        warning={copy.deleteDialog.warning}
        confirmLabel={copy.deleteDialog.confirm}
        cancelLabel={copy.deleteDialog.cancel}
        entity={
          deleteTargetRow
            ? {
                label: copy.columns.name.toLowerCase(),
                name:
                  formatPersonName(deleteTargetRow.firstName, deleteTargetRow.lastName, language) ||
                  copy.unnamed,
              }
            : undefined
        }
        onConfirm={() => {
          if (!deleteTargetRow) return;
          deleteParent.mutate(deleteTargetRow.id, {
            onSuccess: () => {
              toast.success(copy.deleteDialog.toastSuccess);
              setDeleteTargetRow(null);
              void refresh();
            },
            onError: (err) =>
              toast.error(getErrorMessage(err, copy.deleteDialog.toastError)),
          });
        }}
      />

      {target && (
        <SetParentPasswordDialog
          key={target.id}
          parent={target}
          onClose={() => setTarget(null)}
          onSubmit={(password) =>
            setPassword.mutate(
              { id: target.id, password },
              {
                onSuccess: () => {
                  toast.success(copy.passwordDialog.toastSuccess);
                  setTarget(null);
                },
                onError: (err) =>
                  toast.error(getErrorMessage(err, copy.passwordDialog.toastError)),
              },
            )
          }
          loading={setPassword.isPending}
          validationMessages={tutorsCopy.validation}
        />
      )}
    </div>
  );
}

function SetParentPasswordDialog({
  parent,
  onClose,
  onSubmit,
  loading,
  validationMessages,
}: {
  parent: ApiParent;
  onClose: () => void;
  onSubmit: (password: string) => void;
  loading: boolean;
  validationMessages: Parameters<typeof buildTutorPasswordSchema>[0];
}) {
  const copy = useParentsCopy();
  const { language } = useLocale();
  const t = copy.passwordDialog;
  const schema = useMemo(
    () => buildTutorPasswordSchema(validationMessages, t.mismatch),
    [validationMessages, t.mismatch],
  );
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PasswordForm>({
    resolver: zodResolver(schema),
    defaultValues: { password: "", confirm: "" },
  });
  const name =
    formatPersonName(parent.firstName, parent.lastName, language) || copy.unnamed;

  return (
    <Dialog
      isOpen
      icon={KeyRound}
      title={t.title}
      subtitle={`${t.subtitle} · ${name}`}
      className="max-w-md"
      cancelText={t.cancel}
      onCancel={onClose}
      submitText={t.submit}
      submitIcon={Check}
      onSubmit={handleSubmit(({ password }) => onSubmit(password))}
      loading={loading}
    >
      <form noValidate className="flex flex-col gap-4">
        <FormField label={t.passwordLabel} required error={errors.password?.message}>
          <Input
            type="password"
            autoComplete="new-password"
            {...register("password")}
            placeholder={t.passwordPlaceholder}
            invalid={!!errors.password}
          />
        </FormField>
        <FormField label={t.confirmLabel} required error={errors.confirm?.message}>
          <Input
            type="password"
            autoComplete="new-password"
            {...register("confirm")}
            placeholder={t.passwordPlaceholder}
            invalid={!!errors.confirm}
          />
        </FormField>
      </form>
    </Dialog>
  );
}

function AddParentDialog({
  onClose,
  onSubmit,
  loading,
}: {
  onClose: () => void;
  onSubmit: (body: ParentCreatePayload) => void;
  loading: boolean;
}) {
  const copy = useParentsCopy();
  const t = copy.addDialog;
  const e = copy.editDialog;
  const schema = useMemo(
    () =>
      z.object({
        lastName: z.string().trim().min(1, e.required),
        firstName: z.string().trim().min(1, e.required),
        email: z
          .string()
          .trim()
          .refine((v) => v === "" || z.email().safeParse(v).success, { message: e.emailInvalid }),
        phone: z.string().trim().max(20),
        password: z.string(),
      })
      .refine((v) => v.email !== "" || v.phone !== "", {
        message: t.contactRequired,
        path: ["phone"],
      }),
    [e.required, e.emailInvalid, t.contactRequired],
  );
  type AddForm = z.infer<typeof schema>;
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddForm>({
    resolver: zodResolver(schema),
    defaultValues: { lastName: "", firstName: "", email: "", phone: "", password: "" },
  });

  return (
    <Dialog
      isOpen
      icon={UserPlus}
      title={t.title}
      subtitle={t.subtitle}
      className="max-w-md"
      cancelText={e.cancel}
      onCancel={onClose}
      submitText={t.submit}
      submitIcon={Check}
      onSubmit={handleSubmit((v) =>
        onSubmit({
          lastName: v.lastName,
          firstName: v.firstName,
          ...(v.email ? { email: v.email } : {}),
          ...(v.phone ? { phone: v.phone } : {}),
          ...(v.password ? { password: v.password } : {}),
        }),
      )}
      loading={loading}
    >
      <form noValidate className="flex flex-col gap-4">
        <FormField label={e.lastName} required error={errors.lastName?.message}>
          <Input {...register("lastName")} invalid={!!errors.lastName} autoFocus />
        </FormField>
        <FormField label={e.firstName} required error={errors.firstName?.message}>
          <Input {...register("firstName")} invalid={!!errors.firstName} />
        </FormField>
        <FormField label={e.email} error={errors.email?.message}>
          <Input type="email" autoComplete="off" {...register("email")} invalid={!!errors.email} />
        </FormField>
        <FormField label={e.phone} hint={t.contactHint} error={errors.phone?.message}>
          <Input type="tel" {...register("phone")} invalid={!!errors.phone} />
        </FormField>
        <FormField label={t.password} hint={t.passwordHint}>
          <Input type="password" autoComplete="new-password" {...register("password")} />
        </FormField>
      </form>
    </Dialog>
  );
}

function EditParentDialog({
  parent,
  onClose,
  onSubmit,
  loading,
}: {
  parent: ApiParent;
  onClose: () => void;
  onSubmit: (body: ParentUpdatePayload) => void;
  loading: boolean;
}) {
  const copy = useParentsCopy();
  const t = copy.editDialog;
  const schema = useMemo(
    () =>
      z.object({
        lastName: z.string().trim().min(1, t.required),
        firstName: z.string().trim().min(1, t.required),
        email: z
          .string()
          .trim()
          .refine((v) => v === "" || z.email().safeParse(v).success, { message: t.emailInvalid }),
        phone: z.string().trim().max(20),
      }),
    [t.required, t.emailInvalid],
  );
  type EditForm = z.infer<typeof schema>;
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EditForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      lastName: parent.lastName ?? "",
      firstName: parent.firstName ?? "",
      email: isPlaceholderEmail(parent.email) ? "" : (parent.email ?? ""),
      phone: parent.phone ?? "",
    },
  });

  return (
    <Dialog
      isOpen
      icon={Pencil}
      title={t.title}
      subtitle={t.subtitle}
      className="max-w-md"
      cancelText={t.cancel}
      onCancel={onClose}
      submitText={t.submit}
      submitIcon={Check}
      onSubmit={handleSubmit((v) =>
        onSubmit({
          lastName: v.lastName,
          firstName: v.firstName,
          phone: v.phone,
          // Email trống: không gửi (giữ nguyên email hiện tại / email giả do hệ thống sinh).
          ...(v.email ? { email: v.email } : {}),
        }),
      )}
      loading={loading}
    >
      <form noValidate className="flex flex-col gap-4">
        <FormField label={t.lastName} required error={errors.lastName?.message}>
          <Input {...register("lastName")} invalid={!!errors.lastName} />
        </FormField>
        <FormField label={t.firstName} required error={errors.firstName?.message}>
          <Input {...register("firstName")} invalid={!!errors.firstName} />
        </FormField>
        <FormField label={t.email} error={errors.email?.message}>
          <Input type="email" {...register("email")} invalid={!!errors.email} />
        </FormField>
        <FormField label={t.phone} error={errors.phone?.message}>
          <Input type="tel" {...register("phone")} invalid={!!errors.phone} />
        </FormField>
      </form>
    </Dialog>
  );
}
