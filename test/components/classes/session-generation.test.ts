import { describe, expect, it } from "vitest";
import { buildSessionsFromSchedules } from "@/components/classes/components/session-generation";

/** BUG-02/BUG-03 (báo cáo lớp học v2): buổi sinh theo lịch T5 & CN 19:30–21:30. */
const schedules = [
  { id: "a", classId: "c", dayOfWeek: "THURSDAY", startTime: "19:30", endTime: "21:30", format: "ONLINE", location: null, class: null },
  { id: "b", classId: "c", dayOfWeek: "SUNDAY", startTime: "19:30", endTime: "21:30", format: "ONLINE", location: null, class: null },
] as unknown as Parameters<typeof buildSessionsFromSchedules>[0]["schedules"];

describe("buildSessionsFromSchedules", () => {
  it("creates one session per matching weekday at the schedule time", () => {
    const items = buildSessionsFromSchedules({
      schedules,
      from: new Date(2026, 11, 6), // Sun 6 Dec 2026
      to: new Date(2026, 11, 14), // Mon 14 Dec 2026
      existingStarts: [],
      lastSessionNumber: 0,
      classLocation: "https://meet.example.com/x",
    });
    // Sun 6, Thu 10, Sun 13 → three sessions, numbered in time order.
    expect(items.map((i) => i.sessionNumber)).toEqual([1, 2, 3]);
    expect(new Date(items[0].startAt).getHours()).toBe(19);
    expect(new Date(items[0].startAt).getMinutes()).toBe(30);
    expect(new Date(items[0].endAt).getHours()).toBe(21);
    expect(items[0].location).toBe("https://meet.example.com/x");
  });

  it("skips a start time that already has a session and continues numbering", () => {
    const existing = new Date(2026, 11, 10, 19, 30).toISOString();
    const items = buildSessionsFromSchedules({
      schedules,
      from: new Date(2026, 11, 6),
      to: new Date(2026, 11, 14),
      existingStarts: [existing],
      lastSessionNumber: 5,
      classLocation: "",
    });
    // Thu 10 is taken → Sun 6 and Sun 13 remain, numbered after 5.
    expect(items).toHaveLength(2);
    expect(items.map((i) => i.sessionNumber)).toEqual([6, 7]);
  });
});
