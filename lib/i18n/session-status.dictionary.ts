import type { Language } from "@/types";

export type SessionStatusDictionary = {
  session: Record<"SCHEDULED" | "ONGOING" | "COMPLETED" | "CANCELLED" | "POSTPONED", string>;
  exercise: Record<"NOT_SUBMITTED" | "ASSIGNED" | "SUBMITTED" | "GRADED" | "RESUBMIT", string>;
};

export const sessionStatusDictionary: Record<Language, SessionStatusDictionary> = {
  vi: {
    session: {
      SCHEDULED: "Sắp diễn ra",
      ONGOING: "Đang diễn ra",
      COMPLETED: "Đã kết thúc",
      CANCELLED: "Đã hủy",
      POSTPONED: "Tạm hoãn",
    },
    exercise: {
      NOT_SUBMITTED: "Chưa nộp",
      ASSIGNED: "Chưa nộp",
      SUBMITTED: "Đã nộp — chờ chấm",
      GRADED: "Đã chấm điểm",
      RESUBMIT: "Cần nộp lại",
    },
  },
  en: {
    session: {
      SCHEDULED: "Upcoming",
      ONGOING: "In progress",
      COMPLETED: "Completed",
      CANCELLED: "Cancelled",
      POSTPONED: "Postponed",
    },
    exercise: {
      NOT_SUBMITTED: "Not submitted",
      ASSIGNED: "Not submitted",
      SUBMITTED: "Submitted — awaiting grade",
      GRADED: "Graded",
      RESUBMIT: "Resubmission needed",
    },
  },
};
