import type { Language } from "@/types";

export type FamilyFeesDictionary = {
  noChildren: string;
  usageGuide: {
    step1Title: string;
    step1Body: string;
    step2Title: string;
    step2Prefix: string;
    step2Paid: string;
    step2Unpaid: string;
    step2Overdue: string;
    step2Suffix: string;
    step3Title: string;
    step3Prefix: string;
    step3Unpaid: string;
    step3Suffix: string;
  };
};

export const familyFeesDictionary: Record<Language, FamilyFeesDictionary> = {
  vi: {
    noChildren: "Chưa có học sinh liên kết với tài khoản này.",
    usageGuide: {
      step1Title: "Xem theo tháng",
      step1Body: "Chọn tháng và năm ở góc trên để xem hóa đơn học phí của kỳ đó.",
      step2Title: "Nhận biết trạng thái",
      step2Prefix: "Thẻ",
      step2Paid: "Đã đóng",
      step2Unpaid: "Chưa đóng",
      step2Overdue: "Quá hạn",
      step2Suffix: "trên mỗi dòng cho biết tình trạng thanh toán.",
      step3Title: "Thanh toán qua QR",
      step3Prefix: "Nhấn biểu tượng mắt trên hóa đơn",
      step3Unpaid: "chưa đóng",
      step3Suffix: "để mở mã QR chuyển khoản.",
    },
  },
  en: {
    noChildren: "No students are linked to this account yet.",
    usageGuide: {
      step1Title: "View by month",
      step1Body: "Choose the month and year at the top to view that period's tuition invoices.",
      step2Title: "Understand the status",
      step2Prefix: "The status tag on each row shows",
      step2Paid: "Paid",
      step2Unpaid: "Unpaid",
      step2Overdue: "Overdue",
      step2Suffix: "payment status.",
      step3Title: "Pay via QR",
      step3Prefix: "Click the eye icon on an invoice that is",
      step3Unpaid: "unpaid",
      step3Suffix: "to open the bank-transfer QR code.",
    },
  },
};
