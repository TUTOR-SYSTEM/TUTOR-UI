import type { Language } from "@/types";

export type SessionDetailPageDictionary = {
  status: Record<"SCHEDULED" | "ONGOING" | "COMPLETED" | "CANCELLED" | "POSTPONED", string>;
  pickDateTime: string;
  endAfterStart: string;
  contentSaved: string;
  updateFailed: string;
  uploadedFiles: (n: number) => string;
  uploadFailed: string;
  fileDeleted: string;
  deleteFileFailed: string;
  noCurriculumLesson: string;
  noMatchingImport: string;
  importedFromCurriculum: string;
  importFailed: string;
  materialExists: string;
  addedTheory: string;
  addedExercise: string;
  attendanceSaved: string;
  attendanceFailed: string;
  sessionEnded: string;
  endSessionFailed: string;
  backToClass: string;
  colName: string;
  colCode: string;
  presentLabel: string;
  notMarked: string;
  noteLabel: string;
  colConfirm: string;
  notePlaceholder: string;
  confirmAttendanceAria: (name: string) => string;
  unconfirmAttendanceAria: (name: string) => string;
  classLabel: string;
  dateLabel: string;
  timeLabel: string;
  locationLabel: string;
  statusLabel: string;
  manageClasses: string;
  sessionLabel: string;
  sessionTitleFallback: (n: number | string) => string;
  lessonContent: string;
  chapterLabel: string;
  chooseChapter: string;
  noCurriculum: string;
  lessonLabel: string;
  chooseLesson: string;
  noLessons: string;
  startTime: string;
  endTime: string;
  summaryLabel: string;
  descPlaceholder: string;
  locationLinkLabel: string;
  locationLinkInvalid: string;
  locationPlaceholder: string;
  notePlaceholderInternal: string;
  saveHint: string;
  saveContent: string;
  materialsTitle: string;
  importFromCurriculum: string;
  searchMaterialPlaceholder: string;
  noMatchingMaterial: string;
  theoryBadge: string;
  exerciseBadge: string;
  importAll: string;
  hintBefore: string;
  hintName: string;
  hintOr: string;
  hintCode: string;
  hintFiles: string;
  hintMid: string;
  hintTail: string;
  theoryFilesTitle: string;
  noTheoryFiles: string;
  addFileInput: string;
  exerciseDefaultTitle: string;
  dueLabel: string;
  noExerciseFiles: string;
  viewSubmissions: string;
  endToViewSubmissions: string;
  attendanceSectionTitle: string;
  presentSuffix: string;
  emptyRoster: string;
  endConfirmTitle: string;
  endConfirmDesc: string;
  endSession: string;
  loadFallback: string;
  pageTitle: string;
};

export const sessionDetailPageDictionary: Record<Language, SessionDetailPageDictionary> = {
  vi: {
    status: { SCHEDULED: "Sắp diễn ra", ONGOING: "Đang diễn ra", COMPLETED: "Kết thúc", CANCELLED: "Đã hủy", POSTPONED: "Tạm hoãn" },
    pickDateTime: "Vui lòng chọn ngày và giờ buổi học",
    endAfterStart: "Giờ kết thúc phải sau giờ bắt đầu",
    contentSaved: "Đã cập nhật nội dung buổi học",
    updateFailed: "Cập nhật buổi học thất bại",
    uploadedFiles: (n) => `Đã tải lên ${n} tệp`,
    uploadFailed: "Tải tệp lên thất bại",
    fileDeleted: "Đã xóa tệp",
    deleteFileFailed: "Xóa tệp thất bại",
    noCurriculumLesson: "Buổi học chưa gắn bài giảng từ chương trình",
    noMatchingImport: "Không có tài liệu phù hợp để nhập",
    importedFromCurriculum: "Đã nhập tài liệu từ chương trình bài giảng",
    importFailed: "Nhập tài liệu thất bại",
    materialExists: "Tài liệu đã có trong buổi học",
    addedTheory: "Đã thêm bài giảng",
    addedExercise: "Đã thêm bài tập",
    attendanceSaved: "Đã lưu điểm danh",
    attendanceFailed: "Điểm danh thất bại",
    sessionEnded: "Đã kết thúc buổi học",
    endSessionFailed: "Kết thúc buổi học thất bại",
    backToClass: "Quay lại lớp học",
    colName: "Tên học sinh",
    colCode: "Mã HS",
    presentLabel: "Có mặt",
    notMarked: "Chưa điểm danh",
    noteLabel: "Ghi chú",
    colConfirm: "Xác nhận",
    notePlaceholder: "Ghi chú...",
    confirmAttendanceAria: (name) => `Xác nhận điểm danh ${name}`,
    unconfirmAttendanceAria: (name) => `Bỏ xác nhận điểm danh ${name}`,
    classLabel: "Lớp học",
    dateLabel: "Ngày học",
    timeLabel: "Thời gian",
    locationLabel: "Địa điểm",
    statusLabel: "Trạng thái",
    manageClasses: "Quản lý lớp học",
    sessionLabel: "Buổi",
    sessionTitleFallback: (n) => `Buổi ${n}`,
    lessonContent: "Nội dung bài học",
    chapterLabel: "Chương/Phần",
    chooseChapter: "Chọn chương...",
    noCurriculum: "Lớp chưa gắn chương trình học",
    lessonLabel: "Bài giảng (từ chương trình)",
    chooseLesson: "Chọn bài giảng...",
    noLessons: "Chưa có bài giảng",
    startTime: "Giờ bắt đầu",
    endTime: "Giờ kết thúc",
    summaryLabel: "Mô tả tóm tắt",
    descPlaceholder: "Nội dung buổi học...",
    locationLinkLabel: "Địa điểm / Link học",
    locationLinkInvalid: "Lớp học online cần link bắt đầu bằng http:// hoặc https://",
    locationPlaceholder: "Link Zoom/Meet hoặc địa chỉ lớp học...",
    notePlaceholderInternal: "Ghi chú nội bộ...",
    saveHint: "Lưu để cập nhật ngày giờ, bài giảng, mô tả và ghi chú của buổi học.",
    saveContent: "Lưu nội dung",
    materialsTitle: "Học liệu & Bài tập",
    importFromCurriculum: "Nhập tự động từ chương trình bài giảng",
    searchMaterialPlaceholder: "Nhập tên hoặc mã bài giảng / bài tập để tìm...",
    noMatchingMaterial: "Không tìm thấy tài liệu phù hợp",
    theoryBadge: "Bài giảng",
    exerciseBadge: "Bài tập",
    importAll: "Nhập cả bài",
    hintBefore: "Gõ",
    hintName: "tên",
    hintOr: "hoặc",
    hintCode: "mã",
    hintFiles: "tài liệu",
    hintMid: "để tìm và chọn từng tệp, hoặc nhấn",
    hintTail: "để lấy toàn bộ tài liệu của bài giảng đang chọn.",
    theoryFilesTitle: "Tài liệu bài giảng",
    noTheoryFiles: "Chưa có tài liệu bài giảng",
    addFileInput: "Thêm ô nhập tệp",
    exerciseDefaultTitle: "Bài tập buổi học",
    dueLabel: "Hạn nộp:",
    noExerciseFiles: "Chưa có tài liệu bài tập",
    viewSubmissions: "Xem chi tiết bài nộp",
    endToViewSubmissions: "Kết thúc buổi học để xem bài nộp",
    attendanceSectionTitle: "Điểm danh",
    presentSuffix: "có mặt",
    emptyRoster: "Lớp chưa có học sinh",
    endConfirmTitle: "Xác nhận kết thúc buổi học",
    endConfirmDesc: "Sau khi kết thúc, buổi học sẽ chuyển sang trạng thái Kết thúc và không thể chỉnh sửa nội dung, học liệu hay điểm danh nữa. Bạn có chắc chắn muốn tiếp tục?",
    endSession: "Kết thúc buổi học",
    pageTitle: "Chi tiết buổi học",
    loadFallback: "Không thể tải thông tin buổi học",
  },
  en: {
    status: { SCHEDULED: "Upcoming", ONGOING: "In progress", COMPLETED: "Completed", CANCELLED: "Cancelled", POSTPONED: "Postponed" },
    pickDateTime: "Please select the session date and time",
    endAfterStart: "End time must be after start time",
    contentSaved: "Session content updated",
    updateFailed: "Failed to update session",
    uploadedFiles: (n) => `Uploaded ${n} file(s)`,
    uploadFailed: "Failed to upload file",
    fileDeleted: "File deleted",
    deleteFileFailed: "Failed to delete file",
    noCurriculumLesson: "This session is not linked to a curriculum lesson",
    noMatchingImport: "No matching materials to import",
    importedFromCurriculum: "Materials imported from the curriculum",
    importFailed: "Failed to import materials",
    materialExists: "This material is already in the session",
    addedTheory: "Lesson added",
    addedExercise: "Exercise added",
    attendanceSaved: "Attendance saved",
    attendanceFailed: "Failed to save attendance",
    sessionEnded: "Session ended",
    endSessionFailed: "Failed to end session",
    backToClass: "Back to class",
    colName: "Student name",
    colCode: "Student ID",
    presentLabel: "Present",
    notMarked: "Not marked",
    noteLabel: "Note",
    colConfirm: "Confirm",
    notePlaceholder: "Note...",
    confirmAttendanceAria: (name) => `Confirm attendance for ${name}`,
    unconfirmAttendanceAria: (name) => `Undo attendance confirmation for ${name}`,
    classLabel: "Class",
    dateLabel: "Date",
    timeLabel: "Time",
    locationLabel: "Location",
    statusLabel: "Status",
    manageClasses: "Class management",
    sessionLabel: "Session",
    sessionTitleFallback: (n) => `Session ${n}`,
    lessonContent: "Lesson content",
    chapterLabel: "Chapter/Section",
    chooseChapter: "Select a chapter...",
    noCurriculum: "This class has no curriculum linked",
    lessonLabel: "Lesson (from curriculum)",
    chooseLesson: "Select a lesson...",
    noLessons: "No lessons yet",
    startTime: "Start time",
    endTime: "End time",
    summaryLabel: "Summary",
    descPlaceholder: "Session content...",
    locationLinkLabel: "Location / meeting link",
    locationLinkInvalid: "Online class needs a link starting with http:// or https://",
    locationPlaceholder: "Zoom/Meet link or class address...",
    notePlaceholderInternal: "Internal note...",
    saveHint: "Save to update the date, time, lesson, description and note of this session.",
    saveContent: "Save content",
    materialsTitle: "Materials & Homework",
    importFromCurriculum: "Import automatically from the curriculum",
    searchMaterialPlaceholder: "Type a lesson or exercise name or code to search...",
    noMatchingMaterial: "No matching materials found",
    theoryBadge: "Lesson",
    exerciseBadge: "Exercise",
    importAll: "Import all",
    hintBefore: "Type a",
    hintName: "name",
    hintOr: "or",
    hintCode: "code",
    hintFiles: "of a file to find and pick it,",
    hintMid: "or press",
    hintTail: "to get all materials of the selected lesson.",
    theoryFilesTitle: "Lesson materials",
    noTheoryFiles: "No lesson materials yet",
    addFileInput: "Add file input",
    exerciseDefaultTitle: "Session homework",
    dueLabel: "Due:",
    noExerciseFiles: "No homework materials yet",
    viewSubmissions: "View submissions",
    endToViewSubmissions: "End the session to view submissions",
    attendanceSectionTitle: "Attendance",
    presentSuffix: "present",
    emptyRoster: "No students in this class yet",
    endConfirmTitle: "Confirm ending the session",
    endConfirmDesc: "After ending, the session will move to Completed and its content, materials and attendance can no longer be edited. Are you sure you want to continue?",
    endSession: "End session",
    pageTitle: "Session details",
    loadFallback: "Failed to load session details",
  },
};
