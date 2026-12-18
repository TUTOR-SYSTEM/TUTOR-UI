import type { Language } from "@/types";

export type AttendanceChoice = "Có mặt" | "Vắng" | "Trễ";

export type SessionDetailViewDictionary = {
  uploadFailed: string;
  postedForSession: string;
  alreadyInSession: string;
  materialAdded: string;
  homeworkAssigned: string;
  importFailed: string;
  classNoCurriculum: string;
  notInCurriculum: string;
  sessionUpdated: string;
  sessionUpdateFailed: string;
  studentFallback: string;
  loadingSession: string;
  sessionNotFound: string;
  sessionLabel: string;
  breadcrumbClasses: string;
  breadcrumbSchedule: string;
  breadcrumbDetail: string;
  viewOnly: string;
  tutorPrefix: string;
  updateButton: string;
  dateLabel: string;
  timeLabel: string;
  locationLabel: string;
  rosterLabel: string;
  studentsCount: (n: number) => string;
  attendanceTitle: string;
  attendanceChoice: Record<AttendanceChoice, string>;
  attendanceLocked: string;
  attendanceSaved: string;
  attendanceFailed: string;
  privateNoteTitle: string;
  privateNoteHint: string;
  noPrivateNote: string;
  materialsPanel: string;
  importMaterialPlaceholder: string;
  noMaterialsImport: string;
  homeworkAssignedPanel: string;
  assignPlaceholder: string;
  noAssignments: string;
  goalsTitle: string;
  contentTitle: string;
  noContent: string;
  materialsTitle: string;
  noMaterials: string;
  homeworkTitle: string;
  dueLabel: (date: string) => string;
  noHomework: string;
  submitHintPrefix: string;
  messagesLink: string;
  myWorkLabel: string;
  gradedLocked: string;
  resubmit: string;
  submit: string;
  tutorPanel: string;
  tutorSubject: string;
  infoPanel: string;
  dayLabel: string;
  infoTimeLabel: string;
  durationLabel: string;
  minutes: string;
  infoLocationLabel: string;
  formatLabel: string;
  inPerson: string;
  online: string;
  attendanceOf: (name: string) => string;
  attendanceSelf: string;
  notStarted: string;
  attendanceLater: string;
  notMarked: string;
  present: string;
  absent: string;
  noAttendance: string;
  questionTitle: string;
  questionDesc: string;
  messageTutor: string;
};

export const sessionDetailViewDictionary: Record<Language, SessionDetailViewDictionary> = {
  vi: {
    uploadFailed: "Tải tệp thất bại",
    postedForSession: "Đăng cho buổi này",
    alreadyInSession: "Đã có trong buổi học",
    materialAdded: "Đã thêm tài liệu",
    homeworkAssigned: "Đã giao bài tập",
    importFailed: "Nhập từ giáo trình thất bại",
    classNoCurriculum: "Lớp chưa gắn giáo trình.",
    notInCurriculum: "Không tìm thấy trong giáo trình.",
    sessionUpdated: "Đã cập nhật buổi học",
    sessionUpdateFailed: "Cập nhật buổi học thất bại",
    studentFallback: "Học sinh",
    loadingSession: "Đang tải buổi học…",
    sessionNotFound: "Không tìm thấy buổi học",
    sessionLabel: "Buổi",
    breadcrumbClasses: "Quản lý lớp học",
    breadcrumbSchedule: "Lịch học",
    breadcrumbDetail: "Chi tiết buổi học",
    viewOnly: "Chỉ xem",
    tutorPrefix: "Gia sư:",
    updateButton: "Cập nhật",
    dateLabel: "Ngày",
    timeLabel: "Giờ",
    locationLabel: "Địa điểm",
    rosterLabel: "Sĩ số",
    studentsCount: (n) => `${n} học sinh`,
    attendanceTitle: "Điểm danh buổi học",
    attendanceChoice: { "Có mặt": "Có mặt", Vắng: "Vắng", Trễ: "Trễ" },
    attendanceLocked: "Điểm danh mở khi buổi học đang diễn ra hoặc đã kết thúc",
    attendanceSaved: "Đã lưu điểm danh",
    attendanceFailed: "Điểm danh thất bại",
    privateNoteTitle: "Ghi chú riêng về buổi học",
    privateNoteHint: "Chỉ gia sư nhìn thấy mục này",
    noPrivateNote: "Chưa có ghi chú riêng.",
    materialsPanel: "Nội dung bài giảng & tài liệu",
    importMaterialPlaceholder: "Tìm & nhập tài liệu từ giáo trình…",
    noMaterialsImport: "Chưa có tài liệu — tìm và nhập từ giáo trình ở trên.",
    homeworkAssignedPanel: "Bài tập giao trong buổi này",
    assignPlaceholder: "Tìm & giao bài tập từ giáo trình…",
    noAssignments: "Chưa giao bài tập — tìm và nhập từ giáo trình ở trên.",
    goalsTitle: "Mục tiêu buổi học",
    contentTitle: "Nội dung buổi học",
    noContent: "Chưa có nội dung được cập nhật cho buổi học này.",
    materialsTitle: "Tài liệu buổi học",
    noMaterials: "Chưa có tài liệu cho buổi học này.",
    homeworkTitle: "Bài tập về nhà",
    dueLabel: (date) => `Hạn nộp ${date}`,
    noHomework: "Chưa có bài tập được giao cho buổi học này.",
    submitHintPrefix: "Nộp bài trực tiếp cho gia sư hoặc qua mục",
    messagesLink: "Tin nhắn",
    myWorkLabel: "Bài làm của tôi",
    gradedLocked: "Bài đã được chấm — không thể nộp lại.",
    resubmit: "Nộp lại bài",
    submit: "Nộp bài",
    tutorPanel: "Gia sư phụ trách",
    tutorSubject: "Gia sư môn",
    infoPanel: "Thông tin buổi học",
    dayLabel: "Ngày học",
    infoTimeLabel: "Thời gian",
    durationLabel: "Thời lượng",
    minutes: "phút",
    infoLocationLabel: "Địa điểm",
    formatLabel: "Hình thức",
    inPerson: "Trực tiếp",
    online: "Trực tuyến",
    attendanceOf: (name) => `Điểm danh của ${name}`,
    attendanceSelf: "Điểm danh của tôi",
    notStarted: "Chưa diễn ra",
    attendanceLater: "Điểm danh sẽ được cập nhật sau buổi học",
    notMarked: "Chưa điểm danh",
    present: "Có mặt",
    absent: "Vắng mặt",
    noAttendance: "Chưa có dữ liệu điểm danh.",
    questionTitle: "Có câu hỏi về buổi học?",
    questionDesc: "Nhắn trực tiếp cho gia sư",
    messageTutor: "Gửi tin nhắn cho",
  },
  en: {
    uploadFailed: "Upload failed",
    postedForSession: "Posted for this session",
    alreadyInSession: "Already in this session",
    materialAdded: "Material added",
    homeworkAssigned: "Homework assigned",
    importFailed: "Import from curriculum failed",
    classNoCurriculum: "This class has no curriculum linked.",
    notInCurriculum: "Not found in the curriculum.",
    sessionUpdated: "Session updated",
    sessionUpdateFailed: "Failed to update session",
    studentFallback: "Student",
    loadingSession: "Loading session…",
    sessionNotFound: "Session not found",
    sessionLabel: "Session",
    breadcrumbClasses: "Class management",
    breadcrumbSchedule: "Schedule",
    breadcrumbDetail: "Session details",
    viewOnly: "View only",
    tutorPrefix: "Tutor:",
    updateButton: "Update",
    dateLabel: "Date",
    timeLabel: "Time",
    locationLabel: "Location",
    rosterLabel: "Class size",
    studentsCount: (n) => `${n} students`,
    attendanceTitle: "Attendance",
    attendanceChoice: { "Có mặt": "Present", Vắng: "Absent", Trễ: "Late" },
    attendanceLocked: "Attendance opens once the session is in progress or has ended",
    attendanceSaved: "Attendance saved",
    attendanceFailed: "Failed to save attendance",
    privateNoteTitle: "Private session note",
    privateNoteHint: "Only the tutor can see this",
    noPrivateNote: "No private note yet.",
    materialsPanel: "Lesson content & materials",
    importMaterialPlaceholder: "Search & import materials from the curriculum…",
    noMaterialsImport: "No materials yet — search and import from the curriculum above.",
    homeworkAssignedPanel: "Homework assigned in this session",
    assignPlaceholder: "Search & assign homework from the curriculum…",
    noAssignments: "No homework assigned yet — search and import from the curriculum above.",
    goalsTitle: "Session goals",
    contentTitle: "Session content",
    noContent: "No content has been added for this session yet.",
    materialsTitle: "Session materials",
    noMaterials: "No materials for this session yet.",
    homeworkTitle: "Homework",
    dueLabel: (date) => `Due ${date}`,
    noHomework: "No homework has been assigned for this session yet.",
    submitHintPrefix: "Submit directly to your tutor or via",
    messagesLink: "Messages",
    myWorkLabel: "My submission",
    gradedLocked: "This submission has been graded and cannot be resubmitted.",
    resubmit: "Resubmit",
    submit: "Submit",
    tutorPanel: "Assigned tutor",
    tutorSubject: "Tutor for",
    infoPanel: "Session details",
    dayLabel: "Session date",
    infoTimeLabel: "Time",
    durationLabel: "Duration",
    minutes: "min",
    infoLocationLabel: "Location",
    formatLabel: "Format",
    inPerson: "In person",
    online: "Online",
    attendanceOf: (name) => `${name}'s attendance`,
    attendanceSelf: "My attendance",
    notStarted: "Not started",
    attendanceLater: "Attendance will be updated after the session",
    notMarked: "Not marked",
    present: "Present",
    absent: "Absent",
    noAttendance: "No attendance data yet.",
    questionTitle: "Questions about this session?",
    questionDesc: "Message your tutor directly",
    messageTutor: "Send a message to",
  },
};
