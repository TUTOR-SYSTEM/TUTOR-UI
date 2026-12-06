import type { Language } from "@/types";

export type ReportsDictionary = {
  accessDenied: {
    title: string;
    body: string;
  };
  header: {
    title: string;
    subtitle: string;
  };
  summaryError: string;
  stats: {
    activeClasses: string;
    attendanceRate: string;
    curriculumProgress: string;
    submissionRate: string;
  };
  chart: {
    title: string;
    subtitle: string;
    legend: string;
    tooltipLabel: string;
    empty: string;
  };
  table: {
    title: string;
    searchPlaceholder: string;
    className: string;
    tutor: string;
    students: string;
    attendance: string;
    progress: string;
    assignments: string;
    averageScore: string;
    empty: string;
    loading: string;
    errorFallback: string;
  };
};

const vi: ReportsDictionary = {
  accessDenied: {
    title: "Không có quyền truy cập",
    body: "Chỉ quản trị viên mới có thể xem báo cáo học tập.",
  },
  header: {
    title: "Báo cáo học tập",
    subtitle: "Tổng quan tiến độ, điểm danh và kết quả học tập theo từng lớp.",
  },
  summaryError: "Không tải được dữ liệu tổng quan báo cáo. Vui lòng thử lại.",
  stats: {
    activeClasses: "Lớp đang hoạt động",
    attendanceRate: "Tỉ lệ điểm danh TB",
    curriculumProgress: "Tiến độ giáo trình TB",
    submissionRate: "Tỉ lệ nộp bài",
  },
  chart: {
    title: "Tỉ lệ điểm danh theo tháng",
    subtitle: "6 tháng gần nhất, tính trên toàn bộ lớp đang hoạt động.",
    legend: "Điểm danh",
    tooltipLabel: "Điểm danh",
    empty: "Chưa có dữ liệu điểm danh.",
  },
  table: {
    title: "Theo lớp",
    searchPlaceholder: "Tìm theo tên lớp...",
    className: "Lớp",
    tutor: "Gia sư",
    students: "Sĩ số",
    attendance: "Điểm danh",
    progress: "Tiến độ giáo trình",
    assignments: "Bài tập",
    averageScore: "Điểm TB",
    empty: "Không tìm thấy lớp phù hợp.",
    loading: "Đang tải…",
    errorFallback: "Không thể tải báo cáo theo lớp.",
  },
};

const en: ReportsDictionary = {
  accessDenied: {
    title: "Access denied",
    body: "Only administrators can view learning reports.",
  },
  header: {
    title: "Learning reports",
    subtitle:
      "Overview of progress, attendance and learning outcomes for each class.",
  },
  summaryError: "Failed to load the report summary. Please try again.",
  stats: {
    activeClasses: "Active classes",
    attendanceRate: "Avg. attendance",
    curriculumProgress: "Avg. curriculum progress",
    submissionRate: "Submission rate",
  },
  chart: {
    title: "Attendance rate by month",
    subtitle: "Last 6 months, across all active classes.",
    legend: "Attendance",
    tooltipLabel: "Attendance",
    empty: "No attendance data yet.",
  },
  table: {
    title: "By class",
    searchPlaceholder: "Search by class name...",
    className: "Class",
    tutor: "Tutor",
    students: "Students",
    attendance: "Attendance",
    progress: "Curriculum progress",
    assignments: "Assignments",
    averageScore: "Avg. score",
    empty: "No matching classes.",
    loading: "Loading…",
    errorFallback: "Failed to load the class report.",
  },
};

export const reportsDictionary: Record<Language, ReportsDictionary> = {
  vi,
  en,
};
