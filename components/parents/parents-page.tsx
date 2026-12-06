"use client";

import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check, KeyRound, Pencil, Plus, Search, UserPlus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button.ui";
import { Checkbox } from "@/components/ui/checkbox.ui";
import { ChipGroup } from "@/components/ui/chip-group.ui";
import { ConfirmDialog } from "@/components/ui/confirm-dialog.ui";
import { Label } from "@/components/ui/label.ui";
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
import { unwrapApiData } from "@/lib/axios/api-unwrap";
import { DeleteIcon } from "@/components/ui/delete-icon.ui";
import { cn } from "@/lib/utils";
import {
  PARENTS_QUERY_KEY,
  useParentActions,
} from "@/lib/services/parent.service";
import {
  STUDENTS_QUERY_KEY,
  useAllStudents,
} from "@/lib/services/student.service";
import { HoverCard } from "@/components/ui/hover-card.ui";
import { useParentsCopy } from "@/hooks/useParentsCopy.hook";
import { useTutorsCopy } from "@/hooks/useTutorsCopy.hook";
import { useLocale } from "@/hooks/useLocale.hook";
import { formatPersonName } from "@/lib/format/person-name";
import {
  buildTutorPasswordSchema,
  optionalPasswordField,
} from "@/lib/validation/tutor-form.schema";
import { useDebounce } from "@/hooks/useDebounce.hook";
import type {
  ApiParent,
  ApiStudent,
  ParentCreatePayload,
  ParentGender,
  ParentUpdatePayload,
} from "@/types";

const PAGE_SIZE = 10;
/** Số học sinh hiển thị trực tiếp trong ô; danh sách đầy đủ xem trong popover khi hover. */
const VISIBLE_STUDENT_LIMIT = 3;

/** Email giả do BE sinh khi phụ huynh không có email thật. */
const isPlaceholderEmail = (email: string | null) =>
  !email || email.endsWith("@no-email.local");

type PasswordForm = { password: string; confirm: string };

const GENDER_VALUES = [
  "MALE",
  "FEMALE",
  "OTHER",
] as const satisfies readonly ParentGender[];

/** Nhóm chọn giới tính dùng chung cho dialog thêm/sửa phụ huynh. */
function GenderField({
  label,
  options,
  value,
  onChange,
  disabled,
}: {
  label: string;
  options: Record<ParentGender, string>;
  value: ParentGender | undefined;
  onChange: (value: ParentGender) => void;
  disabled?: boolean;
}) {
  return (
    <FormField label={label}>
      <ChipGroup
        variant="block"
        aria-label={label}
        className="grid grid-cols-3 gap-3"
        disabled={disabled}
        options={GENDER_VALUES.map((v) => ({ value: v, label: options[v] }))}
        selected={value ? [value] : []}
        onToggle={(v) => onChange(v as ParentGender)}
      />
    </FormField>
  );
}

export function ParentsPage() {
  const copy = useParentsCopy();
  const tutorsCopy = useTutorsCopy();
  const { language } = useLocale();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  // 300ms debounce so the list does not refetch on every keystroke.
  const search = useDebounce(searchInput.trim(), 300);
  const [target, setTarget] = useState<ApiParent | null>(null);
  const [editTarget, setEditTarget] = useState<ApiParent | null>(null);
  const [deleteTargetRow, setDeleteTargetRow] = useState<ApiParent | null>(
    null,
  );
  const [addOpen, setAddOpen] = useState(false);
  const queryClient = useQueryClient();

  const {
    list,
    createParent,
    setPassword,
    updateParent,
    deleteParent,
    setManagedStudents,
  } = useParentActions({
    list: { page, limit: PAGE_SIZE, search },
  });
  // BE chưa trả danh sách con trong `/admin/parents`: lấy toàn bộ học sinh rồi gom theo parentId.
  const { data: allStudents, isPending: studentsPending } = useAllStudents();
  const studentsByParent = useMemo(() => {
    const map = new Map<string, ApiStudent[]>();
    for (const student of allStudents ?? []) {
      if (!student.parentId) continue;
      const children = map.get(student.parentId) ?? [];
      children.push(student);
      map.set(student.parentId, children);
    }
    return map;
  }, [allStudents]);
  const students = allStudents ?? [];
  const linkedStudentIds = (parentId: string) =>
    students.filter((s) => s.parentId === parentId).map((s) => s.id);
  const refreshStudents = () =>
    queryClient.invalidateQueries({ queryKey: STUDENTS_QUERY_KEY });
  // A new search term starts again from the first page (render-time sync, no effect).
  const [prevSearch, setPrevSearch] = useState(search);
  if (search !== prevSearch) {
    setPrevSearch(search);
    setPage(1);
  }

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: PARENTS_QUERY_KEY });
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
      render: (_p, i) =>
        String((page - 1) * PAGE_SIZE + i + 1).padStart(2, "0"),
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
      key: "code",
      header: copy.columns.code,
      width: "104px",
      render: (p) => (
        <span className="font-mono text-sm text-muted-foreground">
          {p.userCode || "—"}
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
      key: "students",
      header: copy.columns.students,
      render: (p) => {
        if (studentsPending)
          return <span className="text-muted-foreground">…</span>;
        const children = studentsByParent.get(p.id) ?? [];
        if (children.length === 0) {
          return <span className="text-muted-foreground">—</span>;
        }
        const chips = (
          <div className="flex flex-nowrap items-center gap-1 overflow-hidden">
            {children.slice(0, VISIBLE_STUDENT_LIMIT).map((child) => (
              <span
                key={child.id}
                className="max-w-28 shrink-0 truncate rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-foreground"
              >
                {formatPersonName(child.firstName, child.lastName, language) ||
                  copy.unnamed}
              </span>
            ))}
          </div>
        );
        if (children.length <= VISIBLE_STUDENT_LIMIT) return chips;
        return (
          <HoverCard trigger={chips}>
            <p className="mb-2 font-semibold">
              {copy.studentsDetail(children.length)}
            </p>
            <ul className="flex max-w-xs flex-col gap-1">
              {children.map((child) => (
                <li key={child.id}>
                  {formatPersonName(
                    child.firstName,
                    child.lastName,
                    language,
                  ) || copy.unnamed}
                </li>
              ))}
            </ul>
          </HoverCard>
        );
      },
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
      render: (p) => {
        const hasChildren = (studentsByParent.get(p.id) ?? []).length > 0;
        return (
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
              title={
                hasChildren ? copy.actions.deleteBlocked : copy.actions.delete
              }
              className="rounded-md"
              // BE từ chối xoá phụ huynh còn học sinh đang quản lý; khoá nút để khỏi bấm nhầm.
              disabled={studentsPending || hasChildren}
              onClick={() => setDeleteTargetRow(p)}
            >
              <DeleteIcon />
            </Button>
          </div>
        );
      },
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
        <Button
          type="button"
          onClick={() => setAddOpen(true)}
          className="w-auto! gap-1.5 px-4"
        >
          <Plus className="size-4" />
          {copy.addButton}
        </Button>
      </div>

      {addOpen && (
        <AddParentDialog
          loading={createParent.isPending || setManagedStudents.isPending}
          students={students}
          studentsLoading={studentsPending}
          onClose={() => setAddOpen(false)}
          onSubmit={async (body, studentIds) => {
            try {
              const raw = await createParent.mutateAsync(body);
              const created = unwrapApiData<ApiParent>(raw);
              if (studentIds.length > 0) {
                try {
                  await setManagedStudents.mutateAsync({
                    parentId: created.id,
                    linkIds: studentIds,
                    unlinkIds: [],
                  });
                } catch (err) {
                  // Phụ huynh đã tạo xong — chỉ báo lỗi gán học sinh, không tạo lại lần nữa.
                  toast.error(
                    getErrorMessage(err, copy.studentPicker.assignError),
                  );
                }
              }
              toast.success(copy.addDialog.toastSuccess);
              setAddOpen(false);
              setPage(1);
              void refresh();
              void refreshStudents();
            } catch (err) {
              toast.error(getErrorMessage(err, copy.addDialog.toastError));
            }
          }}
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
            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>

      {editTarget && (
        <EditParentDialog
          key={editTarget.id}
          parent={editTarget}
          loading={updateParent.isPending || setManagedStudents.isPending}
          students={students}
          studentsLoading={studentsPending}
          onClose={() => setEditTarget(null)}
          onSubmit={async (body, studentIds) => {
            const currentIds = linkedStudentIds(editTarget.id);
            const linkIds = studentIds.filter((id) => !currentIds.includes(id));
            const unlinkIds = currentIds.filter(
              (id) => !studentIds.includes(id),
            );
            try {
              await updateParent.mutateAsync({ id: editTarget.id, body });
              if (linkIds.length > 0 || unlinkIds.length > 0) {
                try {
                  await setManagedStudents.mutateAsync({
                    parentId: editTarget.id,
                    linkIds,
                    unlinkIds,
                  });
                } catch (err) {
                  toast.error(
                    getErrorMessage(err, copy.studentPicker.assignError),
                  );
                }
              }
              toast.success(copy.editDialog.toastSuccess);
              setEditTarget(null);
              void refresh();
              void refreshStudents();
            } catch (err) {
              toast.error(getErrorMessage(err, copy.editDialog.toastError));
            }
          }}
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
                  formatPersonName(
                    deleteTargetRow.firstName,
                    deleteTargetRow.lastName,
                    language,
                  ) || copy.unnamed,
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
              // Deleting the last row of the last page leaves an empty page.
              const nextTotal = Math.max(
                0,
                (payload?.pagination.total ?? parents.length) - 1,
              );
              const nextTotalPages = Math.max(
                1,
                Math.ceil(nextTotal / PAGE_SIZE),
              );
              setPage((p) => Math.min(p, nextTotalPages));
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
                  toast.error(
                    getErrorMessage(err, copy.passwordDialog.toastError),
                  ),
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
    formatPersonName(parent.firstName, parent.lastName, language) ||
    copy.unnamed;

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
        <FormField
          label={t.passwordLabel}
          required
          error={errors.password?.message}
        >
          <Input
            type="password"
            autoComplete="new-password"
            {...register("password")}
            placeholder={t.passwordPlaceholder}
            invalid={!!errors.password}
          />
        </FormField>
        <FormField
          label={t.confirmLabel}
          required
          error={errors.confirm?.message}
        >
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

/** Danh sách checkbox chọn học sinh thuộc phụ huynh (dùng chung cho dialog thêm/sửa). */
function StudentPicker({
  students,
  selected,
  onToggle,
  loading,
  currentParentId,
}: {
  students: ApiStudent[];
  selected: string[];
  onToggle: (id: string, checked: boolean) => void;
  loading: boolean;
  /** Phụ huynh đang sửa — học sinh thuộc phụ huynh khác được ghi chú thêm. */
  currentParentId?: string;
}) {
  const { studentPicker: t, unnamed } = useParentsCopy();
  const { language } = useLocale();

  return (
    <FormField label={t.label} hint={t.hint}>
      {loading ? (
        <p className="py-3 text-sm text-muted-foreground">{t.loading}</p>
      ) : students.length === 0 ? (
        <p className="py-3 text-sm text-muted-foreground">{t.empty}</p>
      ) : (
        <div className="max-h-56 overflow-y-auto rounded-lg border border-border">
          <ul className="divide-y divide-border-light">
            {students.map((student) => {
              const name =
                formatPersonName(
                  student.firstName,
                  student.lastName,
                  language,
                ) || unnamed;
              const otherParent =
                !!student.parentId && student.parentId !== currentParentId;
              const meta = [
                student.userCode,
                otherParent ? t.otherParent : null,
              ]
                .filter(Boolean)
                .join(" · ");
              return (
                <li
                  key={student.id}
                  className="flex items-center gap-3 px-3 py-2"
                >
                  <Checkbox
                    id={`parent-student-${student.id}`}
                    checked={selected.includes(student.id)}
                    onCheckedChange={(checked) =>
                      onToggle(student.id, checked === true)
                    }
                    aria-label={name}
                  />
                  <Label
                    htmlFor={`parent-student-${student.id}`}
                    className="min-w-0 flex-1 cursor-pointer flex-col items-start gap-0.5"
                  >
                    <span className="w-full truncate text-sm font-medium">
                      {name}
                    </span>
                    {meta && (
                      <span className="w-full truncate text-xs font-normal text-muted-foreground">
                        {meta}
                      </span>
                    )}
                  </Label>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </FormField>
  );
}

function AddParentDialog({
  onClose,
  onSubmit,
  loading,
  students,
  studentsLoading,
}: {
  onClose: () => void;
  onSubmit: (
    body: ParentCreatePayload,
    studentIds: string[],
  ) => void | Promise<void>;
  loading: boolean;
  students: ApiStudent[];
  studentsLoading: boolean;
}) {
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const copy = useParentsCopy();
  const tutorsCopy = useTutorsCopy();
  const t = copy.addDialog;
  const e = copy.editDialog;
  const schema = useMemo(
    () =>
      z
        .object({
          lastName: z.string().trim().min(1, e.required),
          firstName: z.string().trim().min(1, e.required),
          email: z
            .string()
            .trim()
            .refine((v) => v === "" || z.email().safeParse(v).success, {
              message: e.emailInvalid,
            }),
          phone: z.string().trim().max(20),
          gender: z.enum(GENDER_VALUES).optional(),
          // Same managed-account policy as tutors (8–20 + complexity); empty = BE generates.
          password: optionalPasswordField(tutorsCopy.validation),
        })
        .refine((v) => v.email !== "" || v.phone !== "", {
          message: t.contactRequired,
          path: ["phone"],
        }),
    [e.required, e.emailInvalid, t.contactRequired, tutorsCopy.validation],
  );
  type AddForm = z.infer<typeof schema>;
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<AddForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      lastName: "",
      firstName: "",
      email: "",
      phone: "",
      gender: "MALE",
      password: "",
    },
  });

  return (
    <Dialog
      isOpen
      icon={UserPlus}
      title={t.title}
      subtitle={t.subtitle}
      className="max-w-lg"
      cancelText={e.cancel}
      onCancel={onClose}
      submitText={t.submit}
      submitIcon={Check}
      onSubmit={handleSubmit((v) =>
        onSubmit(
          {
            lastName: v.lastName,
            firstName: v.firstName,
            ...(v.email ? { email: v.email } : {}),
            ...(v.phone ? { phone: v.phone } : {}),
            gender: v.gender ?? "MALE",
            ...(v.password ? { password: v.password } : {}),
          },
          selectedStudentIds,
        ),
      )}
      loading={loading}
    >
      <form noValidate className="flex flex-col gap-4">
        <FormField label={e.lastName} required error={errors.lastName?.message}>
          <Input
            {...register("lastName")}
            invalid={!!errors.lastName}
            autoFocus
          />
        </FormField>
        <FormField
          label={e.firstName}
          required
          error={errors.firstName?.message}
        >
          <Input {...register("firstName")} invalid={!!errors.firstName} />
        </FormField>
        <FormField label={e.email} error={errors.email?.message}>
          <Input
            type="email"
            autoComplete="off"
            {...register("email")}
            invalid={!!errors.email}
          />
        </FormField>
        <FormField
          label={e.phone}
          hint={t.contactHint}
          error={errors.phone?.message}
        >
          <Input type="tel" {...register("phone")} invalid={!!errors.phone} />
        </FormField>
        <Controller
          name="gender"
          control={control}
          render={({ field }) => (
            <GenderField
              label={t.genderLabel}
              options={{
                MALE: t.genderMale,
                FEMALE: t.genderFemale,
                OTHER: t.genderOther,
              }}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
        <StudentPicker
          students={students}
          selected={selectedStudentIds}
          loading={studentsLoading}
          onToggle={(id, checked) =>
            setSelectedStudentIds((prev) =>
              checked ? [...prev, id] : prev.filter((x) => x !== id),
            )
          }
        />
        <FormField label={t.password} hint={t.passwordHint}>
          <Input
            type="password"
            autoComplete="new-password"
            {...register("password")}
          />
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
  students,
  studentsLoading,
}: {
  parent: ApiParent;
  onClose: () => void;
  onSubmit: (
    body: ParentUpdatePayload,
    studentIds: string[],
  ) => void | Promise<void>;
  loading: boolean;
  students: ApiStudent[];
  studentsLoading: boolean;
}) {
  const copy = useParentsCopy();
  const t = copy.editDialog;
  // Học sinh đang thuộc phụ huynh này; `selectedOverrides` chỉ ghi khi người dùng tick/bỏ tick,
  // nhờ vậy danh sách hiện tại vẫn cập nhật đúng nếu `students` về muộn.
  const linkedIds = useMemo(
    () => students.filter((s) => s.parentId === parent.id).map((s) => s.id),
    [students, parent.id],
  );
  const [selectedOverrides, setSelectedOverrides] = useState<string[] | null>(
    null,
  );
  const selectedStudentIds = selectedOverrides ?? linkedIds;
  const schema = useMemo(
    () =>
      z.object({
        lastName: z.string().trim().min(1, t.required),
        firstName: z.string().trim().min(1, t.required),
        email: z
          .string()
          .trim()
          .refine((v) => v === "" || z.email().safeParse(v).success, {
            message: t.emailInvalid,
          }),
        phone: z.string().trim().max(20),
        gender: z.enum(GENDER_VALUES).optional(),
      }),
    [t.required, t.emailInvalid],
  );
  type EditForm = z.infer<typeof schema>;
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<EditForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      lastName: parent.lastName ?? "",
      firstName: parent.firstName ?? "",
      email: isPlaceholderEmail(parent.email) ? "" : (parent.email ?? ""),
      phone: parent.phone ?? "",
      gender: parent.gender ?? undefined,
    },
  });

  return (
    <Dialog
      isOpen
      icon={Pencil}
      title={t.title}
      subtitle={t.subtitle}
      className="max-w-lg"
      cancelText={t.cancel}
      onCancel={onClose}
      submitText={t.submit}
      submitIcon={Check}
      onSubmit={handleSubmit((v) =>
        onSubmit(
          {
            lastName: v.lastName,
            firstName: v.firstName,
            phone: v.phone,
            ...(v.gender ? { gender: v.gender } : {}),
            // Email trống: không gửi (giữ nguyên email hiện tại / email giả do hệ thống sinh).
            ...(v.email ? { email: v.email } : {}),
          },
          selectedStudentIds,
        ),
      )}
      loading={loading}
    >
      <form noValidate className="flex flex-col gap-4">
        <FormField label={t.lastName} required error={errors.lastName?.message}>
          <Input {...register("lastName")} invalid={!!errors.lastName} />
        </FormField>
        <FormField
          label={t.firstName}
          required
          error={errors.firstName?.message}
        >
          <Input {...register("firstName")} invalid={!!errors.firstName} />
        </FormField>
        <FormField label={t.email} error={errors.email?.message}>
          <Input type="email" {...register("email")} invalid={!!errors.email} />
        </FormField>
        <FormField label={t.phone} error={errors.phone?.message}>
          <Input type="tel" {...register("phone")} invalid={!!errors.phone} />
        </FormField>
        <Controller
          name="gender"
          control={control}
          render={({ field }) => (
            <GenderField
              label={t.genderLabel}
              options={{
                MALE: t.genderMale,
                FEMALE: t.genderFemale,
                OTHER: t.genderOther,
              }}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
        <StudentPicker
          students={students}
          selected={selectedStudentIds}
          loading={studentsLoading}
          currentParentId={parent.id}
          onToggle={(id, checked) =>
            setSelectedOverrides((prev) => {
              const current = prev ?? linkedIds;
              return checked
                ? [...current, id]
                : current.filter((x) => x !== id);
            })
          }
        />
      </form>
    </Dialog>
  );
}
