"use client";

import { currentPersonName } from "@/lib/format/person-name";
import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Dialog } from "@/components/ui/dialog-form.ui";
import { Input } from "@/components/ui/input.ui";
import { Label } from "@/components/ui/label.ui";
import { DatePicker } from "@/components/ui/date-picker.ui";
import { Select } from "@/components/ui/select.ui";
import { useGet, usePost } from "@/lib/axios/query";
import { unwrapApiData } from "@/lib/axios/api-unwrap";
import { getErrorMessage } from "@/lib/axios";
import { useFeesCopy } from "@/hooks/useFeesCopy.hook";
import type {
  ApiResponse,
  CreateTuitionPayload,
  TuitionRecord,
} from "@/types";
import { CLASSES_QUERY_KEY } from "@/lib/services/class.service";

type ClassOption = {
  id: string;
  name: string;
  code: string;
  tuition: string;
};

type StudentOption = {
  id: string;
  firstName: string;
  lastName: string;
};

/**
 * Remounted each time it opens (see `key` at the call site), so plain
 * `useState("")` initializers are enough — no reset effect needed.
 */
type Props = {
  classes: ClassOption[];
  onClose: () => void;
};

export const CreateTuitionDialog = ({ classes, onClose }: Props) => {
  const copy = useFeesCopy();
  const queryClient = useQueryClient();
  const [classId, setClassId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});

  // Gỡ lỗi của một trường ngay khi người dùng sửa giá trị (HP-2).
  const clearError = (field: string) =>
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));

  const classOptions = useMemo(
    () => classes.map((c) => ({ label: `${c.name} (${c.code})`, value: c.id })),
    [classes],
  );

  const { data: studentsRaw } = useGet<
    ApiResponse<StudentOption[]>,
    StudentOption[]
  >([...CLASSES_QUERY_KEY, "students-lite", classId], `/classes/${classId}/students`, {
    enabled: !!classId,
    select: (raw) => {
      const data = unwrapApiData<StudentOption[]>(raw);
      // `data: null` → unwrapApiData trả nguyên envelope, không phải mảng.
      return Array.isArray(data) ? data : [];
    },
  });

  const studentOptions = useMemo(
    () =>
      (studentsRaw ?? []).map((s) => ({
        label: currentPersonName(s.firstName, s.lastName),
        value: s.id,
      })),
    [studentsRaw],
  );

  const handleClassChange = (value: string) => {
    setClassId(value);
    setStudentId("");
    clearError("classId");
    const cls = classes.find((c) => c.id === value);
    if (cls) setAmount(String(Number(cls.tuition) || 0));
  };

  const createTuition = usePost<
    ApiResponse<TuitionRecord>,
    CreateTuitionPayload
  >("/tuitions", {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tuitions"] });
      toast.success(copy.createDialog.toastSuccess);
      onClose();
    },
    onError: (err) =>
      toast.error(getErrorMessage(err, copy.createDialog.toastError)),
  });

  // Số tiền không hợp lệ hiện ngay khi nhập (HP-1), không chờ bấm Tạo.
  const amountError =
    errors.amount ??
    (amount !== "" && !(Number(amount) > 0)
      ? copy.createDialog.amountInvalid
      : undefined);

  const submit = () => {
    const newErrors: typeof errors = {};
    if (!classId) newErrors.classId = copy.createDialog.classRequired;
    if (!studentId) newErrors.studentId = copy.createDialog.studentRequired;
    const amountNum = Number(amount);
    if (!amount || Number.isNaN(amountNum) || amountNum <= 0)
      newErrors.amount = copy.createDialog.amountInvalid;

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    createTuition.mutate({
      classId,
      studentId,
      amount: amountNum,
      dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
      note: note.trim() || undefined,
    });
  };

  return (
    <Dialog
      isOpen
      icon={Plus}
      title={copy.createDialog.title}
      subtitle={copy.createDialog.subtitle}
      cancelText={copy.createDialog.cancel}
      onCancel={onClose}
      submitText={copy.createDialog.submit}
      submitIcon={Plus}
      onSubmit={submit}
      loading={createTuition.isPending}
      className="max-w-lg"
    >
      <div className="space-y-1.5">
        <Label>{copy.createDialog.classLabel}</Label>
        <Select
          options={classOptions}
          value={classId}
          onValueChange={handleClassChange}
          placeholder={copy.createDialog.classPlaceholder}
          invalid={!!errors.classId}
        />
        {errors.classId && (
          <p className="text-xs text-destructive">{errors.classId}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label>{copy.createDialog.studentLabel}</Label>
        <Select
          options={studentOptions}
          value={studentId}
          onValueChange={(value) => {
            setStudentId(value);
            clearError("studentId");
          }}
          placeholder={
            classId
              ? copy.createDialog.studentPlaceholder
              : copy.createDialog.studentNeedClass
          }
          disabled={!classId}
          invalid={!!errors.studentId}
        />
        {errors.studentId && (
          <p className="text-xs text-destructive">{errors.studentId}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label>{copy.createDialog.amountLabel}</Label>
        <Input
          value={amount}
          // Giữ dấu "-" để người dùng thấy lỗi số âm thay vì tự bị đổi thành số dương (HP-1).
          onChange={(e) => {
            setAmount(e.target.value.replace(/[^\d-]/g, ""));
            clearError("amount");
          }}
          placeholder={copy.createDialog.amountPlaceholder}
          invalid={!!amountError}
        />
        {amountError && (
          <p className="text-xs text-destructive">{amountError}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label>{copy.createDialog.dueDateLabel}</Label>
        <DatePicker value={dueDate} onValueChange={setDueDate} />
      </div>

      <div className="space-y-1.5">
        <Label>{copy.createDialog.noteLabel}</Label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          placeholder={copy.createDialog.notePlaceholder}
          className="w-full resize-none rounded-md border border-input bg-surface-container-lowest px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary dark:bg-input/30"
        />
      </div>
    </Dialog>
  );
};
