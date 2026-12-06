import type { Language } from "@/types";

export type ParentPortalDictionary = {
  assignmentTitle: (sessionNumber: string | number) => string;
  classLabel: string;
  scoreUnit: string;
  pendingGrade: string;
  notSubmittedShort: string;
  status: { GRADED: string; SUBMITTED: string; NOT_SUBMITTED: string };
  loading: string;
  noChildren: string;
  studentCodeLabel: string;
  avgSubjectLabel: string;
  statSubmitted: string;
  statGraded: string;
  statNotSubmitted: string;
  itemUnit: string;
  totalSuffix: (total: number) => string;
  reminderTitle: string;
  reminderPrefix: string;
  reminderCount: (count: number) => string;
  reminderMiddle: string;
  reminderAdvice: string;
  recentTitle: string;
  emptyAssignments: string;
};

export const parentPortalDictionary: Record<Language, ParentPortalDictionary> = {
  vi: {
    assignmentTitle: (n) => `Bài tập buổi ${n}`,
    classLabel: "Lớp:",
    scoreUnit: "điểm",
    pendingGrade: "chờ chấm",
    notSubmittedShort: "chưa nộp",
    status: {
      GRADED: "Đã có điểm",
      SUBMITTED: "Đã nộp · chờ chấm",
      NOT_SUBMITTED: "Chưa nộp",
    },
    loading: "Đang tải…",
    noChildren: "Tài khoản này chưa được liên kết với học sinh nào.",
    studentCodeLabel: "Mã HS:",
    avgSubjectLabel: "Điểm TB môn",
    statSubmitted: "Đã nộp",
    statGraded: "Đã có điểm",
    statNotSubmitted: "Chưa nộp",
    itemUnit: "bài",
    totalSuffix: (total) => `/ ${total} bài`,
    reminderTitle: "Nhắc nhở:",
    reminderPrefix: "Con còn",
    reminderCount: (count) => `${count} bài`,
    reminderMiddle: "chưa nộp —",
    reminderAdvice: "Bạn có thể nhắc con hoàn thành đúng hạn.",
    recentTitle: "Bài tập gần đây",
    emptyAssignments: "Chưa có bài tập nào.",
  },
  en: {
    assignmentTitle: (n) => `Assignment for session ${n}`,
    classLabel: "Class:",
    scoreUnit: "score",
    pendingGrade: "pending",
    notSubmittedShort: "not submitted",
    status: {
      GRADED: "Graded",
      SUBMITTED: "Submitted · awaiting grading",
      NOT_SUBMITTED: "Not submitted",
    },
    loading: "Loading…",
    noChildren: "This account is not linked to any student yet.",
    studentCodeLabel: "Student code:",
    avgSubjectLabel: "Subject average",
    statSubmitted: "Submitted",
    statGraded: "Graded",
    statNotSubmitted: "Not submitted",
    itemUnit: "assignments",
    totalSuffix: (total) => `/ ${total} assignments`,
    reminderTitle: "Reminder:",
    reminderPrefix: "Your child still has",
    reminderCount: (count) => `${count} assignment(s)`,
    reminderMiddle: "not submitted —",
    reminderAdvice: "You can remind your child to finish on time.",
    recentTitle: "Recent assignments",
    emptyAssignments: "No assignments yet.",
  },
};
