import type { Language } from "@/types";

export type SessionGradingDictionary = {
  loadFallback: string;
  backToClass: string;
  manageClasses: string;
  sessionLabel: string;
  submissionsCrumb: string;
  titleFallback: (n: number | string) => string;
  submittedOf: (done: number, total: number) => string;
  gradedOf: (done: number, total: number) => string;
  emptyRoster: string;
  colStudent: string;
  colStudentId: string;
  colStatus: string;
  colSubmittedAt: string;
  colScore: string;
  colActions: string;
  viewSubmission: string;
  submittedLate: string;
  editGrade: string;
  grade: string;
  notSubmitted: string;
  pageTitleSubmissions: string;
  notFound: string;
  back: string;
  noPermission: string;
  gradeDetailTitle: string;
  gradeTitle: (name: string) => string;
  prevStudent: string;
  nextStudent: string;
  pageTitleGrade: string;
};

export const sessionGradingDictionary: Record<Language, SessionGradingDictionary> = {
  vi: {
    loadFallback: "Không thể tải thông tin buổi học",
    backToClass: "Quay lại lớp học",
    manageClasses: "Quản lý lớp học",
    sessionLabel: "Buổi",
    submissionsCrumb: "Bài nộp",
    titleFallback: (n) => `Buổi ${n}`,
    submittedOf: (done, total) => `${done}/${total} đã nộp`,
    gradedOf: (done, total) => `${done}/${total} đã chấm`,
    emptyRoster: "Lớp chưa có học sinh",
    colStudent: "Học sinh",
    colStudentId: "Mã HS",
    colStatus: "Trạng thái",
    colSubmittedAt: "Ngày nộp",
    colScore: "Điểm",
    colActions: "Thao tác",
    viewSubmission: "Xem bài",
    submittedLate: "Nộp trễ",
    editGrade: "Sửa điểm",
    grade: "Chấm điểm",
    notSubmitted: "Chưa nộp",
    pageTitleSubmissions: "Bài nộp của học sinh",
    notFound: "Không tìm thấy bài nộp cần chấm",
    back: "Quay lại",
    noPermission: "Bạn không có quyền xem bài chấm này",
    gradeDetailTitle: "Chi tiết bài chấm",
    gradeTitle: (name) => `Chấm bài · ${name}`,
    prevStudent: "Học sinh trước",
    nextStudent: "Học sinh sau",
    pageTitleGrade: "Chấm bài",
  },
  en: {
    loadFallback: "Failed to load session details",
    backToClass: "Back to class",
    manageClasses: "Class management",
    sessionLabel: "Session",
    submissionsCrumb: "Submissions",
    titleFallback: (n) => `Session ${n}`,
    submittedOf: (done, total) => `${done}/${total} submitted`,
    gradedOf: (done, total) => `${done}/${total} graded`,
    emptyRoster: "No students in this class yet",
    colStudent: "Student",
    colStudentId: "Student ID",
    colStatus: "Status",
    colSubmittedAt: "Submitted at",
    colScore: "Score",
    colActions: "Actions",
    viewSubmission: "View",
    submittedLate: "Late",
    editGrade: "Edit grade",
    grade: "Grade",
    notSubmitted: "Not submitted",
    pageTitleSubmissions: "Student submissions",
    notFound: "Submission to grade not found",
    back: "Back",
    noPermission: "You don't have permission to view this grading",
    gradeDetailTitle: "Grading details",
    gradeTitle: (name) => `Grade · ${name}`,
    prevStudent: "Previous student",
    nextStudent: "Next student",
    pageTitleGrade: "Grade submission",
  },
};
