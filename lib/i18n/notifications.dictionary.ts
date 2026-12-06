import type { Language, NotificationType } from "@/types";

export type NotificationsDictionary = {
  typeLabels: Record<NotificationType, string>;
  allTab: string;
  searchPlaceholder: string;
  columns: {
    index: string;
    type: string;
    content: string;
    detail: string;
  };
  viewDetail: string;
  empty: string;
  loadError: string;
  detailPanel: {
    close: string;
    defaultAction: string;
    markRead: string;
  };
  detailPage: {
    back: string;
    backToList: string;
    notFound: string;
    markRead: string;
  };
  toast: {
    markReadSuccess: string;
    markReadError: string;
  };
  usageGuide: {
    title: string;
    steps: { n: number; title: string; body: string }[];
    warning: string;
  };
};

export const notificationsDictionary: Record<Language, NotificationsDictionary> = {
  vi: {
    typeLabels: {
      SYSTEM: "Hệ thống",
      TUITION: "Học phí",
      STUDENT: "Học sinh",
      TUTOR: "Gia sư",
    },
    allTab: "Tất cả",
    searchPlaceholder: "Tìm theo tiêu đề...",
    columns: {
      index: "Thứ tự",
      type: "Loại",
      content: "Nội dung",
      detail: "Chi tiết",
    },
    viewDetail: "Xem →",
    empty: "Không có thông báo nào.",
    loadError: "Không thể tải thông báo.",
    detailPanel: {
      close: "Đóng",
      defaultAction: "Xem chi tiết",
      markRead: "Đánh dấu đã đọc",
    },
    detailPage: {
      back: "Quay lại",
      backToList: "Quay lại danh sách",
      notFound: "Không tìm thấy thông báo.",
      markRead: "Đánh dấu đã đọc",
    },
    toast: {
      markReadSuccess: "Đã đánh dấu đã đọc",
      markReadError: "Không thể đánh dấu đã đọc",
    },
    usageGuide: {
      title: "Hướng dẫn sử dụng",
      steps: [
        {
          n: 1,
          title: "Lọc theo nhóm",
          body: "Chọn các thẻ Hệ thống, Học phí, Học sinh, Gia sư ở thanh lọc để thu hẹp danh sách.",
        },
        {
          n: 2,
          title: "Xem chi tiết",
          body: "Nhấn một dòng hoặc nút Xem → để mở toàn bộ nội dung ở khung bên phải.",
        },
        {
          n: 3,
          title: "Chấm cam = chưa đọc",
          body: "Dòng có chấm cam là thông báo chưa đọc; mở chi tiết rồi nhấn Đánh dấu đã đọc để cập nhật.",
        },
        {
          n: 4,
          title: "Phân trang",
          body: "Dữ liệu được tải từ server theo trang. Dùng thanh phân trang để điều hướng.",
        },
      ],
      warning:
        "Lưu ý: Thông báo tự động lưu trong 30 ngày rồi được dọn khỏi danh sách. Hãy xử lý sớm các mục Học phí và Học sinh còn chưa đọc để không bỏ lỡ.",
    },
  },
  en: {
    typeLabels: {
      SYSTEM: "System",
      TUITION: "Tuition",
      STUDENT: "Student",
      TUTOR: "Tutor",
    },
    allTab: "All",
    searchPlaceholder: "Search by title...",
    columns: {
      index: "No.",
      type: "Type",
      content: "Content",
      detail: "Detail",
    },
    viewDetail: "View →",
    empty: "No notifications yet.",
    loadError: "Unable to load notifications.",
    detailPanel: {
      close: "Close",
      defaultAction: "View detail",
      markRead: "Mark as read",
    },
    detailPage: {
      back: "Back",
      backToList: "Back to list",
      notFound: "Notification not found.",
      markRead: "Mark as read",
    },
    toast: {
      markReadSuccess: "Marked as read",
      markReadError: "Unable to mark as read",
    },
    usageGuide: {
      title: "How to use",
      steps: [
        {
          n: 1,
          title: "Filter by group",
          body: "Select the System, Tuition, Student, Tutor tabs to narrow the list.",
        },
        {
          n: 2,
          title: "View detail",
          body: "Click a row or the View → button to open the full content in the right panel.",
        },
        {
          n: 3,
          title: "Orange dot = unread",
          body: "A row with an orange dot is unread; open the detail then press Mark as read to update it.",
        },
        {
          n: 4,
          title: "Pagination",
          body: "Data is loaded from the server page by page. Use the pagination bar to navigate.",
        },
      ],
      warning:
        "Note: Notifications are kept for 30 days before being removed. Handle unread Tuition and Student items early so you do not miss them.",
    },
  },
};
