import type { Language } from "@/types";

export type GradeWorkspaceDictionary = {
  gradeStatus: Record<"ASSIGNED" | "SUBMITTED" | "GRADED" | "RESUBMIT", string>;
  cannedFeedback: string[];
  solutionLoadFailed: string;
  resubmitFailed: string;
  resubmitSent: string;
  scoreRange: string;
  submittedLate: string;
  gradeFailed: string;
  scoreSaved: string;
  allGraded: string;
  submittedOn: string;
  filesCount: (n: number) => string;
  noFiles: string;
  pageNo: string;
  downloadSubmission: string;
  download: string;
  annotation: string;
  annotationOn: string;
  annotationOff: string;
  correct: string;
  annotationHint: string;
  scoreLabel: string;
  commentLabel: string;
  commentPlaceholder: string;
  commentOptional: string;
  noComment: string;
  solutionLabel: string;
  dropSolution: string;
  solutionFormats: string;
  justUploaded: string;
  removeFile: string;
  requestResubmit: string;
  sendRequest: string;
  cancel: string;
  saveAndReturn: string;
  saveAndNext: string;
  gradedBy: string;
  noSolution: string;
  awaitingGrade: string;
  back: string;
};

export const gradeWorkspaceDictionary: Record<Language, GradeWorkspaceDictionary> = {
  vi: {
    gradeStatus: { ASSIGNED: "Chưa nộp", SUBMITTED: "Chờ chấm", GRADED: "Đã chấm", RESUBMIT: "Cần nộp lại" },
    cannedFeedback: ["Trình bày tốt", "Chú ý dấu", "Xem lại câu 3", "Cần nắn chữ"],
    solutionLoadFailed: "Tải lời giải thất bại",
    resubmitFailed: "Yêu cầu nộp lại thất bại",
    resubmitSent: "Đã gửi yêu cầu nộp lại cho học sinh",
    scoreRange: "Điểm phải là số từ 0 đến 10",
    submittedLate: "Nộp trễ",
    gradeFailed: "Chấm điểm thất bại",
    scoreSaved: "Đã lưu điểm",
    allGraded: "Đã chấm hết bài trong buổi học này",
    submittedOn: "Nộp",
    filesCount: (n) => `${n} tệp bài làm`,
    noFiles: "Học sinh chưa nộp tệp nào.",
    pageNo: "Trang",
    downloadSubmission: "Tải bài làm",
    download: "Tải xuống",
    annotation: "Chú thích:",
    annotationOn: "Đang bật",
    annotationOff: "Đang tắt",
    correct: "Đúng",
    annotationHint: "Bấm lên bài để thêm ghi chú. Ghi chú trên bài chưa được lưu, hãy ghi ý chính vào phần Nhận xét.",
    scoreLabel: "Điểm số",
    commentLabel: "Nhận xét",
    commentPlaceholder: "Nhận xét cho học sinh...",
    commentOptional: "Nhận xét cho học sinh (không bắt buộc)",
    noComment: "Không có nhận xét.",
    solutionLabel: "Lời giải / đáp án",
    dropSolution: "Kéo thả hoặc bấm để tải lên đáp án",
    solutionFormats: "PDF, JPG, PNG · tối đa 20MB",
    justUploaded: "vừa tải lên",
    removeFile: "Bỏ tệp",
    requestResubmit: "Yêu cầu nộp lại",
    sendRequest: "Gửi yêu cầu",
    cancel: "Hủy",
    saveAndReturn: "Lưu & trả bài cho học sinh",
    saveAndNext: "Lưu & chấm bài tiếp theo",
    gradedBy: "Gia sư đã chấm",
    noSolution: "Gia sư chưa đính kèm lời giải cho bài này.",
    awaitingGrade: "Bài làm đang chờ gia sư chấm điểm.",
    back: "Quay lại",
  },
  en: {
    gradeStatus: { ASSIGNED: "Not submitted", SUBMITTED: "Awaiting grade", GRADED: "Graded", RESUBMIT: "Resubmission needed" },
    cannedFeedback: ["Well presented", "Mind the punctuation", "Review question 3", "Improve handwriting"],
    solutionLoadFailed: "Failed to load solution",
    resubmitFailed: "Failed to request resubmission",
    resubmitSent: "Resubmission request sent to the student",
    scoreRange: "Score must be a number from 0 to 10",
    submittedLate: "Late",
    gradeFailed: "Failed to grade",
    scoreSaved: "Score saved",
    allGraded: "All submissions in this session have been graded",
    submittedOn: "Submitted",
    filesCount: (n) => `${n} submitted file(s)`,
    noFiles: "The student has not submitted any files.",
    pageNo: "Page",
    downloadSubmission: "Download submission",
    download: "Download",
    annotation: "Annotations:",
    annotationOn: "On",
    annotationOff: "Off",
    correct: "Correct",
    annotationHint: "Click on the work to add a note. Notes on the work are not saved yet, so put the key points in the Comment.",
    scoreLabel: "Score",
    commentLabel: "Comment",
    commentPlaceholder: "Comment for the student...",
    commentOptional: "Comment for the student (optional)",
    noComment: "No comment.",
    solutionLabel: "Solution / answer key",
    dropSolution: "Drag and drop or click to upload the answer key",
    solutionFormats: "PDF, JPG, PNG · up to 20MB",
    justUploaded: "just uploaded",
    removeFile: "Remove file",
    requestResubmit: "Request resubmission",
    sendRequest: "Send request",
    cancel: "Cancel",
    saveAndReturn: "Save & return to student",
    saveAndNext: "Save & grade next",
    gradedBy: "Graded by tutor",
    noSolution: "The tutor has not attached a solution for this exercise.",
    awaitingGrade: "This submission is waiting to be graded by the tutor.",
    back: "Back",
  },
};
