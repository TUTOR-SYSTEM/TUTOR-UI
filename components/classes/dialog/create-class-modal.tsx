"use client";

import { SUBJECT_OPTIONS as SUBJECT_NAMES } from "@/lib/subjects";
import { useEffect, useMemo, useState, startTransition } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  Check,
  ChevronRight,
  Laptop,
  Loader2,
  MapPin,
  Plus,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { Dialog } from "@/components/ui/dialog-form.ui";
import { Input } from "@/components/ui/input.ui";
import { DatePicker } from "@/components/ui/date-picker.ui";
import { Label } from "@/components/ui/label.ui";
import { Select } from "@/components/ui/select.ui";
import { axiosInstance, getErrorMessage } from "@/lib/axios";
import { unwrapApiData } from "@/lib/axios/api-unwrap";
import { useClassActions, invalidateClassRelatedQueries } from "@/lib/services/class.service";
import { useCurriculumActions } from "@/lib/services/curriculum.service";
import { useScheduleActions } from "@/lib/services/schedule.service";
import { useClassFormCopy } from "@/hooks/useClassFormCopy.hook";
import { useCommonCopy } from "@/hooks/useCommonCopy.hook";
import { useCurrentUserId } from "@/hooks/useCurrentUserId";
import { CreateClassStepper } from "../components/create-class-stepper";
import { FieldError } from "../components/field-error";
import type { CurriculumFramework } from "@/types";
import { ScheduleSlotsEditor, toBackendSchedules } from "../components/schedule-slots-editor";
import type { ScheduleFormat, ScheduleSlot } from "@/types/schedule.types";

/* ─── Types ─── */

type Step = 1 | 2 | 3;

/* ─── Constants ─── */

const BRAND = "#0E9F8E";
const BRAND_LIGHT = "#E4F6EF";

/* Mã thứ trong SCHEDULE_DAYS (T2..CN) → `Date.getDay()` (0 = CN). */
const UI_DAY_TO_JS_WEEKDAY: Record<string, number> = {
  CN: 0,
  T2: 1,
  T3: 2,
  T4: 3,
  T5: 4,
  T6: 5,
  T7: 6,
};

const JS_WEEKDAY_TO_UI_DAY = Object.fromEntries(
  Object.entries(UI_DAY_TO_JS_WEEKDAY).map(([ui, js]) => [js, ui]),
) as Record<number, string>;

/** BE nhận tối đa 50 buổi mỗi lần tạo. */
const SESSION_BULK_LIMIT = 50;

/**
 * Sinh các buổi học từ lịch đã chọn (BUG-C): mỗi ngày trong [startDate, endDate] khớp thứ của một
 * khung giờ thì tạo một buổi, đánh số tăng dần theo thời gian.
 */
function buildSessionItems({
  slots,
  startDate,
  endDate,
  classLocation,
}: {
  slots: ScheduleSlot[];
  startDate: string;
  endDate: string;
  classLocation: string;
}) {
  const from = new Date(`${startDate}T00:00:00`);
  const to = new Date(`${endDate}T00:00:00`);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return [];
  const items: { startAt: string; endAt: string; location?: string }[] = [];
  for (const d = new Date(from); d <= to; d.setDate(d.getDate() + 1)) {
    const uiDay = JS_WEEKDAY_TO_UI_DAY[d.getDay()];
    const ymd = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate(),
    ).padStart(2, "0")}`;
    for (const slot of slots) {
      if (!slot.days.includes(uiDay) || !slot.startTime) continue;
      const startAt = new Date(`${ymd}T${slot.startTime}:00`);
      const minutes = parseInt(slot.duration, 10) || 0;
      const endAt = new Date(startAt.getTime() + minutes * 60_000);
      const location = slot.location?.trim() || classLocation;
      items.push({
        startAt: startAt.toISOString(),
        endAt: endAt.toISOString(),
        ...(location ? { location } : {}),
      });
    }
  }
  items.sort((a, b) => a.startAt.localeCompare(b.startAt));
  return items.map((item, index) => ({ ...item, sessionNumber: index + 1 }));
}

const GRADES = [
  "Lớp 6",
  "Lớp 7",
  "Lớp 8",
  "Lớp 9",
  "Lớp 10",
  "Lớp 11",
  "Lớp 12",
];

const SUBJECT_CHOICES = SUBJECT_NAMES.map((s) => ({ label: s, value: s }));
const GRADE_OPTIONS = GRADES.map((g) => ({ label: g, value: g }));

/* ─── Helpers ─── */

const currency = (v: number) =>
  v.toLocaleString("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  });

/* ─── Modal ─── */

type CreateClassModalProps = { open: boolean; onClose: () => void };

export const CreateClassModal = ({ open, onClose }: CreateClassModalProps) => {
  const copy = useClassFormCopy();
  const commonCopy = useCommonCopy();
  const [step, setStep] = useState<Step>(1);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleClose = () => {
    if (!isSubmitting) onClose();
  };

  /* form state */
  const [className, setClassName] = useState("");
  const [subject, setSubject] = useState("");
  const [grade, setGrade] = useState("");
  const [teachingType, setTeachingType] = useState<"1-1" | "group">("1-1");
  /* Sĩ số tối đa của lớp nhóm (2–10); lớp 1 kèm 1 luôn là 1. */
  const [maxStudents, setMaxStudents] = useState("10");
  const [description, setDescription] = useState("");
  const [classFormat, setClassFormat] = useState<ScheduleFormat>("ONLINE");
  const [onlineLocation, setOnlineLocation] = useState("");
  const [offlineLocation, setOfflineLocation] = useState("");
  const [curriculumId, setCurriculumId] = useState("");
  const [curriculumSearch, setCurriculumSearch] = useState("");
  const [schedules, setSchedules] = useState<ScheduleSlot[]>([
    {
      days: [],
      startTime: "08:00",
      duration: "90 phút",
      format: "ONLINE",
      location: "",
    },
  ]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [feePerSession, setFeePerSession] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<
    "session" | "week" | "month"
  >("session");

  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});

  const PAYMENT_OPTIONS = [
    { value: "session" as const, label: copy.create.step3.paymentSession },
    { value: "week" as const, label: copy.create.step3.paymentWeek },
    { value: "month" as const, label: copy.create.step3.paymentMonth },
  ];

  /* derived */
  const queryClient = useQueryClient();
  const { create, generateCode } = useClassActions({
    generateCodeOptions: { enabled: open, staleTime: 0 },
  });
  const { createBulk } = useScheduleActions();
  const tutorId = useCurrentUserId();

  const { data: generatedCode } = generateCode;
  const classCode = generatedCode || "---";

  const frameworksResult = useCurriculumActions({
    list: { limit: 100 },
    listOptions: { enabled: open },
  }).list;
  const frameworksData = frameworksResult.data;
  const frameworksLoading = frameworksResult.isLoading;
  const frameworks = useMemo<CurriculumFramework[]>(
    () => frameworksData ?? [],
    [frameworksData],
  );

  const filteredFrameworks = useMemo(() => {
    const q = curriculumSearch.trim().toLowerCase();
    if (!q) return [];
    return frameworks.filter((fw) =>
      [fw.subject, fw.grade, fw.code, fw.courseTime]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(q)),
    );
  }, [frameworks, curriculumSearch]);

  const selectedFramework = useMemo(
    () => frameworks.find((fw) => fw.id === curriculumId) ?? null,
    [frameworks, curriculumId],
  );

  const selectedDays = schedules.flatMap((s) => s.days);
  /* Số buổi = số ngày trong [startDate, endDate] có thứ khớp lịch đã chọn. */
  const totalSessions = useMemo(() => {
    if (!startDate || !endDate) return 0;
    const from = new Date(`${startDate}T00:00:00`);
    const to = new Date(`${endDate}T00:00:00`);
    if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return 0;
    const weekdays = new Set(
      selectedDays
        .map((d) => UI_DAY_TO_JS_WEEKDAY[d])
        .filter((v): v is number => v !== undefined),
    );
    if (weekdays.size === 0) return 0;
    let count = 0;
    for (const d = new Date(from); d <= to; d.setDate(d.getDate() + 1)) {
      if (weekdays.has(d.getDay())) count += 1;
    }
    return count;
  }, [startDate, endDate, selectedDays]);
  const totalTuition = totalSessions * feePerSession;

  const handleTeachingTypeChange = (value: "1-1" | "group") => {
    setTeachingType(value);
  };

  /* reset */
  useEffect(() => {
    if (!open) return;
    startTransition(() => {
      setStep(1);
      setShowSuccess(false);
      setClassName("");
      setSubject("");
      setGrade("");
      setTeachingType("1-1");
      setMaxStudents("10");
      setDescription("");
      setClassFormat("ONLINE");
      setOnlineLocation("");
      setOfflineLocation("");
      setCurriculumId("");
      setCurriculumSearch("");
      setSchedules([
        {
          days: [],
          startTime: "08:00",
          duration: "90 phút",
          format: "ONLINE" as ScheduleFormat,
          location: "",
        },
      ]);
      setStartDate("");
      setEndDate("");
      setFeePerSession(0);
      setPaymentMethod("session");
      setErrors({});
    });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose, isSubmitting]);

  /* validation */
  const validate1 = () => {
    const e: typeof errors = {};
    if (!className.trim()) e.className = copy.common.classNameError;
    if (!subject) e.subject = copy.common.subjectError;
    if (!grade) e.grade = copy.create.step1.gradeError;
    if (teachingType === "group") {
      const n = Number(maxStudents);
      if (!Number.isInteger(n) || n < 2 || n > 10)
        e.maxStudents = copy.create.step1.maxStudentsError;
    }
    setErrors(e);
    return !Object.keys(e).length;
  };

  /* Bước 2: địa điểm/link bắt buộc (BUG-01). Lớp ONLINE phải là URL http(s). */
  const validate2 = () => {
    const e: typeof errors = {};
    const value = (classFormat === "ONLINE" ? onlineLocation : offlineLocation).trim();
    if (!value) {
      e.location =
        classFormat === "ONLINE"
          ? copy.common.onlineLocationRequired
          : copy.common.offlineLocationRequired;
    } else if (classFormat === "ONLINE" && !/^https?:\/\/\S+$/i.test(value)) {
      e.location = copy.common.onlineLinkError;
    }
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleNext = () => {
    if (step === 1 && validate1()) setStep(2);
    else if (step === 2 && validate2()) {
      const defaultLocation =
        classFormat === "ONLINE" ? onlineLocation : offlineLocation;
      setSchedules((prev) =>
        prev.map((s) => ({
          ...s,
          format: classFormat,
          location: defaultLocation,
        })),
      );
      setStep(3);
    }
  };
  const handlePrev = () => {
    if (step > 1) setStep((s) => (s - 1) as Step);
  };

  const validate3 = () => {
    const e: typeof errors = {};
    if (!schedules.some((s) => s.days.length > 0))
      e.schedule = copy.create.step3.scheduleRequiredError;
    if (!startDate) e.startDate = copy.create.step3.startDateRequiredError;
    if (!endDate) e.endDate = copy.create.step3.endDateRequiredError;
    if (
      startDate &&
      endDate &&
      new Date(endDate) < new Date(startDate)
    )
      e.endDate = copy.common.endDateBeforeStartError;
    if (feePerSession <= 0) e.fee = copy.common.feeRequiredError;
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleFinish = async () => {
    if (!validate3()) {
      toast.error(copy.create.toast.missingFields);
      return;
    }
    if (!tutorId || !generatedCode) {
      toast.error(copy.create.toast.createErrorFallback);
      return;
    }
    setIsSubmitting(true);
    try {
      const location = (
        classFormat === "ONLINE" ? onlineLocation : offlineLocation
      ).trim();
      const createdRaw = await create.mutateAsync({
        code: generatedCode,
        tutorId,
        name: className.trim(),
        subject,
        description: description.trim() || undefined,
        tuition: feePerSession,
        maxStudents: teachingType === "1-1" ? 1 : Number(maxStudents),
        format: classFormat,
        location: location || undefined,
        curriculumId: curriculumId || undefined,
        startTime: startDate ? new Date(startDate).toISOString() : undefined,
        endTime: endDate ? new Date(endDate).toISOString() : undefined,
      });
      const created = unwrapApiData<{ id: string }>(createdRaw);
      if (!created?.id) {
        toast.error(copy.create.toast.classIdMissing);
        return;
      }

      const scheduleItems = toBackendSchedules(schedules);
      if (scheduleItems.length) {
        await createBulk.mutateAsync({
          classId: created.id,
          schedules: scheduleItems,
        });
        // Sinh buổi học theo lịch trong khoảng ngày của lớp (BUG-C: trước đây không có buổi nào).
        const sessionItems = buildSessionItems({
          slots: schedules,
          startDate,
          endDate,
          classLocation: location,
        });
        // Lớp đã tạo xong ở đây: lỗi sinh buổi không được làm wizard kẹt hay báo như lỗi tạo lớp.
        try {
          for (let i = 0; i < sessionItems.length; i += SESSION_BULK_LIMIT) {
            await axiosInstance.post("/sessions/bulk", {
              classId: created.id,
              sessions: sessionItems.slice(i, i + SESSION_BULK_LIMIT),
            });
          }
        } catch (sessionErr) {
          void invalidateClassRelatedQueries(queryClient);
          toast.error(getErrorMessage(sessionErr, copy.create.toast.sessionsFailed));
          setShowSuccess(true);
          return;
        }
      }

      void invalidateClassRelatedQueries(queryClient);
      toast.success(copy.create.toast.createSuccess);
      setShowSuccess(true);
    } catch (err) {
      toast.error(getErrorMessage(err, copy.create.toast.createErrorFallback));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <Dialog
      isOpen={open}
      icon={Plus}
      title={copy.create.title}
      subtitle={copy.create.subtitle}
      className="w-225 max-w-[calc(100vw-2rem)]"
      cancelText={
        showSuccess ? copy.create.success.viewDetail : commonCopy.actions.cancel
      }
      onCancel={showSuccess ? onClose : handleClose}
      submitText={
        showSuccess
          ? copy.create.success.createFirstSession
          : step < 3
            ? copy.create.footer.next
            : isSubmitting
              ? copy.create.footer.finishing
              : copy.create.footer.finish
      }
      submitIcon={showSuccess ? undefined : step < 3 ? ChevronRight : Check}
      onSubmit={showSuccess ? onClose : step < 3 ? handleNext : handleFinish}
      loading={!showSuccess && isSubmitting}
    >
      {showSuccess ? (
        /* ── Success ── */
        <div className="flex flex-col items-center py-6 text-center">
          <div className="mb-6 flex size-16 items-center justify-center rounded-full bg-primary/10">
            <Check className="size-8 text-primary" />
          </div>
          <h3 className="mb-2 text-2xl font-bold text-foreground">
            {copy.create.success.title}
          </h3>
          <p className="text-foreground">
            {copy.create.success.messagePrefix}{" "}
            <span className="font-semibold">{className}</span>{" "}
            {copy.create.success.messageSuffix}
          </p>
        </div>
      ) : (
        <>
          {/* Stepper */}
          <div className="flex items-center gap-3">
            {step > 1 && (
              <button
                type="button"
                onClick={handlePrev}
                disabled={isSubmitting}
                className="flex shrink-0 items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
              >
                <ChevronRight className="size-4 rotate-180" />
                {commonCopy.actions.back}
              </button>
            )}
            <div className="flex-1 overflow-x-auto">
              <CreateClassStepper current={step} />
            </div>
          </div>

          {/* ── Step 1: Info ── */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {/* Class name */}
                <div className="space-y-1.5">
                  <Label>
                    {copy.common.classNameLabel}{" "}
                    <span className="text-red-400">*</span>
                  </Label>
                  <Input
                    value={className}
                    onChange={(e) => {
                      setClassName(e.target.value);
                      setErrors((p) => ({ ...p, className: "" }));
                    }}
                    placeholder={copy.common.classNamePlaceholder}
                    invalid={!!errors.className}
                  />
                  <FieldError msg={errors.className} />
                </div>

                {/* Class code */}
                <div className="space-y-1.5">
                  <Label>{copy.create.step1.classCodeLabel}</Label>
                  <div className="relative">
                    <Input
                      value={classCode}
                      readOnly
                      className="cursor-default bg-[#F3F7F5] dark:bg-muted text-[#9AAEA9] dark:text-muted-foreground"
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded bg-[#E7EEEC] dark:bg-muted px-1.5 py-0.5 text-[10px] font-medium text-[#9AAEA9] dark:text-muted-foreground">
                      {copy.create.step1.classCodeAuto}
                    </span>
                  </div>
                </div>

                {/* Subject */}
                <div className="space-y-1.5">
                  <Label>
                    {copy.common.subjectLabel}{" "}
                    <span className="text-red-400">*</span>
                  </Label>
                  <Select
                    value={subject}
                    onValueChange={(v) => {
                      setSubject(v);
                      setErrors((p) => ({ ...p, subject: "" }));
                    }}
                    options={SUBJECT_CHOICES}
                    placeholder={copy.common.subjectPlaceholder}
                    invalid={!!errors.subject}
                  />
                  <FieldError msg={errors.subject} />
                </div>

                {/* Grade */}
                <div className="space-y-1.5">
                  <Label>
                    {copy.create.step1.gradeLabel}{" "}
                    <span className="text-red-400">*</span>
                  </Label>
                  <Select
                    value={grade}
                    onValueChange={(v) => {
                      setGrade(v);
                      setErrors((p) => ({ ...p, grade: "" }));
                    }}
                    options={GRADE_OPTIONS}
                    placeholder={copy.create.step1.gradePlaceholder}
                    invalid={!!errors.grade}
                  />
                  <FieldError msg={errors.grade} />
                </div>
              </div>

              {/* Teaching type */}
              <div className="space-y-2">
                <Label>{copy.create.step1.teachingTypeLabel}</Label>
                <div className="grid grid-cols-2 gap-3">
                  {(
                    [
                      {
                        value: "1-1" as const,
                        title: copy.common.teachingType1on1Title,
                        desc: copy.common.teachingType1on1Desc,
                      },
                      {
                        value: "group" as const,
                        title: copy.common.teachingTypeGroupTitle,
                        desc: copy.common.teachingTypeGroupDesc,
                      },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleTeachingTypeChange(opt.value)}
                      className={cn(
                        "flex flex-col items-start rounded-xl border-2 p-4 text-left transition-all",
                        teachingType === opt.value
                          ? "border-[#0E9F8E] bg-[#E4F6EF] dark:bg-primary-light"
                          : "border-[#E7EEEC] dark:border-border bg-white dark:bg-card hover:border-[#0E9F8E]/40",
                      )}
                    >
                      <span
                        className="text-sm font-semibold"
                        style={{
                          color: teachingType === opt.value ? BRAND : "#16302b",
                        }}
                      >
                        {opt.title}
                      </span>
                      <span className="mt-0.5 text-xs text-[#9AAEA9] dark:text-muted-foreground">
                        {opt.desc}
                      </span>
                    </button>
                  ))}
                </div>
                {teachingType === "group" && (
                  <div className="space-y-1.5 pt-2">
                    <Label>{copy.create.step1.maxStudentsLabel}</Label>
                    <Input
                      type="number"
                      min={2}
                      max={10}
                      step={1}
                      value={maxStudents}
                      onChange={(e) => {
                        setMaxStudents(e.target.value);
                        setErrors((p) => ({ ...p, maxStudents: "" }));
                      }}
                      invalid={!!errors.maxStudents}
                      className="h-10 w-32"
                    />
                    <p className="text-xs text-[#9AAEA9] dark:text-muted-foreground">
                      {copy.create.step1.maxStudentsHint}
                    </p>
                    <FieldError msg={errors.maxStudents} />
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <Label>{copy.create.step1.descriptionLabel}</Label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder={copy.common.descriptionPlaceholder}
                  className="w-full resize-none rounded-lg border border-[#E7EEEC] dark:border-border bg-white dark:bg-card px-3 py-2.5 text-sm text-[#16302b] dark:text-foreground outline-none placeholder:text-[#9AAEA9] focus:border-[#0E9F8E] focus:ring-2 focus:ring-[#0E9F8E]/30 transition-colors"
                />
              </div>
            </div>
          )}

          {/* ── Step 2: Format & Curriculum ── */}
          {step === 2 && (
            <div className="space-y-7">
              {/* Teaching format */}
              <div className="space-y-2">
                <Label>
                  {copy.create.step2.formatLabel}{" "}
                  <span className="text-red-400">*</span>
                </Label>
                <p className="text-xs text-[#9AAEA9] dark:text-muted-foreground">
                  {copy.create.step2.formatHint}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {(
                    [
                      {
                        value: "ONLINE" as ScheduleFormat,
                        title: copy.common.formatOnlineTitle,
                        desc: copy.common.formatOnlineDesc,
                        icon: Laptop,
                      },
                      {
                        value: "OFFLINE" as ScheduleFormat,
                        title: copy.common.formatOfflineTitle,
                        desc: copy.common.formatOfflineDesc,
                        icon: MapPin,
                      },
                    ] as const
                  ).map((opt) => {
                    const isOnline = opt.value === "ONLINE";
                    const locationValue = isOnline
                      ? onlineLocation
                      : offlineLocation;
                    const setLocationValue = isOnline
                      ? setOnlineLocation
                      : setOfflineLocation;
                    const selected = classFormat === opt.value;
                    return (
                      <div
                        key={opt.value}
                        className={cn(
                          "rounded-xl border-2 p-4 transition-all",
                          selected
                            ? "border-[#0E9F8E] bg-[#E4F6EF] dark:bg-primary-light"
                            : "border-[#E7EEEC] dark:border-border bg-white dark:bg-card hover:border-[#0E9F8E]/40",
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => setClassFormat(opt.value)}
                          className="flex w-full items-start gap-3 text-left"
                        >
                          <opt.icon
                            className="size-5 shrink-0"
                            style={{
                              color: selected ? BRAND : "#9AAEA9",
                            }}
                          />
                          <div>
                            <span
                              className="block text-sm font-semibold"
                              style={{
                                color: selected ? BRAND : "#16302b",
                              }}
                            >
                              {opt.title}
                            </span>
                            <span className="mt-0.5 block text-xs text-[#9AAEA9] dark:text-muted-foreground">
                              {opt.desc}
                            </span>
                          </div>
                        </button>

                        <div className="mt-3 space-y-1">
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-[#9AAEA9] dark:text-muted-foreground">
                            {isOnline
                              ? copy.common.onlineLocationLabel
                              : copy.common.offlineLocationLabel}
                          </p>
                          <Input
                            type="text"
                            value={locationValue}
                            onChange={(e) => {
                              setLocationValue(e.target.value);
                              if (selected) setErrors((p) => ({ ...p, location: "" }));
                            }}
                            placeholder={
                              isOnline
                                ? copy.common.onlineLocationPlaceholder
                                : copy.common.offlineLocationPlaceholder
                            }
                            className="h-10"
                            invalid={selected && !!errors.location}
                          />
                          {selected && <FieldError msg={errors.location} />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Curriculum import */}
              <div className="space-y-2">
                <Label>{copy.common.curriculumLabel}</Label>
                <p className="text-xs text-[#9AAEA9] dark:text-muted-foreground">
                  {copy.common.curriculumHint}
                </p>

                {selectedFramework ? (
                  <div className="flex items-center gap-3 rounded-xl border border-[#0E9F8E] bg-[#E4F6EF] dark:bg-primary-light px-4 py-3">
                    <span
                      className="flex size-9 shrink-0 items-center justify-center rounded-full text-white"
                      style={{ background: BRAND }}
                    >
                      <BookOpen className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-[#16302b] dark:text-foreground">
                        {selectedFramework.subject}
                        {selectedFramework.grade
                          ? copy.common.curriculumGradeSuffix(
                              selectedFramework.grade,
                            )
                          : ""}
                      </span>
                      <span className="block truncate text-xs text-[#9AAEA9] dark:text-muted-foreground">
                        {copy.common.curriculumCodeLine(
                          selectedFramework.code,
                          selectedFramework.courseTime,
                        )}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCurriculumId("");
                        setCurriculumSearch("");
                      }}
                      aria-label={copy.common.curriculumDeselectAriaLabel}
                      className="flex size-7 shrink-0 items-center justify-center rounded-full text-[#9AAEA9] dark:text-muted-foreground transition-colors hover:bg-white dark:hover:bg-card hover:text-red-500"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#9AAEA9] dark:text-muted-foreground" />
                      <Input
                        value={curriculumSearch}
                        onChange={(e) => setCurriculumSearch(e.target.value)}
                        placeholder={copy.common.curriculumSearchPlaceholder}
                        className="pl-10"
                      />
                    </div>

                    {curriculumSearch.trim() && (
                      <div className="scrollbar-thin max-h-70 overflow-y-auto rounded-xl border border-[#E7EEEC] dark:border-border">
                        {frameworksLoading ? (
                          <div className="flex items-center justify-center py-10">
                            <Loader2 className="size-5 animate-spin text-[#9AAEA9] dark:text-muted-foreground" />
                          </div>
                        ) : filteredFrameworks.length === 0 ? (
                          <div className="py-8 text-center text-sm text-[#9AAEA9] dark:text-muted-foreground">
                            {copy.common.curriculumNoResults}
                          </div>
                        ) : (
                          <div className="divide-y divide-[#E7EEEC] dark:divide-border">
                            {filteredFrameworks.map((fw) => (
                              <button
                                key={fw.id}
                                type="button"
                                onClick={() => setCurriculumId(fw.id)}
                                className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[#F3F7F5] dark:hover:bg-muted"
                              >
                                <span
                                  className="flex size-9 shrink-0 items-center justify-center rounded-full text-white"
                                  style={{ background: "#9AAEA9" }}
                                >
                                  <BookOpen className="size-4" />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-sm font-medium text-[#16302b] dark:text-foreground">
                                    {fw.subject}
                                    {fw.grade
                                      ? copy.common.curriculumGradeSuffix(
                                          fw.grade,
                                        )
                                      : ""}
                                  </span>
                                  <span className="block truncate text-xs text-[#9AAEA9] dark:text-muted-foreground">
                                    {copy.common.curriculumCodeLine(
                                      fw.code,
                                      fw.courseTime,
                                    )}
                                  </span>
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {/* ── Step 3: Schedule & Tuition ── */}
          {step === 3 && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
              {/* Left: form */}
              <div className="space-y-7 lg:col-span-3">
                <ScheduleSlotsEditor
                  schedules={schedules}
                  onChange={setSchedules}
                  copy={copy.create.step3}
                  error={errors.schedule}
                  defaultFormat={classFormat}
                  defaultLocation={(classFormat === "ONLINE" ? onlineLocation : offlineLocation).trim()}
                />

                {/* Course duration */}
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#9AAEA9] dark:text-muted-foreground">
                    {copy.create.step3.courseDurationSectionLabel}
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label>{copy.common.startDateLabel}</Label>
                      <DatePicker
                        value={startDate}
                        onValueChange={(v) => {
                          setStartDate(v);
                          setErrors((p) => ({ ...p, startDate: "" }));
                        }}
                        invalid={!!errors.startDate}
                      />
                      <FieldError msg={errors.startDate} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>{copy.common.endDateLabel}</Label>
                      <DatePicker
                        value={endDate}
                        onValueChange={(v) => {
                          setEndDate(v);
                          setErrors((p) => ({ ...p, endDate: "" }));
                        }}
                        invalid={!!errors.endDate}
                      />
                      <FieldError msg={errors.endDate} />
                    </div>
                  </div>

                  {totalSessions > 0 && (
                    <div
                      className="flex items-center gap-2 rounded-xl border px-4 py-3"
                      style={{
                        background: BRAND_LIGHT,
                        borderColor: "#B2E8DF",
                      }}
                    >
                      <span
                        className="flex size-6 shrink-0 items-center justify-center rounded-md text-xs font-bold text-white"
                        style={{ background: BRAND }}
                      >
                        ∑
                      </span>
                      <span className="text-sm text-[#16302b] dark:text-foreground">
                        {copy.create.step3.totalSessionsPrefix}:{" "}
                        <strong style={{ color: BRAND }}>
                          {totalSessions} {copy.common.sessionsUnit}
                        </strong>
                      </span>
                    </div>
                  )}
                </div>

                {/* Tuition */}
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#9AAEA9] dark:text-muted-foreground">
                    {copy.create.step3.tuitionSectionLabel}
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label>{copy.create.step3.feePerSessionLabel}</Label>
                      <div className="relative">
                        <Input
                          type="text"
                          value={
                            feePerSession > 0
                              ? feePerSession.toLocaleString("vi-VN")
                              : ""
                          }
                          onChange={(e) => {
                            const raw = e.target.value.replace(/\D/g, "");
                            setFeePerSession(raw ? Number(raw) : 0);
                            setErrors((p) => ({ ...p, fee: "" }));
                          }}
                          placeholder={copy.common.feePlaceholder}
                          className="pr-8"
                          invalid={!!errors.fee}
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-[#9AAEA9] dark:text-muted-foreground">
                          {copy.common.feeCurrencySuffix}
                        </span>
                      </div>
                      <FieldError msg={errors.fee} />
                    </div>

                    <div className="space-y-1.5">
                      <Label>{copy.create.step3.paymentMethodLabel}</Label>
                      <div className="flex gap-1.5 pt-0.5">
                        {PAYMENT_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setPaymentMethod(opt.value)}
                            className="flex-1 h-11 rounded-lg text-xs font-medium transition-colors"
                            style={
                              paymentMethod === opt.value
                                ? { background: BRAND, color: "#fff" }
                                : {
                                    background: "#F3F7F5",
                                    color: "#16302b",
                                  }
                            }
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: summary */}
              <div className="lg:col-span-2">
                <div className="space-y-4 lg:sticky lg:top-4">
                  {/* Info summary */}
                  <div
                    className="rounded-2xl border p-5"
                    style={{
                      background: BRAND_LIGHT,
                      borderColor: "#B2E8DF",
                    }}
                  >
                    <p className="mb-1 font-semibold text-[#16302b] dark:text-foreground">
                      {className ||
                        copy.create.step3.summaryClassNamePlaceholder}
                    </p>
                    {(subject || teachingType) && (
                      <p className="mb-4 text-xs text-[#16302b] dark:text-foreground">
                        {[
                          subject,
                          teachingType === "1-1"
                            ? copy.common.teachingType1on1Title
                            : copy.common.teachingTypeGroupTitle,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}

                    {selectedDays.length > 0 && (
                      <div className="mb-3 space-y-1">
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-[#9AAEA9] dark:text-muted-foreground">
                          {copy.create.step3.summaryScheduleLabel}
                        </p>
                        {schedules
                          .filter((s) => s.days.length)
                          .map((s, i) => (
                            <p key={i} className="text-xs text-[#16302b] dark:text-foreground">
                              {s.days
                                .map((d) => copy.common.weekdayNames[d] ?? d)
                                .join(", ")}{" "}
                              · {s.startTime}
                            </p>
                          ))}
                      </div>
                    )}

                    <div className="space-y-1 text-xs text-[#16302b] dark:text-foreground">
                      {totalSessions > 0 && (
                        <p>
                          {copy.create.step3.summarySessionsPrefix}:{" "}
                          <strong style={{ color: BRAND }}>
                            {totalSessions}
                          </strong>
                        </p>
                      )}
                      {startDate && endDate && (
                        <p>
                          {copy.create.step3.summaryDurationPrefix}: {startDate}{" "}
                          → {endDate}
                        </p>
                      )}
                      {paymentMethod && (
                        <p>
                          {copy.create.step3.summaryPaymentPrefix}{" "}
                          {PAYMENT_OPTIONS.find(
                            (o) => o.value === paymentMethod,
                          )?.label.toLowerCase()}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Total cost */}
                  {feePerSession > 0 && totalSessions > 0 && (
                    <div
                      className="rounded-2xl p-5 text-white"
                      style={{ background: BRAND }}
                    >
                      <p className="text-sm text-white/80">
                        {currency(feePerSession)} × {totalSessions}{" "}
                        {copy.common.sessionsUnit}
                      </p>
                      <p className="mt-3 text-xs text-white/60 uppercase tracking-wide">
                        {copy.create.step3.totalCostSubLabel}
                      </p>
                      <p className="mt-1 text-2xl font-bold">
                        {currency(totalTuition)}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </Dialog>
  );
};
