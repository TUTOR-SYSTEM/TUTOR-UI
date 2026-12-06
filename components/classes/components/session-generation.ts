import type { ScheduleItem } from "@/types/schedule.types";

/** BE `dayOfWeek` (MONDAY…SUNDAY) → `Date.getDay()` (0 = CN). */
const BACKEND_DAY_TO_JS_WEEKDAY: Record<string, number> = {
  SUNDAY: 0,
  MONDAY: 1,
  TUESDAY: 2,
  WEDNESDAY: 3,
  THURSDAY: 4,
  FRIDAY: 5,
  SATURDAY: 6,
};

export type GeneratedSession = {
  startAt: string;
  endAt: string;
  sessionNumber: number;
  location?: string;
};

/**
 * Sinh buổi học từ lịch cố định của lớp trong khoảng [from, to] (BUG-02: lớp cũ không có buổi
 * sắp tới). Bỏ qua các khung giờ đã có buổi (cùng thời điểm bắt đầu) và đánh số tiếp sau
 * `lastSessionNumber`.
 */
export function buildSessionsFromSchedules({
  schedules,
  from,
  to,
  existingStarts,
  lastSessionNumber,
  classLocation,
}: {
  schedules: ScheduleItem[];
  from: Date;
  to: Date;
  /** `startAt` (ISO) của các buổi đã có, để không tạo trùng. */
  existingStarts: string[];
  lastSessionNumber: number;
  classLocation: string;
}): GeneratedSession[] {
  const taken = new Set(existingStarts.map((s) => new Date(s).getTime()));
  const items: Omit<GeneratedSession, "sessionNumber">[] = [];
  const day = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  for (; day <= to; day.setDate(day.getDate() + 1)) {
    const ymd = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(
      day.getDate(),
    ).padStart(2, "0")}`;
    for (const sc of schedules) {
      if (BACKEND_DAY_TO_JS_WEEKDAY[sc.dayOfWeek] !== day.getDay()) continue;
      const startTime = sc.startTime.slice(0, 5);
      const endTime = sc.endTime.slice(0, 5);
      const startAt = new Date(`${ymd}T${startTime}:00`);
      if (taken.has(startAt.getTime())) continue;
      const location = sc.location?.trim() || classLocation;
      items.push({
        startAt: startAt.toISOString(),
        endAt: new Date(`${ymd}T${endTime}:00`).toISOString(),
        ...(location ? { location } : {}),
      });
    }
  }
  items.sort((a, b) => a.startAt.localeCompare(b.startAt));
  return items.map((item, index) => ({
    ...item,
    sessionNumber: lastSessionNumber + index + 1,
  }));
}
