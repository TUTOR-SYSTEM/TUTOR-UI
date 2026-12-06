"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, UserPlus } from "lucide-react";
import { toast } from "sonner";

import { ChipGroup } from "@/components/ui/chip-group.ui";
import { Dialog } from "@/components/ui/dialog-form.ui";
import { FormField } from "@/components/ui/form-field.ui";
import { Input } from "@/components/ui/input.ui";
import { Select } from "@/components/ui/select.ui";
import { unwrapApiData } from "@/lib/axios/api-unwrap";
import { showFormApiError } from "@/lib/axios/form-error";
import { useQueryClient } from "@tanstack/react-query";
import { getErrorMessage } from "@/lib/axios/api-error";
import { CLASSES_QUERY_KEY, useAllClasses, useClassActions } from "@/lib/services/class.service";
import { useStudentsCopy } from "@/hooks/useStudentsCopy.hook";
import { useCurrentUserRole } from "@/hooks/useCurrentUserRole";
import { useAllAdminTutors } from "@/hooks/useAdminUsers.hook";
import { currentPersonName } from "@/lib/format/person-name";
import { ParentPicker, toParentOption } from "@/components/students/parent-picker";
import {
  STUDENTS_QUERY_KEY,
  useAllStudentParents,
  useStudentActions,
} from "@/lib/services/student.service";
import { useLocale } from "@/hooks/useLocale.hook";
import { useCommonCopy } from "@/hooks/useCommonCopy.hook";
import { buildStudentCreateSchema } from "@/lib/validation/student-form.schema";
import {
  CreateStudentPayload,
  FormValuesStudent,
  GENDER_ENUM,
  NewStudent,
  ParentOption,
  StudentProps,
} from "@/types";

type ClassOption = { id: string; name: string; code: string };

const DEFAULT_VALUES: FormValuesStudent = {
  tutorId: "",
  studentName: "",
  userCode: "",
  classCode: "",
  gender: GENDER_ENUM.MALE,
  email: "",
  studentPhone: "",
  school: "",
  parentLastName: "",
  parentFirstName: "",
  parentPhone: "",
  parentEmail: "",
  password: "",
};

/** Fields rendered by this form; a 422 on any other field falls back to a toast. */
const FORM_FIELDS = [
  "tutorId",
  "studentName",
  "userCode",
  "classCode",
  "gender",
  "email",
  "studentPhone",
  "school",
  "password",
  "parentLastName",
  "parentFirstName",
  "parentPhone",
  "parentEmail",
] as const;

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-wide text-primary">
      {children}
    </p>
  );
}

/* ─── component ─── */
export function AddStudentDialog({
  open,
  onClose,
  onAdd,
  defaultClassId,
}: StudentProps & {
  /** Lớp đang mở (trang chi tiết lớp): chọn sẵn lớp này trong form (BUG-F). */
  defaultClassId?: string;
}) {
  const copy = useStudentsCopy();
  const common = useCommonCopy();
  const isAdmin = useCurrentUserRole() === "ADMIN";
  const schema = useMemo(
    () => buildStudentCreateSchema(copy.validation, { requireTutor: isAdmin }),
    [copy.validation, isAdmin],
  );
  /* admin picks which tutor manages the new student */
  const { data: tutorsRaw } = useAllAdminTutors(open && isAdmin);
  const tutorOptions = useMemo(
    () =>
      (tutorsRaw?.tutors ?? []).map((t) => ({
        label: currentPersonName(t.firstName, t.lastName) || t.email || "",
        value: t.id,
      })),
    [tutorsRaw],
  );
  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    setError,
    formState: { errors },
  } = useForm<FormValuesStudent>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULT_VALUES,
    // Báo lỗi khi rời ô (sau lần chạm đầu) giống form Sửa học sinh (BUG-D/H3/H4).
    mode: "onTouched",
  });
  /* existing parent picked from search; null = create a new parent from the fields below */
  const [linkedParent, setLinkedParent] = useState<ParentOption | null>(null);
  /**
   * Học sinh đã tạo thành công nhưng ghi danh lớp lỗi: lần submit tiếp theo chỉ thử lại
   * bước ghi danh, không gọi tạo học sinh lần nữa (tránh tạo trùng).
   */
  const [pendingEnroll, setPendingEnroll] = useState<{
    studentId: string;
    added: NewStudent;
  } | null>(null);

  /* picked an existing parent: show their data in the parent fields, locked (sent as parentId only) */
  const linkParent = (parent: ParentOption) => {
    setLinkedParent(parent);
  };

  /* name typed away from the picked parent: unlock the fields for a new parent */
  const unlinkParent = () => {
    setLinkedParent(null);
  };

  /* parent chosen from the dropdown (vs. typed + suggested): hides the parent fields below */
  const [existingParentId, setExistingParentId] = useState("");
  const { language } = useLocale();
  const studentActions = useStudentActions({
    // A fresh student code each time the dialog opens.
    generateCodeOptions: { enabled: open, staleTime: 0 },
  });
  const { data: allParents } = useAllStudentParents(open);
  const parentOptions = useMemo(
    () => (allParents ?? []).map((u) => toParentOption(u, language)),
    [allParents, language],
  );
  const selectParentOptions = useMemo(
    () => [
      { label: copy.parentPicker.selectNone, value: "" },
      ...parentOptions.map((p) => ({
        label: p.name,
        value: p.id,
        description: p.phone ?? "",
        avatar: p.avatar ?? null,
      })),
    ],
    [parentOptions, copy.parentPicker.selectNone],
  );
  const handleSelectParent = (id: string) => {
    setExistingParentId(id);
    const parent = parentOptions.find((p) => p.id === id);
    if (parent) {
      setLinkedParent(parent);
      // keep the (hidden) required name fields valid; payload only sends parentId
      setValue("parentLastName", parent.lastName, { shouldValidate: true });
      setValue("parentFirstName", parent.firstName, { shouldValidate: true });
    } else {
      setLinkedParent(null);
      setValue("parentLastName", "");
      setValue("parentFirstName", "");
      setValue("parentPhone", "");
      setValue("parentEmail", "");
    }
  };

  /* reset form on close */
  useEffect(() => {
    if (!open) reset(DEFAULT_VALUES);
  }, [open, reset]);

  /* opened from a class page: preselect that class */
  useEffect(() => {
    if (open && defaultClassId) setValue("classCode", defaultClassId);
  }, [open, defaultClassId, setValue]);

  const handleClose = useCallback(() => {
    setLinkedParent(null);
    setExistingParentId("");
    setPendingEnroll(null);
    onClose();
  }, [onClose]);

  /* generate a fresh student code every time the dialog opens */
  const { data: studentCode, isFetching: isGeneratingCode } =
    studentActions.generateCode;

  useEffect(() => {
    if (!open || !studentCode) return;
    setValue("userCode", studentCode);
  }, [open, studentCode, setValue]);

  /* classes for the class picker; `enrollStudents` puts the new student into the picked class */
  const queryClient = useQueryClient();
  const classActions = useClassActions({
    listOptions: { enabled: false },
  });
  const { data: classesRaw } = useAllClasses(open);
  const enrollStudents = classActions.enrollStudents;

  const classOptions = useMemo(() => {
    const classes = (classesRaw?.classes ?? []) as ClassOption[];
    return [
      { label: copy.editDialog.classNoneOption, value: "" },
      ...classes.map((c) => ({
        label: c.name,
        value: c.id,
      })),
    ];
  }, [classesRaw, copy]);

  const createStudent = studentActions.create;

  const onSubmit = useCallback((values: FormValuesStudent) => {
    /* BE create nhận một `parentName` duy nhất theo thứ tự "Họ Tên" (tách bằng khoảng trắng đầu tiên). */
    const parentFullName = [values.parentLastName, values.parentFirstName]
      .map((part) => part.trim())
      .filter(Boolean)
      .join(" ");
    const parentPhone = values.parentPhone?.trim() ?? "";
    const parentEmail = values.parentEmail?.trim() ?? "";
    /* phụ huynh MỚI phải có ít nhất SĐT hoặc email để liên lạc (phụ huynh có sẵn đã có sẵn thông tin) */
    if (!linkedParent && !parentPhone && !parentEmail) {
      const message = copy.validation.parentContactRequired;
      setError("parentPhone", { type: "manual", message });
      setError("parentEmail", { type: "manual", message });
      return;
    }
    const parentPayload: Partial<CreateStudentPayload> = linkedParent
      ? { parentId: linkedParent.id }
      : {
          parentName: parentFullName || undefined,
          parentPhone: parentPhone || undefined,
          parentEmail: parentEmail || undefined,
        };
    const payload: CreateStudentPayload = {
      tutorId: isAdmin ? values.tutorId : undefined,
      studentName: values.studentName.trim(),
      userCode: values.userCode?.trim() || undefined,
      gender: values.gender,
      email: values.email.trim().toLowerCase(),
      studentPhone: values.studentPhone?.trim() || undefined,
      school: values.school?.trim() || undefined,
      password: values.password || undefined,
      ...parentPayload,
    };

    const addedStudent = {
      name: values.studentName.trim(),
      userCode: values.userCode?.trim() ?? "",
      classCode: values.classCode?.trim() ?? "",
      studentPhone: values.studentPhone?.trim() ?? "",
      school: values.school?.trim() ?? "",
      parentName: linkedParent ? linkedParent.name : parentFullName,
      parentEmail: linkedParent ? (linkedParent.email ?? "") : parentEmail,
      parentRelationship: "",
      parentPhone: linkedParent ? (linkedParent.phone ?? "") : parentPhone,
    };

    const classId = values.classCode?.trim();

    /* Lần trước học sinh đã được tạo nhưng ghi danh lỗi: chỉ thử lại bước ghi danh. */
    const pending = pendingEnroll;
    if (pending) {
      void (async () => {
        try {
          if (classId) {
            await enrollStudents.mutateAsync({
              classId,
              studentIds: [pending.studentId],
            });
            void queryClient.invalidateQueries({ queryKey: CLASSES_QUERY_KEY });
          }
          setPendingEnroll(null);
          onAdd(pending.added);
          toast.success(copy.addDialog.toastSuccess);
          handleClose();
        } catch (error) {
          toast.error(getErrorMessage(error, copy.addDialog.toastEnrollError));
        }
      })();
      return;
    }

    createStudent.mutate(payload, {
      onSuccess: async (raw) => {
        const created = unwrapApiData<{ id?: string } | null>(raw);
        // `POST /students` does not enrol into a class (that lives in tutor-service), so put the
        // new student into the picked class with a second call.
        if (classId && created?.id) {
          try {
            await enrollStudents.mutateAsync({ classId, studentIds: [created.id] });
            void queryClient.invalidateQueries({ queryKey: CLASSES_QUERY_KEY });
          } catch (error) {
            // Học sinh đã được tạo nhưng ghi danh lỗi: giữ dialog mở và nhớ id để lần submit
            // sau chỉ ghi danh lại (không tạo trùng). Danh sách học sinh refetch để thấy bản ghi mới.
            setPendingEnroll({ studentId: created.id, added: addedStudent });
            void queryClient.invalidateQueries({ queryKey: STUDENTS_QUERY_KEY });
            toast.error(getErrorMessage(error, copy.addDialog.toastEnrollError));
            return;
          }
        }
        toast.success(copy.addDialog.toastSuccess);
        onAdd(addedStudent);
        handleClose();
      },
      // 422 → underline đúng ô; còn lại (trùng mã HS, lỗi server...) → toast với nội dung BE.
      onError: (error) =>
        showFormApiError(error, setError, FORM_FIELDS, copy.addDialog.toastError),
    });
  }, [
    copy.addDialog.toastEnrollError,
    copy.addDialog.toastError,
    copy.addDialog.toastSuccess,
    copy.validation.parentContactRequired,
    createStudent,
    enrollStudents,
    handleClose,
    isAdmin,
    linkedParent,
    onAdd,
    pendingEnroll,
    queryClient,
    setError,
  ]);

  const a = copy.addDialog;

  return (
    <Dialog
      isOpen={open}
      icon={UserPlus}
      title={a.title}
      subtitle={a.subtitle}
      className="max-w-2xl"
      cancelText={common.actions.cancel}
      onCancel={handleClose}
      submitText={a.submitText}
      submitIcon={Check}
      onSubmit={handleSubmit(onSubmit)}
      loading={createStudent.isPending || enrollStudents.isPending}
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-6"
      >
        {/* ── Student info ── */}
        <div className="flex flex-col gap-4">
          <SectionTitle>{a.sectionStudentInfo}</SectionTitle>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {isAdmin && (
              <FormField label={copy.editDialog.tutorLabel} required error={errors.tutorId?.message}>
                <Controller
                  name="tutorId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      options={tutorOptions}
                      value={field.value ?? ""}
                      onValueChange={field.onChange}
                      placeholder={copy.editDialog.tutorPlaceholder}
                      invalid={!!errors.tutorId}
                    />
                  )}
                />
              </FormField>
            )}
            <FormField
              label={a.fullNameLabel}
              htmlFor="student-create-name"
              required
              error={errors.studentName?.message}
            >
              <Input
                id="student-create-name"
                {...register("studentName")}
                placeholder={a.fullNamePlaceholder}
                invalid={!!errors.studentName}
                autoFocus
              />
            </FormField>

            <FormField
              label={a.studentCodeLabel}
              htmlFor="student-create-code"
              error={errors.userCode?.message}
            >
              <Input
                id="student-create-code"
                {...register("userCode")}
                readOnly
                disabled
                invalid={!!errors.userCode}
                placeholder={
                  isGeneratingCode ? a.studentCodeGenerating : a.studentCodePlaceholder
                }
              />
            </FormField>

            <FormField label={a.genderLabel} error={errors.gender?.message}>
              <Controller
                name="gender"
                control={control}
                render={({ field }) => (
                  <ChipGroup
                    variant="block"
                    aria-label={a.genderLabel}
                    className="grid grid-cols-3 gap-3"
                    options={[
                      { value: GENDER_ENUM.MALE, label: a.genderMale },
                      { value: GENDER_ENUM.FEMALE, label: a.genderFemale },
                      { value: GENDER_ENUM.OTHER, label: a.genderOther },
                    ]}
                    selected={[field.value]}
                    onToggle={(value) => field.onChange(value as GENDER_ENUM)}
                  />
                )}
              />
            </FormField>

            <FormField label={a.classLabel} error={errors.classCode?.message}>
              <Controller
                name="classCode"
                control={control}
                render={({ field }) => (
                  <Select
                    options={classOptions}
                    value={field.value ?? ""}
                    onValueChange={field.onChange}
                    placeholder={a.classPlaceholder}
                    invalid={!!errors.classCode}
                  />
                )}
              />
            </FormField>

            <FormField
              label={a.studentEmailLabel}
              htmlFor="student-create-email"
              required
              error={errors.email?.message}
            >
              <Input
                id="student-create-email"
                {...register("email")}
                type="email"
                placeholder={a.studentEmailPlaceholder}
                invalid={!!errors.email}
              />
            </FormField>

            <FormField
              label={a.studentPhoneLabel}
              htmlFor="student-create-phone"
              error={errors.studentPhone?.message}
            >
              <Input
                id="student-create-phone"
                {...register("studentPhone")}
                type="tel"
                placeholder={a.studentPhonePlaceholder}
                invalid={!!errors.studentPhone}
              />
            </FormField>

            <FormField
              label={a.schoolLabel}
              htmlFor="student-create-school"
              error={errors.school?.message}
            >
              <Input
                id="student-create-school"
                {...register("school")}
                placeholder={a.schoolPlaceholder}
                invalid={!!errors.school}
              />
            </FormField>

            <FormField
              label={a.studentPasswordLabel}
              htmlFor="student-create-password"
              hint={a.studentPasswordHint}
              error={errors.password?.message}
            >
              <Input
                id="student-create-password"
                {...register("password")}
                type="password"
                autoComplete="new-password"
                placeholder={a.passwordPlaceholder}
                invalid={!!errors.password}
              />
            </FormField>

            <FormField label={copy.parentPicker.selectLabel} hint={copy.parentPicker.selectHint}>
              <Select
                options={selectParentOptions}
                value={existingParentId}
                onValueChange={handleSelectParent}
                placeholder={copy.parentPicker.selectNone}
              />
            </FormField>
          </div>
        </div>

        {/* ── Parent info ── */}
        {!existingParentId && (
        <div className="flex flex-col gap-4">
          <SectionTitle>{a.sectionParentInfo}</SectionTitle>

          {/* Họ + Tên phụ huynh (bắt buộc) — gõ để tìm phụ huynh có sẵn */}
          <Controller
            name="parentLastName"
            control={control}
            render={({ field: last }) => (
              <Controller
                name="parentFirstName"
                control={control}
                render={({ field: first }) => (
                  <ParentPicker
                    label=""
                    placeholder=""
                    split={{
                      lastName: last.value ?? "",
                      firstName: first.value ?? "",
                      onLastNameChange: last.onChange,
                      onFirstNameChange: first.onChange,
                      lastLabel: a.parentLastNameLabel,
                      firstLabel: a.parentFirstNameLabel,
                      lastPlaceholder: a.parentLastNamePlaceholder,
                      firstPlaceholder: a.parentFirstNamePlaceholder,
                      required: true,
                      lastError: errors.parentLastName?.message,
                      firstError: errors.parentFirstName?.message,
                    }}
                    linked={linkedParent}
                    onLink={linkParent}
                    onUnlink={unlinkParent}
                  />
                )}
              />
            )}
          />

          {!linkedParent && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label={a.parentPhoneLabel}
                htmlFor="student-create-parent-phone"
                error={errors.parentPhone?.message}
              >
                <Input
                  id="student-create-parent-phone"
                  type="tel"
                  {...register("parentPhone")}
                  placeholder={a.parentPhonePlaceholder}
                  invalid={!!errors.parentPhone}
                />
              </FormField>
              <FormField
                label={a.parentEmailLabel}
                htmlFor="student-create-parent-email"
                error={errors.parentEmail?.message}
              >
                <Input
                  id="student-create-parent-email"
                  type="email"
                  {...register("parentEmail")}
                  placeholder={a.parentEmailPlaceholder}
                  invalid={!!errors.parentEmail}
                />
              </FormField>
            </div>
          )}
        </div>
        )}
      </form>
    </Dialog>
  );
}
