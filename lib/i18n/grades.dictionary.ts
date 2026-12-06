import type { Language } from "@/types";

export type GradesDictionary = {
  rank: {
    none: string;
    excellent: string;
    good: string;
    average: string;
    weak: string;
  };
  status: {
    all: string;
    ASSIGNED: string;
    SUBMITTED: string;
    GRADED: string;
    RESUBMIT: string;
  };
  practiceStatus: {
    GRADED: string;
    SUBMITTED: string;
    NOT_SUBMITTED: string;
  };
  gradeTable: {
    statStudents: string;
    statClassAvg: string;
    statPassRate: string;
    loadStudentsError: string;
    noStudents: string;
    noGradedExercises: string;
    goToClassToGrade: string;
    colStt: string;
    colStudent: string;
    colSession: (sessionNumber: number) => string;
    colAverage: string;
    colRank: string;
    pendingGrade: string;
    footerHint: string;
  };
  gradeCard: {
    expandHint: string;
    emptyCurriculum: string;
    goToClassesToCreate: string;
    viewClass: string;
  };
  exercises: {
    title: string;
    loadError: string;
    empty: string;
    colStudent: string;
    colClass: string;
    colSession: string;
    colStatus: string;
    colScore: string;
    colUpdated: string;
    colActions: string;
    sessionLabel: (sessionNumber: number) => string;
    view: string;
    grade: string;
  };
  page: {
    title: string;
    gradeCountSuffix: (count: number) => string;
    subtitle: string;
    settingsLink: string;
    allClassesDivider: string;
    gradeLevelsLabel: string;
    scoreboardDivider: string;
    statClasses: string;
    statGrades: string;
    statStudents: string;
    statSubmitted: string;
    unitClass: string;
    unitGrade: string;
    unitStudent: string;
    unitAssignment: string;
    noClasses: string;
    createClass: string;
    viewCurriculum: string;
    rankLegend: string;
    rankRange: {
      excellent: string;
      good: string;
      average: string;
      weak: string;
    };
  };
  usageGuide: {
    steps: { title: string; segments: { text: string; emphasis?: boolean }[] }[];
  };
  student: {
    pageTitle: string;
    pageSubtitle: string;
    statTotal: string;
    statPending: string;
    statSubmitted: string;
    statAvg: string;
    loadError: string;
    empty: string;
    colAssignment: string;
    colSession: string;
    colStatus: string;
    colScore: string;
    colAction: string;
    viewAssignment: string;
    sessionTitle: (sessionNumber: number | string) => string;
    descriptionFallback: (className: string, sessionNumber: number) => string;
    dueLabel: (date: string, sessionNumber: number) => string;
    scoreUnit: string;
  };
};

const vi: GradesDictionary = {
  rank: {
    none: "—",
    excellent: "Giỏi",
    good: "Khá",
    average: "TB",
    weak: "Yếu",
  },
  status: {
    all: "Tất cả",
    ASSIGNED: "Chưa nộp",
    SUBMITTED: "Chờ chấm",
    GRADED: "Đã chấm",
    RESUBMIT: "Cần nộp lại",
  },
  practiceStatus: {
    GRADED: "Đã có điểm",
    SUBMITTED: "Đã nộp · chờ chấm",
    NOT_SUBMITTED: "Chưa nộp",
  },
  gradeTable: {
    statStudents: "Tổng học sinh",
    statClassAvg: "Điểm TB lớp",
    statPassRate: "Tỉ lệ đạt",
    loadStudentsError: "Không thể tải danh sách học sinh",
    noStudents: "Lớp chưa có học sinh nào.",
    noGradedExercises: "Chưa có bài tập nào được chấm điểm trong lớp này.",
    goToClassToGrade: "Vào lớp học để chấm bài",
    colStt: "STT",
    colStudent: "Học sinh",
    colSession: (n) => `Buổi ${n}`,
    colAverage: "Điểm TB",
    colRank: "Xếp loại",
    pendingGrade: "Chờ chấm",
    footerHint: "Chấm điểm bài tập trong trang chi tiết từng buổi học.",
  },
  gradeCard: {
    expandHint: "Nhấn để xem chương trình",
    emptyCurriculum: "Chưa có chương trình nào.",
    goToClassesToCreate: "Vào lớp học để tạo",
    viewClass: "Xem lớp",
  },
  exercises: {
    title: "Bài tập tất cả lớp",
    loadError: "Không thể tải danh sách bài tập",
    empty: "Không có bài tập nào phù hợp.",
    colStudent: "Học sinh",
    colClass: "Lớp",
    colSession: "Buổi",
    colStatus: "Trạng thái",
    colScore: "Điểm",
    colUpdated: "Cập nhật",
    colActions: "",
    sessionLabel: (n) => `Buổi ${n}`,
    view: "Xem",
    grade: "Chấm điểm",
  },
  page: {
    title: "Bài tập về nhà",
    gradeCountSuffix: (count) => `${count} khối`,
    subtitle: "Chọn khối lớp để xem chương trình và nhập điểm học sinh.",
    settingsLink: "Cài đặt khối lớp",
    allClassesDivider: "Bài tập cần chấm — tất cả lớp",
    gradeLevelsLabel: "Khối lớp đang dạy — xem chương trình theo khối",
    scoreboardDivider: "Bảng điểm theo lớp",
    statClasses: "Tổng lớp học",
    statGrades: "Khối lớp",
    statStudents: "Tổng học sinh",
    statSubmitted: "Bài tập đã nộp",
    unitClass: "lớp",
    unitGrade: "khối",
    unitStudent: "học sinh",
    unitAssignment: "bài",
    noClasses: "Chưa có lớp học nào.",
    createClass: "Tạo lớp học",
    viewCurriculum: "Xem chương trình",
    rankLegend: "Xếp loại:",
    rankRange: {
      excellent: "≥ 8.0",
      good: "6.5–7.9",
      average: "5.0–6.4",
      weak: "< 5.0",
    },
  },
  usageGuide: {
    steps: [
      {
        title: "Bài tập cần chấm",
        segments: [
          { text: "Lọc theo " },
          { text: "Chờ chấm", emphasis: true },
          { text: ", " },
          { text: "Đã chấm", emphasis: true },
          { text: " hoặc " },
          { text: "Cần nộp lại", emphasis: true },
          { text: ", rồi nhấn " },
          { text: "Chấm điểm", emphasis: true },
          { text: " để vào bài nộp." },
        ],
      },
      {
        title: "Khối lớp & chương trình",
        segments: [
          {
            text: "Nhấn một thẻ khối lớp để mở/thu gọn danh sách chương trình học của khối đó.",
          },
        ],
      },
      {
        title: "Bảng điểm theo lớp",
        segments: [
          {
            text: "Chọn tab lớp học để xem bảng điểm từng buổi; chấm điểm thực hiện ở trang chi tiết buổi học, không sửa trực tiếp trên bảng.",
          },
        ],
      },
      {
        title: "Xếp loại",
        segments: [
          { text: "Giỏi", emphasis: true },
          { text: " ≥ 8.0, " },
          { text: "Khá", emphasis: true },
          { text: " 6.5–7.9, " },
          { text: "TB", emphasis: true },
          { text: " 5.0–6.4, " },
          { text: "Yếu", emphasis: true },
          { text: " dưới 5.0." },
        ],
      },
    ],
  },
  student: {
    pageTitle: "Bài tập được giao",
    pageSubtitle:
      "Xem đề bài sau mỗi buổi học, nộp bài đúng hạn và nhận điểm cùng nhận xét của gia sư.",
    statTotal: "Tổng bài",
    statPending: "Chưa nộp",
    statSubmitted: "Chờ chấm",
    statAvg: "Điểm TB",
    loadError: "Không thể tải danh sách bài tập",
    empty: "Chưa có bài tập nào được giao.",
    colAssignment: "Bài tập",
    colSession: "Buổi học",
    colStatus: "Trạng thái",
    colScore: "Điểm",
    colAction: "Thao tác",
    viewAssignment: "Xem bài tập đã giao",
    sessionTitle: (n) => `Buổi ${n}`,
    descriptionFallback: (className, n) => `${className} · Bài tập buổi ${n}`,
    dueLabel: (date, n) => `${date} · Buổi ${n}`,
    scoreUnit: "/10",
  },
};

const en: GradesDictionary = {
  rank: {
    none: "—",
    excellent: "Excellent",
    good: "Good",
    average: "Average",
    weak: "Weak",
  },
  status: {
    all: "All",
    ASSIGNED: "Not submitted",
    SUBMITTED: "Awaiting grading",
    GRADED: "Graded",
    RESUBMIT: "Needs resubmission",
  },
  practiceStatus: {
    GRADED: "Graded",
    SUBMITTED: "Submitted · awaiting grading",
    NOT_SUBMITTED: "Not submitted",
  },
  gradeTable: {
    statStudents: "Total students",
    statClassAvg: "Class average",
    statPassRate: "Pass rate",
    loadStudentsError: "Failed to load students",
    noStudents: "This class has no students yet.",
    noGradedExercises: "No graded assignments in this class yet.",
    goToClassToGrade: "Open the class to grade",
    colStt: "No.",
    colStudent: "Student",
    colSession: (n) => `Session ${n}`,
    colAverage: "Average",
    colRank: "Rank",
    pendingGrade: "Awaiting grade",
    footerHint: "Grade assignments on each session's detail page.",
  },
  gradeCard: {
    expandHint: "Click to view curriculum",
    emptyCurriculum: "No curriculum yet.",
    goToClassesToCreate: "Open classes to create",
    viewClass: "View class",
  },
  exercises: {
    title: "Assignments across all classes",
    loadError: "Failed to load assignments",
    empty: "No matching assignments.",
    colStudent: "Student",
    colClass: "Class",
    colSession: "Session",
    colStatus: "Status",
    colScore: "Score",
    colUpdated: "Updated",
    colActions: "",
    sessionLabel: (n) => `Session ${n}`,
    view: "View",
    grade: "Grade",
  },
  page: {
    title: "Homework",
    gradeCountSuffix: (count) => `${count} grades`,
    subtitle: "Pick a grade level to view its curriculum and enter student scores.",
    settingsLink: "Grade settings",
    allClassesDivider: "Assignments to grade — all classes",
    gradeLevelsLabel: "Grades you teach — curriculum by grade",
    scoreboardDivider: "Scoreboard by class",
    statClasses: "Total classes",
    statGrades: "Grade levels",
    statStudents: "Total students",
    statSubmitted: "Submitted assignments",
    unitClass: "classes",
    unitGrade: "grades",
    unitStudent: "students",
    unitAssignment: "assignments",
    noClasses: "No classes yet.",
    createClass: "Create a class",
    viewCurriculum: "View curriculum",
    rankLegend: "Ranking:",
    rankRange: {
      excellent: "≥ 8.0",
      good: "6.5–7.9",
      average: "5.0–6.4",
      weak: "< 5.0",
    },
  },
  usageGuide: {
    steps: [
      {
        title: "Assignments to grade",
        segments: [
          { text: "Filter by " },
          { text: "Awaiting grading", emphasis: true },
          { text: ", " },
          { text: "Graded", emphasis: true },
          { text: " or " },
          { text: "Needs resubmission", emphasis: true },
          { text: ", then click " },
          { text: "Grade", emphasis: true },
          { text: " to open the submission." },
        ],
      },
      {
        title: "Grade levels & curriculum",
        segments: [
          {
            text: "Click a grade card to expand or collapse the curriculum list for that grade.",
          },
        ],
      },
      {
        title: "Scoreboard by class",
        segments: [
          {
            text: "Pick a class tab to see the per-session scoreboard; grading happens on the session detail page, not directly in the table.",
          },
        ],
      },
      {
        title: "Ranking",
        segments: [
          { text: "Excellent", emphasis: true },
          { text: " ≥ 8.0, " },
          { text: "Good", emphasis: true },
          { text: " 6.5–7.9, " },
          { text: "Average", emphasis: true },
          { text: " 5.0–6.4, " },
          { text: "Weak", emphasis: true },
          { text: " below 5.0." },
        ],
      },
    ],
  },
  student: {
    pageTitle: "Assigned homework",
    pageSubtitle:
      "Review each session's assignment, submit on time and get your tutor's score and feedback.",
    statTotal: "Total",
    statPending: "Not submitted",
    statSubmitted: "Awaiting grading",
    statAvg: "Average",
    loadError: "Failed to load assignments",
    empty: "No assignments yet.",
    colAssignment: "Assignment",
    colSession: "Session",
    colStatus: "Status",
    colScore: "Score",
    colAction: "Actions",
    viewAssignment: "View assigned homework",
    sessionTitle: (n) => `Session ${n}`,
    descriptionFallback: (className, n) => `${className} · Assignment for session ${n}`,
    dueLabel: (date, n) => `${date} · Session ${n}`,
    scoreUnit: "/10",
  },
};

export const gradesDictionary: Record<Language, GradesDictionary> = {
  vi,
  en,
};
