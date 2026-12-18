"use client";

import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CalendarPlus, Save } from "lucide-react";
import { toast } from "sonner";

import { Dialog } from "@/components/ui/dialog-form.ui";
import { ConfirmDialog } from "@/components/ui/confirm-dialog.ui";
import { Input } from "@/components/ui/input.ui";
import { DatePicker } from "@/components/ui/date-picker.ui";
import { TimePicker } from "@/components/ui/time-picker.ui";
import { Label } from "@/components/ui/label.ui";
import { Select } from "@/components/ui/select.ui";
import { useGet, usePost } from "@/lib/axios/query";
import { unwrapApiData } from "@/lib/axios/api-unwrap";
import type {
  ApiClassSchedule,
  ApiResponse,
  CreateSessionPayload,
  CurriculumLesson,
  StudentSessionDetail,
} from "@/types";
import { getErrorMessage } from "@/lib/axios";
import { SESSIONS_QUERY_KEY } from "@/lib/services/session.service";
import { useScheduleCopy } from "@/hooks/useScheduleCopy.hook";
import { FieldError } from "../components/field-error";
import { ClassLocationHint } from "../components/class-location-hint";
import { toLocalDateInput } from "@/lib/format/date-input";

/* ─── Helpers ─── */

const todayInput = () => toLocalDateInput(new Date());

/** Thứ (JS getDay) → `dayOfWeek` của BE. */
const DAY_KEYS = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
] as const;

/* ─── Props ─── */

type LessonOption = { id: string; title: string };

type CreateSessionDialogProps = {
  open: boolean;
  onClose: () => void;
  classId: string;
  lessons: LessonOption[];
  nextSessionNumber: number;
  /** Địa điểm/link mặc định của lớp, điền sẵn vào buổi học. */
  classLocation?: string | null;
  /** Lịch cố định của lớp — dùng để cảnh báo khi buổi học lệch lịch. */
  classSchedules?: ApiClassSchedule[] | null;
};

type FormState = {
  title: string;
  lessonId: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  note: string;
};

const getInitialState = (classLocation?: string | null): FormState => ({
  title: "",
  lessonId: "",
  date: todayInput(),
  startTime: "18:00",
  endTime: "20:00",
  location: classLocation?.trim() ?? "",
  note: "",
});

/* ─── Component ─── */

export function CreateSessionDialog({
  open,
  onClose,
  classId,
  lessons,
  nextSessionNumber,
  classLocation,
  classSchedules,
}: CreateSessionDialogProps) {
  const queryClient = useQueryClient();
  const copy = useScheduleCopy().createSession;
  const [form, setForm] = useState<FormState>(getInitialState(classLocation));
  const [offScheduleOpen, setOffScheduleOpen] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const prevOpenRef = useRef(open);

  /* Bài giảng đã chọn: lấy toàn bộ tài liệu bài giảng + bài tập để tự thêm vào buổi học. */
  const lessonQuery = useGet<ApiResponse<CurriculumLesson>, CurriculumLesson>(
    ["curriculum-lesson", form.lessonId],
    `/curriculum/lessons/${form.lessonId}`,
    {
      enabled: open && !!form.lessonId,
      select: (raw) => unwrapApiData<CurriculumLesson>(raw),
    },
  );
  const lessonTheory = form.lessonId ? (lessonQuery.data?.theoryUrls ?? []) : [];
  const lessonExercise = form.lessonId ? (lessonQuery.data?.exerciseUrls ?? []) : [];

  const update = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    // Lỗi "nhập tiêu đề hoặc chọn bài giảng" tự gỡ khi một trong hai đã có giá trị (BUG-E).
    if (field === "title" || field === "lessonId")
      setErrors((p) => (p.title ? { ...p, title: "" } : p));
  };

  /* reset when opened */
  useEffect(() => {
    if (open && open !== prevOpenRef.current) {
      setForm(getInitialState(classLocation));
      setErrors({});
    }
    prevOpenRef.current = open;
     
  }, [open]);

  const { mutate, isPending: loading } = usePost<
    ApiResponse<StudentSessionDetail>,
    CreateSessionPayload
  >("/sessions", {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["class-sessions", classId] });
      queryClient.invalidateQueries({ queryKey: SESSIONS_QUERY_KEY });
      toast.success(copy.toastSuccess);
      onClose();
    },
    onError: (err) => toast.error(getErrorMessage(err, copy.toastError)),
  });

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose, loading]);

  const validate = () => {
    const e: typeof errors = {};
    if (!form.date) e.date = copy.dateRequired;
    if (!form.startTime) e.startTime = copy.startTimeRequired;
    if (!form.endTime) e.endTime = copy.endTimeRequired;
    if (
      form.date &&
      form.startTime &&
      form.endTime &&
      new Date(`${form.date}T${form.endTime}`) <=
        new Date(`${form.date}T${form.startTime}`)
    ) {
      e.endTime = copy.endAfterStart;
    }
    if (!form.title.trim() && !form.lessonId) {
      e.title = copy.titleOrLessonError;
    }
    setErrors(e);
    return !Object.keys(e).length;
  };

  /** Buổi học không khớp bất kỳ khung giờ cố định nào của lớp. */
  const isOffSchedule = () => {
    const slots = classSchedules ?? [];
    if (!slots.length || !form.date) return false;
    const day = DAY_KEYS[new Date(`${form.date}T00:00:00`).getDay()];
    return !slots.some(
      (slot) =>
        slot.dayOfWeek === day &&
        slot.startTime.slice(0, 5) === form.startTime,
    );
  };

  const handleSubmit = () => {
    if (!validate()) return;
    if (form.lessonId && lessonQuery.isLoading) {
      toast.error(copy.lessonLoadingError);
      return;
    }
    if (isOffSchedule()) {
      setOffScheduleOpen(true);
      return;
    }
    submitSession();
  };

  const submitSession = () => {
    setOffScheduleOpen(false);
    mutate({
      classId,
      lessonId: form.lessonId || undefined,
      title:
        form.title.trim() ||
        lessons.find((l) => l.id === form.lessonId)?.title ||
        undefined,
      sessionNumber: nextSessionNumber,
      startAt: new Date(`${form.date}T${form.startTime}`).toISOString(),
      endAt: new Date(`${form.date}T${form.endTime}`).toISOString(),
      location: form.location.trim() || undefined,
      note: form.note.trim() || undefined,
      theoryUrls: lessonTheory,
      exerciseUrls: lessonExercise,
    });
  };

  const lessonOptions = [
    { value: "", label: copy.noLesson },
    ...lessons.map((lesson) => ({ value: lesson.id, label: lesson.title })),
  ];

  return (
    <>
    <ConfirmDialog
      open={offScheduleOpen}
      onClose={() => setOffScheduleOpen(false)}
      onConfirm={submitSession}
      loading={loading}
      title={copy.offScheduleTitle}
      description={copy.offScheduleDescription}
      confirmLabel={copy.offScheduleConfirm}
      variant="default"
    />
    <Dialog
      isOpen={open}
      icon={CalendarPlus}
      title={copy.title}
      subtitle={copy.subtitle}
      cancelText={copy.cancel}
      onCancel={onClose}
      submitText={loading ? copy.submitting : copy.submit}
      submitIcon={loading ? undefined : Save}
      onSubmit={handleSubmit}
      loading={loading}
    >
      {/* Title */}
      <div className="space-y-1.5">
        <Label>{copy.titleLabel}</Label>
        <Input
          value={form.title}
          onChange={(e) => update("title", e.target.value)}
          placeholder={copy.titlePlaceholder}
          invalid={!!errors.title}
        />
        <FieldError msg={errors.title} />
      </div>

      {/* Lesson */}
      <div className="space-y-1.5">
        <Label>{copy.lessonLabel}</Label>
        <Select
          value={form.lessonId}
          onValueChange={(v) => update("lessonId", v)}
          options={lessonOptions}
        />
        {form.lessonId && (
          <p className="text-xs text-muted-foreground">
            {lessonQuery.isLoading
              ? copy.lessonLoading
              : copy.lessonMaterialsSummary(
                  lessonTheory.length,
                  lessonExercise.length,
                )}
          </p>
        )}
      </div>

      {/* Date */}
      <div className="space-y-1.5">
        <Label>
          {copy.dateLabel} <span className="text-red-400">*</span>
        </Label>
        <DatePicker
          value={form.date}
          onValueChange={(v) => {
            update("date", v);
            setErrors((p) => ({ ...p, date: "" }));
          }}
          invalid={!!errors.date}
        />
        <FieldError msg={errors.date} />
      </div>

      {/* Time range */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label>
            {copy.startTimeLabel} <span className="text-red-400">*</span>
          </Label>
          <TimePicker
            value={form.startTime}
            onValueChange={(v) => {
              update("startTime", v);
              setErrors((p) => ({ ...p, startTime: "", endTime: "" }));
            }}
            invalid={!!errors.startTime}
          />
          <FieldError msg={errors.startTime} />
        </div>
        <div className="space-y-1.5">
          <Label>
            {copy.endTimeLabel} <span className="text-red-400">*</span>
          </Label>
          <TimePicker
            value={form.endTime}
            onValueChange={(v) => {
              update("endTime", v);
              setErrors((p) => ({ ...p, endTime: "" }));
            }}
            invalid={!!errors.endTime}
          />
          <FieldError msg={errors.endTime} />
        </div>
      </div>

      {/* Location */}
      <div className="space-y-1.5">
        <Label>{copy.locationLabel}</Label>
        <Input
          value={form.location}
          onChange={(e) => update("location", e.target.value)}
          placeholder={copy.locationPlaceholder}
        />
        <ClassLocationHint
          classLocation={classLocation}
          value={form.location}
          onUseClassLocation={() =>
            update("location", classLocation?.trim() ?? "")
          }
        />
      </div>

      {/* Note */}
      <div className="space-y-1.5">
        <Label>{copy.noteLabel}</Label>
        <textarea
          value={form.note}
          onChange={(e) => update("note", e.target.value)}
          rows={3}
          placeholder={copy.notePlaceholder}
          className="w-full resize-none rounded-lg border border-[#E7EEEC] dark:border-border bg-white dark:bg-card px-3 py-2.5 text-sm text-[#16302b] dark:text-foreground outline-none placeholder:text-[#9AAEA9] focus:border-[#0E9F8E] focus:ring-2 focus:ring-[#0E9F8E]/30 transition-colors"
        />
      </div>
    </Dialog>
    </>
  );
}
