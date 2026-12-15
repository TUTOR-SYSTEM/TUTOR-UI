import { Plus } from "lucide-react";
import { Select } from "@/components/ui/select.ui";
import { TimePicker } from "@/components/ui/time-picker.ui";
import { DeleteIcon } from "@/components/ui/delete-icon.ui";
import type { ApiSchedule, ScheduleFormat, ScheduleSlot } from "@/types/schedule.types";
import type { useClassFormCopy } from "@/hooks/useClassFormCopy.hook";
import { FieldError } from "./field-error";

export const SCHEDULE_DAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const DURATIONS = ["30 phút", "45 phút", "60 phút", "90 phút", "120 phút"];
const DURATION_OPTIONS = DURATIONS.map((d) => ({ label: d, value: d }));

/** UI weekday short codes → backend `dayOfWeek` enum. */
export const BRAND = "#0E9F8E";

/** UI weekday short codes → backend `dayOfWeek` enum. */
const DAY_TO_BACKEND: Record<string, string> = {
  T2: "MONDAY",
  T3: "TUESDAY",
  T4: "WEDNESDAY",
  T5: "THURSDAY",
  T6: "FRIDAY",
  T7: "SATURDAY",
  CN: "SUNDAY",
};
const DAY_FROM_BACKEND: Record<string, string> = Object.fromEntries(
  Object.entries(DAY_TO_BACKEND).map(([ui, be]) => [be, ui]),
);

export type ScheduleBackendItem = {
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  format: ScheduleFormat;
  location?: string;
};

const parseDurationMinutes = (duration: string) => parseInt(duration, 10) || 0;

const addMinutes = (time: string, minutes: number) => {
  const [h, m] = time.split(":").map(Number);
  const total = ((h * 60 + m + minutes) % (24 * 60) + 24 * 60) % (24 * 60);
  const hh = String(Math.floor(total / 60)).padStart(2, "0");
  const mm = String(total % 60).padStart(2, "0");
  return `${hh}:${mm}`;
};

let slotUidSeq = 0;
/** Khóa mới cho một slot lịch, để thêm/xóa slot không làm lệch state của slot khác. */
export const newSlotUid = () => `slot-${++slotUidSeq}`;

/** "HH:mm:ss" from the API → "HH:mm". */
const hhmm = (time: string) => time.slice(0, 5);

/** Expands UI slots into one backend schedule per selected weekday. */
export function toBackendSchedules(slots: ScheduleSlot[]): ScheduleBackendItem[] {
  return slots.flatMap((slot) =>
    slot.days.map((day) => ({
      dayOfWeek: DAY_TO_BACKEND[day] ?? day,
      startTime: slot.startTime,
      endTime: addMinutes(slot.startTime, parseDurationMinutes(slot.duration)),
      format: slot.format,
      location: slot.location || undefined,
    })),
  );
}

/** Groups backend schedules (one per weekday) back into UI slots with the same time/format/location. */
export function slotsFromSchedules(items: ApiSchedule[]): ScheduleSlot[] {
  const slots = new Map<string, ScheduleSlot>();
  for (const item of items) {
    const start = hhmm(item.startTime);
    const end = hhmm(item.endTime);
    const [sh, sm] = start.split(":").map(Number);
    const [eh, em] = end.split(":").map(Number);
    let minutes = eh * 60 + em - (sh * 60 + sm);
    if (minutes <= 0) minutes += 24 * 60;
    const duration = `${minutes} phút`;
    const location = item.location ?? "";
    const groupKey = [start, duration, item.format, location].join("|");
    const day = DAY_FROM_BACKEND[item.dayOfWeek];
    const slot = slots.get(groupKey);
    if (slot) {
      if (day && !slot.days.includes(day)) slot.days.push(day);
    } else {
      slots.set(groupKey, {
        uid: newSlotUid(),
        days: day ? [day] : [],
        startTime: start,
        duration,
        format: item.format,
        location,
      });
    }
  }
  return [...slots.values()];
}

/** Identity of one weekly schedule row, used to diff existing rows against the edited slots. */
export function scheduleKey(item: {
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  format: string;
  location?: string | null;
}) {
  return [item.dayOfWeek, hhmm(item.startTime), hhmm(item.endTime), item.format, item.location ?? ""].join("|");
}

type Step3Copy = ReturnType<typeof useClassFormCopy>["create"]["step3"];

type ScheduleSlotsEditorProps = {
  schedules: ScheduleSlot[];
  onChange: (next: ScheduleSlot[]) => void;
  copy: Step3Copy;
  error?: string;
  /** Format and location a newly added slot starts with. */
  defaultFormat: ScheduleFormat;
  defaultLocation: string;
};

/** Weekly schedule slots (days + start time + duration) shared by the create and edit class dialogs. */
export function ScheduleSlotsEditor({
  schedules,
  onChange,
  copy,
  error,
  defaultFormat,
  defaultLocation,
}: ScheduleSlotsEditorProps) {
  const selectedDaysCount = schedules.flatMap((s) => s.days).length;

  const durationOptionsFor = (duration: string) =>
    DURATION_OPTIONS.some((o) => o.value === duration)
      ? DURATION_OPTIONS
      : [{ label: duration, value: duration }, ...DURATION_OPTIONS];

  const addSlot = () =>
    onChange([
      ...schedules,
      {
        uid: newSlotUid(),
        days: [],
        startTime: "08:00",
        duration: "90 phút",
        format: defaultFormat,
        location: defaultLocation,
      },
    ]);
  const removeSlot = (i: number) => onChange(schedules.filter((_, idx) => idx !== i));
  const updateSlot = (i: number, f: Exclude<keyof ScheduleSlot, "days">, v: string) =>
    onChange(schedules.map((s, idx) => (idx === i ? { ...s, [f]: v } : s)));
  const toggleDay = (i: number, day: string) =>
    onChange(
      schedules.map((s, idx) =>
        idx === i
          ? { ...s, days: s.days.includes(day) ? s.days.filter((d) => d !== day) : [...s.days, day] }
          : s,
      ),
    );

  return (
    <>
          {/* Schedule slots */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#9AAEA9] dark:text-muted-foreground">
                  {copy.scheduleSectionLabel}
                </p>
                <p className="text-xs text-[#9AAEA9] dark:text-muted-foreground">
                  {copy.scheduleCountSuffix(
                    selectedDaysCount,
                  )}
                </p>
              </div>
            </div>
            <FieldError msg={error} />

            <div className="space-y-3">
              {schedules.map((slot, idx) => (
                <div
                  key={slot.uid ?? `slot-index-${idx}`}
                  className="rounded-xl border border-[#E7EEEC] dark:border-border bg-[#F3F7F5]/50 dark:bg-muted/50 p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-medium text-[#9AAEA9] dark:text-muted-foreground">
                      {copy.scheduleSlotLabel(idx + 1)}
                    </span>
                    {schedules.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSlot(idx)}
                        aria-label={copy.removeSlotLabel(idx + 1)}
                        className="flex size-6 items-center justify-center rounded text-[#9AAEA9] dark:text-muted-foreground hover:bg-red-50 hover:text-red-500 transition-colors"
                      >
                        <DeleteIcon />
                      </button>
                    )}
                  </div>

                  {/* Day buttons */}
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {SCHEDULE_DAYS.map((day) => (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(idx, day)}
                        aria-pressed={slot.days.includes(day)}
                        className="flex h-8 w-9 items-center justify-center rounded-lg text-xs font-medium transition-colors"
                        style={
                          slot.days.includes(day)
                            ? { background: BRAND, color: "#fff" }
                            : {
                                background: "#E7EEEC",
                                color: "#16302b",
                              }
                        }
                      >
                        {day}
                      </button>
                    ))}
                  </div>

                  {/* Time + Duration */}
                  <div className="flex gap-3">
                    <div className="flex-1 space-y-1">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#9AAEA9] dark:text-muted-foreground">
                        {copy.startTimeLabel}
                      </p>
                      <TimePicker
                        value={slot.startTime}
                        onValueChange={(v) =>
                          updateSlot(idx, "startTime", v)
                        }
                        className="h-10!"
                      />
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#9AAEA9] dark:text-muted-foreground">
                        {copy.durationLabel}
                      </p>
                      <Select
                        value={slot.duration}
                        onValueChange={(v) =>
                          updateSlot(idx, "duration", v)
                        }
                        options={durationOptionsFor(slot.duration)}
                        className="[&>button]:h-10"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addSlot}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-[#E7EEEC] dark:border-border bg-white dark:bg-card py-3 text-sm font-medium text-[#9AAEA9] dark:text-muted-foreground hover:border-[#0E9F8E]/50 hover:text-[#0E9F8E] hover:dark:text-[#2DD4BF] hover:bg-[#E4F6EF] dark:hover:bg-primary-light transition-colors"
            >
              <Plus className="size-4" />
              {copy.addSlotButton}
            </button>
          </div>

    </>
  );
}
