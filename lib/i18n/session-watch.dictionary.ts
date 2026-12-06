import type { Language } from "@/types";

export type SessionWatchDictionary = {
  uploadedFiles: (n: number) => string;
  uploadFailed: string;
  needFile: string;
  missingInfo: string;
  submitSuccess: string;
  submitFailed: string;
  loadFallback: string;
  sessionNotFound: string;
  backToClass: string;
  backToList: string;
  sessionLabel: string;
  sessionWord: string;
  sessionTitleFallback: (n: number | string) => string;
  classLabel: string;
  dateLabel: string;
  timeSessionLabel: string;
  locationLabel: string;
  lessonTag: string;
  noLesson: string;
  lessonMaterials: string;
  noMaterials: string;
  theory: string;
  exerciseLabel: string;
  exerciseLater: string;
  resultTitle: string;
  scoreOutOf10: string;
  gradedByTutor: string;
  commentLabel: string;
  noComment: string;
  submissionTitleParent: string;
  submissionTitleSelf: string;
  loadingSubmission: string;
  submittedPrefix: string;
  resubmit: string;
  submit: string;
  gradedLocked: string;
  resubmitNewFiles: string;
  uploading: string;
  pickFiles: string;
  multiHint: string;
  removeFileAria: string;
  cancel: string;
  sessionCancelled: string;
  notSubmittedYet: string;
  noStudentMatch: string;
  noStudentSelected: string;
  manageSession: string;
  loadingSession: string;
};

export const sessionWatchDictionary: Record<Language, SessionWatchDictionary> = {
  vi: {
    uploadedFiles: (n) => `Đã tải lên ${n} tệp`,
    uploadFailed: "Tải tệp thất bại",
    needFile: "Vui lòng tải lên ít nhất một tệp bài làm",
    missingInfo: "Thiếu thông tin học sinh hoặc gia sư",
    submitSuccess: "Đã nộp bài thành công",
    submitFailed: "Nộp bài thất bại",
    loadFallback: "Không thể tải thông tin buổi học",
    sessionNotFound: "Không tìm thấy buổi học",
    backToClass: "Quay lại lớp học",
    backToList: "Về danh sách",
    sessionLabel: "Buổi",
    sessionWord: "Buổi học",
    sessionTitleFallback: (n) => `Buổi học ${n}`,
    classLabel: "Lớp học",
    dateLabel: "Ngày học",
    timeSessionLabel: "Giờ học",
    locationLabel: "Địa điểm",
    lessonTag: "Bài giảng",
    noLesson: "Chưa gắn bài giảng",
    lessonMaterials: "Tài liệu bài giảng",
    noMaterials: "Chưa có tài liệu cho buổi học này.",
    theory: "Lý thuyết",
    exerciseLabel: "Đề bài / bài tập",
    exerciseLater: "Bài tập sẽ hiển thị sau khi buổi học kết thúc.",
    resultTitle: "Kết quả chấm bài",
    scoreOutOf10: "/ 10 điểm",
    gradedByTutor: "Gia sư đã chấm điểm",
    commentLabel: "Nhận xét",
    noComment: "Không có nhận xét.",
    submissionTitleParent: "Bài làm của học sinh",
    submissionTitleSelf: "Bài làm của tôi",
    loadingSubmission: "Đang tải bài nộp…",
    submittedPrefix: "Đã nộp",
    resubmit: "Nộp lại bài",
    submit: "Nộp bài",
    gradedLocked: "Bài đã được chấm điểm — không thể nộp lại.",
    resubmitNewFiles: "Nộp lại — tải tệp mới",
    uploading: "Đang tải lên…",
    pickFiles: "Chọn tệp bài làm để tải lên",
    multiHint: "Có thể chọn nhiều tệp (ảnh, PDF, tài liệu…)",
    removeFileAria: "Bỏ tệp",
    cancel: "Hủy",
    sessionCancelled: "Buổi học đã hủy — không thể nộp bài.",
    notSubmittedYet: "Học sinh chưa nộp bài cho buổi học này.",
    noStudentMatch: "Không tìm thấy học sinh tương ứng trong lớp này.",
    noStudentSelected: "Chưa chọn học sinh để xem bài làm.",
    manageSession: "Quản lý buổi học",
    loadingSession: "Đang tải buổi học…",
  },
  en: {
    uploadedFiles: (n) => `Uploaded ${n} file(s)`,
    uploadFailed: "Failed to upload file",
    needFile: "Please upload at least one submission file",
    missingInfo: "Missing student or tutor information",
    submitSuccess: "Submitted successfully",
    submitFailed: "Submission failed",
    loadFallback: "Failed to load session details",
    sessionNotFound: "Session not found",
    backToClass: "Back to class",
    backToList: "Back to list",
    sessionLabel: "Session",
    sessionWord: "Session",
    sessionTitleFallback: (n) => `Session ${n}`,
    classLabel: "Class",
    dateLabel: "Date",
    timeSessionLabel: "Session time",
    locationLabel: "Location",
    lessonTag: "Lesson",
    noLesson: "No lesson linked",
    lessonMaterials: "Lesson materials",
    noMaterials: "No materials for this session yet.",
    theory: "Lesson",
    exerciseLabel: "Assignment / exercise",
    exerciseLater: "Exercises will appear after the session ends.",
    resultTitle: "Grading result",
    scoreOutOf10: "/ 10 points",
    gradedByTutor: "Graded by tutor",
    commentLabel: "Comment",
    noComment: "No comment.",
    submissionTitleParent: "Student's submission",
    submissionTitleSelf: "My submission",
    loadingSubmission: "Loading submission…",
    submittedPrefix: "Submitted",
    resubmit: "Resubmit",
    submit: "Submit",
    gradedLocked: "This submission has been graded and cannot be resubmitted.",
    resubmitNewFiles: "Resubmit — upload new files",
    uploading: "Uploading…",
    pickFiles: "Choose submission files to upload",
    multiHint: "You can select multiple files (images, PDF, documents…)",
    removeFileAria: "Remove file",
    cancel: "Cancel",
    sessionCancelled: "This session was cancelled — you cannot submit.",
    notSubmittedYet: "The student has not submitted for this session yet.",
    noStudentMatch: "No matching student found in this class.",
    noStudentSelected: "Select a student to view their submission.",
    manageSession: "Manage session",
    loadingSession: "Loading session…",
  },
};
