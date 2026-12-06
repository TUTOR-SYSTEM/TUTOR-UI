import type { Language } from "@/types";

export type AiAnalysisTaskId = "overview" | "fees" | "exercises" | "schedule";

export type AiChatDictionary = {
  widget: {
    title: string;
    backTitle: string;
    rerunTitle: string;
    closeTitle: string;
    openTitle: string;
    continueInChat: string;
    tasks: Record<AiAnalysisTaskId, { label: string; description: string }>;
  };
  page: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyBody: string;
    inputPlaceholder: string;
    sendAria: string;
    stopAria: string;
    welcome: string;
    errorFallback: string;
    replyFallback: string;
  };
};

const vi: AiChatDictionary = {
  widget: {
    title: "Phân tích AI",
    backTitle: "Chọn tác vụ khác",
    rerunTitle: "Phân tích lại",
    closeTitle: "Đóng",
    openTitle: "Phân tích AI",
    continueInChat: "Hỏi tiếp trong Trợ lý AI",
    tasks: {
      overview: {
        label: "Tổng quan hôm nay",
        description: "Buổi học, bài tập và việc cần chú ý hôm nay",
      },
      fees: {
        label: "Phân tích học phí",
        description: "Tình hình thu học phí tháng này",
      },
      exercises: {
        label: "Tiến độ bài tập",
        description: "Bài đã giao, chờ chấm và học sinh chưa nộp",
      },
      schedule: {
        label: "Lịch dạy tuần này",
        description: "Buổi học sắp tới và xung đột lịch (nếu có)",
      },
    },
  },
  page: {
    title: "AI Trợ lý",
    subtitle: "Hỏi bất cứ điều gì về việc học",
    emptyTitle: "Chào bạn! Tôi có thể giúp gì?",
    emptyBody:
      "Hãy hỏi tôi về lịch học, bài tập, hoặc bất cứ điều gì liên quan đến việc học của bạn.",
    inputPlaceholder: "Nhập tin nhắn...",
    sendAria: "Gửi tin nhắn",
    stopAria: "Đang chờ trả lời",
    welcome:
      "Xin chào! Tôi là trợ lý AI. Bạn có thể hỏi tôi về lớp học, lịch học, học phí, bài tập, điểm số hay chương trình học của mình.",
    errorFallback: "Xin lỗi, đã xảy ra lỗi. Vui lòng thử lại sau.",
    replyFallback: "Xin lỗi, tôi chưa có câu trả lời.",
  },
};

const en: AiChatDictionary = {
  widget: {
    title: "AI analysis",
    backTitle: "Choose another task",
    rerunTitle: "Run again",
    closeTitle: "Close",
    openTitle: "AI analysis",
    continueInChat: "Continue in AI Assistant",
    tasks: {
      overview: {
        label: "Today's overview",
        description: "Today's sessions, assignments and things to note",
      },
      fees: {
        label: "Tuition analysis",
        description: "This month's tuition collection status",
      },
      exercises: {
        label: "Assignment progress",
        description: "Assigned, awaiting grading and missing submissions",
      },
      schedule: {
        label: "This week's schedule",
        description: "Upcoming sessions and scheduling conflicts (if any)",
      },
    },
  },
  page: {
    title: "AI Assistant",
    subtitle: "Ask anything about your studies",
    emptyTitle: "Hi! How can I help?",
    emptyBody:
      "Ask me about your schedule, assignments, or anything related to your studies.",
    inputPlaceholder: "Type a message...",
    sendAria: "Send message",
    stopAria: "Waiting for a reply",
    welcome:
      "Hi! I'm your AI assistant. Ask me about your classes, schedule, tuition, assignments, scores or curriculum.",
    errorFallback: "Sorry, something went wrong. Please try again later.",
    replyFallback: "Sorry, I don't have an answer yet.",
  },
};

export const aiChatDictionary: Record<Language, AiChatDictionary> = {
  vi,
  en,
};
