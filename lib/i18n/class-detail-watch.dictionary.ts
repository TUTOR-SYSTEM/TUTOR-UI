import type { Language } from "@/types";

export type ClassDetailWatchDictionary = {
  loadFallback: string;
  backToList: string;
  classCodePrefix: string;
  tutorInCharge: string;
  scheduleSection: string;
  feePerSessionLabel: string;
  rosterLabel: string;
  formatField: string;
  recentSessions: string;
  noRecentSession: string;
  sessionNo: (n: number | string) => string;
  formatLabel: Record<string, string>;
  classStatus: Record<string, string>;
  sessionStatus: Record<string, string>;
  tuitionStatus: Record<string, string>;
  dowAbbr: Record<string, string>;
  weekdays: string[];
  monthShort: (m: number) => string;
  monthYear: (m: number, y: number) => string;
  timeAgo: {
    justNow: string;
    minutes: (n: number) => string;
    hours: (n: number) => string;
    days: (n: number) => string;
    weeks: (n: number) => string;
    months: (n: number) => string;
  };
  chapterProgram: string;
  noCurriculum: string;
  viewCurriculum: string;
  lessonCount: (n: number) => string;
  announcements: string;
  noAnnouncements: string;
  classInfo: string;
  subject: string;
  openingDate: string;
  sessionsPerWeek: string;
  sessionsPerWeekCount: (n: number) => string;
  durationLabel: string;
  durationMinutesCount: (m: number) => string;
  rosterField: string;
  studentsCount: (n: number) => string;
  locationLabel: string;
  enterClass: string;
  tuitionThisMonth: string;
  noTuitionInfo: string;
  noInvoice: string;
  sessionsTimesMoney: (n: number, money: string) => string;
  paidOn: (date: string) => string;
  dueOn: (date: string) => string;
  tuitionHint: string;
  tuitionLink: string;
  classmates: string;
  emptyRoster: string;
  you: string;
  noSchedule: string;
  kiemTra: string;
  noChapter: string;
};

export const classDetailWatchDictionary: Record<Language, ClassDetailWatchDictionary> = {
  vi: {
    loadFallback: "Không thể tải thông tin lớp học",
    backToList: "Quay lại danh sách lớp",
    classCodePrefix: "Mã lớp:",
    tutorInCharge: "Gia sư phụ trách",
    scheduleSection: "Lịch học",
    feePerSessionLabel: "Học phí / buổi",
    rosterLabel: "Sĩ số lớp",
    formatField: "Hình thức",
    recentSessions: "Buổi học gần đây",
    noRecentSession: "Chưa có buổi học nào",
    sessionNo: (n) => `Buổi ${n}`,
    formatLabel: { ONLINE: "Trực tuyến", OFFLINE: "Trực tiếp" },
    classStatus: { OPEN: "Đang mở", UPCOMING: "Sắp mở", CLOSED: "Đã đóng" },
    sessionStatus: {
      SCHEDULED: "Sắp diễn ra",
      ONGOING: "Đang diễn ra",
      POSTPONED: "Tạm hoãn",
      COMPLETED: "Đã kết thúc",
      CANCELLED: "Đã hủy",
    },
    tuitionStatus: { PAID: "Đã đóng", UNPAID: "Chưa đóng", OVERDUE: "Quá hạn" },
    dowAbbr: { MONDAY: "T2", TUESDAY: "T3", WEDNESDAY: "T4", THURSDAY: "T5", FRIDAY: "T6", SATURDAY: "T7", SUNDAY: "CN" },
    weekdays: ["CHỦ NHẬT", "THỨ 2", "THỨ 3", "THỨ 4", "THỨ 5", "THỨ 6", "THỨ 7"],
    monthShort: (m) => `Th${m}`,
    monthYear: (m, y) => `Tháng ${m}/${y}`,
    timeAgo: {
      justNow: "vừa xong",
      minutes: (n) => `${n} phút trước`,
      hours: (n) => `${n} giờ trước`,
      days: (n) => `${n} ngày trước`,
      weeks: (n) => `${n} tuần trước`,
      months: (n) => `${n} tháng trước`,
    },
    chapterProgram: "Chương trình học",
    noCurriculum: "Lớp chưa gắn chương trình học",
    viewCurriculum: "Xem chi tiết chương trình học",
    lessonCount: (n) => `${n} bài học`,
    announcements: "Thông báo từ gia sư",
    noAnnouncements: "Chưa có thông báo",
    classInfo: "Thông tin lớp học",
    subject: "Môn học",
    openingDate: "Khai giảng",
    sessionsPerWeek: "Số buổi/tuần",
    sessionsPerWeekCount: (n) => `${n} buổi`,
    durationLabel: "Thời lượng",
    durationMinutesCount: (m) => `${m} phút/buổi`,
    rosterField: "Sĩ số",
    studentsCount: (n) => `${n} học sinh`,
    locationLabel: "Địa điểm",
    enterClass: "Vào lớp học",
    tuitionThisMonth: "Học phí tháng này",
    noTuitionInfo: "Không tìm thấy thông tin học phí.",
    noInvoice: "Chưa có hóa đơn học phí cho lớp này.",
    sessionsTimesMoney: (n, money) => `${n} buổi × ${money}`,
    paidOn: (date) => ` · Đã thanh toán ngày ${date}`,
    dueOn: (date) => ` · Hạn đóng ${date}`,
    tuitionHint: "Chi tiết thanh toán do gia sư cập nhật. Xem đầy đủ tại mục",
    tuitionLink: "Học phí",
    classmates: "Bạn cùng lớp",
    emptyRoster: "Lớp chưa có học sinh",
    you: "Bạn",
    noSchedule: "Chưa có lịch",
    kiemTra: "Kiểm tra",
    noChapter: "Chưa phân chương",
  },
  en: {
    loadFallback: "Failed to load class details",
    backToList: "Back to class list",
    classCodePrefix: "Class code:",
    tutorInCharge: "Assigned tutor",
    scheduleSection: "Schedule",
    feePerSessionLabel: "Fee / session",
    rosterLabel: "Class size",
    formatField: "Format",
    recentSessions: "Recent sessions",
    noRecentSession: "No sessions yet",
    sessionNo: (n) => `Session ${n}`,
    formatLabel: { ONLINE: "Online", OFFLINE: "In person" },
    classStatus: { OPEN: "Open", UPCOMING: "Upcoming", CLOSED: "Closed" },
    sessionStatus: {
      SCHEDULED: "Upcoming",
      ONGOING: "In progress",
      POSTPONED: "Postponed",
      COMPLETED: "Completed",
      CANCELLED: "Cancelled",
    },
    tuitionStatus: { PAID: "Paid", UNPAID: "Unpaid", OVERDUE: "Overdue" },
    dowAbbr: { MONDAY: "Mon", TUESDAY: "Tue", WEDNESDAY: "Wed", THURSDAY: "Thu", FRIDAY: "Fri", SATURDAY: "Sat", SUNDAY: "Sun" },
    weekdays: ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"],
    monthShort: (m) => `M${m}`,
    monthYear: (m, y) => `Month ${m}/${y}`,
    timeAgo: {
      justNow: "just now",
      minutes: (n) => `${n} min ago`,
      hours: (n) => `${n} h ago`,
      days: (n) => `${n} d ago`,
      weeks: (n) => `${n} wk ago`,
      months: (n) => `${n} mo ago`,
    },
    chapterProgram: "Curriculum",
    noCurriculum: "This class has no curriculum linked",
    viewCurriculum: "View curriculum details",
    lessonCount: (n) => `${n} lessons`,
    announcements: "Announcements from tutor",
    noAnnouncements: "No announcements",
    classInfo: "Class information",
    subject: "Subject",
    openingDate: "Start date",
    sessionsPerWeek: "Sessions / week",
    sessionsPerWeekCount: (n) => `${n} session(s)`,
    durationLabel: "Duration",
    durationMinutesCount: (m) => `${m} min/session`,
    rosterField: "Class size",
    studentsCount: (n) => `${n} students`,
    locationLabel: "Location",
    enterClass: "Enter class",
    tuitionThisMonth: "Fees this month",
    noTuitionInfo: "No fee information found.",
    noInvoice: "No fee invoice for this class yet.",
    sessionsTimesMoney: (n, money) => `${n} session(s) × ${money}`,
    paidOn: (date) => ` · Paid on ${date}`,
    dueOn: (date) => ` · Due ${date}`,
    tuitionHint: "Payment details are updated by your tutor. See full details in",
    tuitionLink: "Fees",
    classmates: "Classmates",
    emptyRoster: "No students in this class yet",
    you: "You",
    noSchedule: "No schedule yet",
    kiemTra: "Test",
    noChapter: "Unassigned chapter",
  },
};
