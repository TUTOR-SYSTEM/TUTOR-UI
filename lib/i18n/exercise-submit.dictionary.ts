import type { Language } from "@/types";

export type ExerciseSubmitDictionary = {
  imageFormat: string;
  loadingSession: string;
  sessionNotFound: string;
  backToClass: string;
  classBreadcrumb: string;
  sessionLabel: string;
  submitTitle: string;
  pageTitle: string;
  viewOnly: string;
  sessionTitleFallback: (n: number | string) => string;
  tutorPrefix: string;
  tutorFallback: string;
  dateLabel: string;
  timeLabel: string;
  locationLabel: string;
  rosterLabel: string;
  studentsCount: (n: number) => string;
  goalsTitle: string;
  contentTitle: string;
  noContent: string;
  materialsTitle: string;
  noMaterials: string;
  homeworkTitle: string;
  dueLabel: (date: string) => string;
  homeworkLater: string;
  noHomework: string;
  resultTitle: string;
  scoreOutOf10: string;
  gradedByTutor: string;
  commentLabel: string;
  noComment: string;
  solutionTitle: string;
  submissionTitleParent: string;
  submissionTitleSelf: string;
  loadingSubmission: string;
  submittedPrefix: string;
  resubmit: string;
  submit: string;
  gradedLocked: string;
  resubmitNewFiles: string;
  uploading: string;
  dropHint: string;
  multiHint: string;
  selectedCount: (n: number) => string;
  addFile: string;
  cancel: string;
  sessionCancelled: string;
  notSubmittedYet: string;
  tutorPanel: string;
  tutorSubject: string;
  infoPanel: string;
  dayLabel: string;
  infoTimeLabel: string;
  infoLocationLabel: string;
  formatLabel: string;
  inPerson: string;
  online: string;
  attendanceParent: string;
  attendanceSelf: string;
  notStarted: string;
  attendanceLater: string;
  present: string;
  absent: string;
  noAttendance: string;
  questionTitle: string;
  questionDesc: string;
  messageTutor: string;
  uploadedToast: (n: number) => string;
  uploadFailed: string;
  needFile: string;
  missingStudent: string;
  missingTutor: string;
  submitSuccess: string;
  submitFailed: string;
};

export const exerciseSubmitDictionary: Record<Language, ExerciseSubmitDictionary> = {
  vi: {
    imageFormat: "Ảnh",
    loadingSession: "Đang tải buổi học…",
    sessionNotFound: "Không tìm thấy buổi học",
    backToClass: "Về lớp học",
    classBreadcrumb: "Lớp học",
    sessionLabel: "Buổi",
    submitTitle: "Nộp bài",
    pageTitle: "Nộp bài tập",
    viewOnly: "Chỉ xem",
    sessionTitleFallback: (n) => `Buổi học ${n}`,
    tutorPrefix: "Gia sư:",
    tutorFallback: "Gia sư",
    dateLabel: "Ngày",
    timeLabel: "Giờ",
    locationLabel: "Địa điểm",
    rosterLabel: "Sĩ số",
    studentsCount: (n) => `${n} học sinh`,
    goalsTitle: "Mục tiêu buổi học",
    contentTitle: "Nội dung buổi học",
    noContent: "Chưa có nội dung được cập nhật cho buổi học này.",
    materialsTitle: "Tài liệu buổi học",
    noMaterials: "Chưa có tài liệu cho buổi học này.",
    homeworkTitle: "Bài tập về nhà",
    dueLabel: (date) => `Hạn nộp ${date}`,
    homeworkLater: "Bài tập sẽ hiển thị sau khi buổi học kết thúc.",
    noHomework: "Chưa có bài tập được giao cho buổi học này.",
    resultTitle: "Kết quả chấm bài",
    scoreOutOf10: "/ 10 điểm",
    gradedByTutor: "Gia sư đã chấm điểm",
    commentLabel: "Nhận xét",
    noComment: "Không có nhận xét.",
    solutionTitle: "Bài giải chi tiết",
    submissionTitleParent: "Bài làm của học sinh",
    submissionTitleSelf: "Bài làm của tôi",
    loadingSubmission: "Đang tải bài nộp…",
    submittedPrefix: "Đã nộp",
    resubmit: "Nộp lại bài",
    submit: "Nộp bài",
    gradedLocked: "Bài đã được chấm điểm — không thể nộp lại.",
    resubmitNewFiles: "Nộp lại — tải tệp mới",
    uploading: "Đang tải lên…",
    dropHint: "Kéo thả tệp vào đây, hoặc bấm để chọn",
    multiHint: "Hỗ trợ chọn nhiều tệp cùng lúc",
    selectedCount: (n) => `Đã chọn ${n} tệp`,
    addFile: "Thêm tệp",
    cancel: "Hủy",
    sessionCancelled: "Buổi học đã hủy — không thể nộp bài.",
    notSubmittedYet: "Học sinh chưa nộp bài cho buổi học này.",
    tutorPanel: "Gia sư phụ trách",
    tutorSubject: "Gia sư môn",
    infoPanel: "Thông tin buổi học",
    dayLabel: "Ngày học",
    infoTimeLabel: "Thời gian",
    infoLocationLabel: "Địa điểm",
    formatLabel: "Hình thức",
    inPerson: "Trực tiếp",
    online: "Trực tuyến",
    attendanceParent: "Điểm danh của học sinh",
    attendanceSelf: "Điểm danh của tôi",
    notStarted: "Chưa diễn ra",
    attendanceLater: "Điểm danh sẽ được cập nhật sau buổi học",
    present: "Có mặt",
    absent: "Vắng mặt",
    noAttendance: "Chưa có dữ liệu điểm danh.",
    questionTitle: "Có câu hỏi về buổi học?",
    questionDesc: "Nhắn trực tiếp cho gia sư",
    messageTutor: "Gửi tin nhắn cho",
    uploadedToast: (n) => `Đã tải lên ${n} tệp`,
    uploadFailed: "Tải tệp thất bại",
    needFile: "Vui lòng tải lên ít nhất một tệp bài làm",
    missingStudent: "Thiếu thông tin học sinh (không đọc được tài khoản đang đăng nhập)",
    missingTutor: "Thiếu thông tin gia sư của buổi học",
    submitSuccess: "Đã nộp bài thành công!",
    submitFailed: "Nộp bài thất bại",
  },
  en: {
    imageFormat: "Image",
    loadingSession: "Loading session…",
    sessionNotFound: "Session not found",
    backToClass: "Back to class",
    classBreadcrumb: "Class",
    sessionLabel: "Session",
    submitTitle: "Submit",
    pageTitle: "Submit exercise",
    viewOnly: "View only",
    sessionTitleFallback: (n) => `Session ${n}`,
    tutorPrefix: "Tutor:",
    tutorFallback: "Tutor",
    dateLabel: "Date",
    timeLabel: "Time",
    locationLabel: "Location",
    rosterLabel: "Class size",
    studentsCount: (n) => `${n} students`,
    goalsTitle: "Session goals",
    contentTitle: "Session content",
    noContent: "No content has been added for this session yet.",
    materialsTitle: "Session materials",
    noMaterials: "No materials for this session yet.",
    homeworkTitle: "Homework",
    dueLabel: (date) => `Due ${date}`,
    homeworkLater: "Homework will appear after the session ends.",
    noHomework: "No homework has been assigned for this session yet.",
    resultTitle: "Grading result",
    scoreOutOf10: "/ 10 points",
    gradedByTutor: "Graded by tutor",
    commentLabel: "Comment",
    noComment: "No comment.",
    solutionTitle: "Detailed solution",
    submissionTitleParent: "Student's submission",
    submissionTitleSelf: "My submission",
    loadingSubmission: "Loading submission…",
    submittedPrefix: "Submitted",
    resubmit: "Resubmit",
    submit: "Submit",
    gradedLocked: "This submission has been graded and cannot be resubmitted.",
    resubmitNewFiles: "Resubmit — upload new files",
    uploading: "Uploading…",
    dropHint: "Drag and drop files here, or click to choose",
    multiHint: "You can select multiple files at once",
    selectedCount: (n) => `${n} file(s) selected`,
    addFile: "Add file",
    cancel: "Cancel",
    sessionCancelled: "This session was cancelled — you cannot submit.",
    notSubmittedYet: "The student has not submitted for this session yet.",
    tutorPanel: "Assigned tutor",
    tutorSubject: "Tutor for",
    infoPanel: "Session details",
    dayLabel: "Date",
    infoTimeLabel: "Time",
    infoLocationLabel: "Location",
    formatLabel: "Format",
    inPerson: "In person",
    online: "Online",
    attendanceParent: "Student's attendance",
    attendanceSelf: "My attendance",
    notStarted: "Not started",
    attendanceLater: "Attendance will be updated after the session.",
    present: "Present",
    absent: "Absent",
    noAttendance: "No attendance data yet.",
    questionTitle: "Questions about this session?",
    questionDesc: "Message your tutor directly",
    messageTutor: "Send a message to",
    uploadedToast: (n) => `Uploaded ${n} file(s)`,
    uploadFailed: "Upload failed",
    needFile: "Please upload at least one file",
    missingStudent: "Missing student information (cannot read the signed-in account)",
    missingTutor: "Missing tutor information for this session",
    submitSuccess: "Submitted successfully!",
    submitFailed: "Submission failed",
  },
};
