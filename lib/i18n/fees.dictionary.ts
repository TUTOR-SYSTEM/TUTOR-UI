import type { Language } from "@/types";

export type FeesDictionary = {
  status: {
    paid: string;
    unpaid: string;
    overdue: string;
  };
  detailDialog: {
    title: string;
    cancel: string;
    submit: string;
    amountLabel: string;
    dueDateLabel: string;
    paidDateLabel: string;
    statusLabel: string;
    noteLabel: string;
    notePlaceholder: string;
    toastSuccess: string;
    toastError: string;
    amountError: string;
    bankLoading: string;
    bankNotConfiguredPrefix: string;
    bankNotConfiguredLink: string;
    bankNotConfiguredSuffix: string;
    qrShow: string;
    qrHide: string;
    qrAlt: string;
    qrErrorPrefix: string;
    qrErrorSuffix: string;
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    transferContent: string;
  };
  createDialog: {
    title: string;
    subtitle: string;
    classLabel: string;
    classPlaceholder: string;
    studentLabel: string;
    studentPlaceholder: string;
    studentNeedClass: string;
    amountLabel: string;
    amountPlaceholder: string;
    dueDateLabel: string;
    noteLabel: string;
    notePlaceholder: string;
    cancel: string;
    submit: string;
    classRequired: string;
    studentRequired: string;
    amountInvalid: string;
    toastSuccess: string;
    toastError: string;
  };
  payDialog: {
    titleUnpaid: string;
    titlePaid: string;
    close: string;
    amountLabel: string;
    periodLabel: string;
    dueDateLabel: string;
    paidDateLabel: string;
    noteLabel: string;
    contactHint: string;
    bankLabel: string;
    accountHolderLabel: string;
    accountNumberLabel: string;
    branchLabel: string;
  };
};

export const feesDictionary: Record<Language, FeesDictionary> = {
  vi: {
    status: {
      paid: "Đã đóng",
      unpaid: "Chưa đóng",
      overdue: "Quá hạn",
    },
    detailDialog: {
      title: "Chi tiết hóa đơn học phí",
      cancel: "Đóng",
      submit: "Lưu thay đổi",
      amountLabel: "Số tiền (VNĐ)",
      dueDateLabel: "Hạn đóng",
      paidDateLabel: "Ngày đóng",
      statusLabel: "Trạng thái",
      noteLabel: "Ghi chú",
      notePlaceholder: "Ghi chú cho hóa đơn...",
      toastSuccess: "Đã cập nhật hóa đơn",
      toastError: "Cập nhật thất bại",
      amountError: "Số tiền phải lớn hơn 0",
      bankLoading: "Đang tải thông tin tài khoản nhận học phí...",
      bankNotConfiguredPrefix: "Chưa cấu hình tài khoản nhận học phí. Vào",
      bankNotConfiguredLink: "Cài đặt → Thanh toán",
      bankNotConfiguredSuffix: "để thêm.",
      qrShow: "Xem mã QR chuyển khoản",
      qrHide: "Ẩn mã QR chuyển khoản",
      qrAlt: "Mã QR chuyển khoản",
      qrErrorPrefix: "Không tạo được mã QR cho ngân hàng “",
      qrErrorSuffix: "”. Dùng thông tin tài khoản bên dưới để chuyển khoản.",
      bankName: "Ngân hàng",
      accountNumber: "Số tài khoản",
      accountHolder: "Chủ tài khoản",
      transferContent: "Nội dung CK",
    },
    createDialog: {
      title: "Tạo hóa đơn học phí",
      subtitle: "Chọn lớp, học sinh và số tiền cần thu.",
      classLabel: "Lớp học",
      classPlaceholder: "Chọn lớp...",
      studentLabel: "Học sinh",
      studentPlaceholder: "Chọn học sinh...",
      studentNeedClass: "Chọn lớp trước",
      amountLabel: "Số tiền (VNĐ)",
      amountPlaceholder: "VD: 2000000",
      dueDateLabel: "Hạn đóng",
      noteLabel: "Ghi chú (tuỳ chọn)",
      notePlaceholder: "Ghi chú cho hóa đơn...",
      cancel: "Hủy",
      submit: "Tạo hóa đơn",
      classRequired: "Vui lòng chọn lớp",
      studentRequired: "Vui lòng chọn học sinh",
      amountInvalid: "Số tiền phải lớn hơn 0",
      toastSuccess: "Đã tạo hóa đơn học phí",
      toastError: "Tạo hóa đơn thất bại",
    },
    payDialog: {
      titleUnpaid: "Thanh toán học phí",
      titlePaid: "Chi tiết học phí",
      close: "Đóng",
      amountLabel: "Số tiền",
      periodLabel: "Kỳ học phí",
      dueDateLabel: "Hạn đóng",
      paidDateLabel: "Ngày đóng",
      noteLabel: "Ghi chú",
      contactHint:
        "Vui lòng liên hệ gia sư để nhận thông tin tài khoản và hướng dẫn chuyển khoản học phí.",
      bankLabel: "Ngân hàng",
      accountHolderLabel: "Chủ tài khoản",
      accountNumberLabel: "Số tài khoản",
      branchLabel: "Chi nhánh",
    },
  },
  en: {
    status: {
      paid: "Paid",
      unpaid: "Unpaid",
      overdue: "Overdue",
    },
    detailDialog: {
      title: "Tuition invoice details",
      cancel: "Close",
      submit: "Save changes",
      amountLabel: "Amount (VND)",
      dueDateLabel: "Due date",
      paidDateLabel: "Paid date",
      statusLabel: "Status",
      noteLabel: "Note",
      notePlaceholder: "Note for this invoice...",
      toastSuccess: "Invoice updated",
      toastError: "Update failed",
      amountError: "Amount must be greater than 0",
      bankLoading: "Loading payment account information...",
      bankNotConfiguredPrefix: "No payment account configured yet. Go to",
      bankNotConfiguredLink: "Settings → Payments",
      bankNotConfiguredSuffix: "to add one.",
      qrShow: "Show transfer QR code",
      qrHide: "Hide transfer QR code",
      qrAlt: "Bank transfer QR code",
      qrErrorPrefix: "Could not generate a QR code for “",
      qrErrorSuffix: "”. Use the account details below to transfer.",
      bankName: "Bank",
      accountNumber: "Account number",
      accountHolder: "Account holder",
      transferContent: "Transfer note",
    },
    createDialog: {
      title: "Create tuition invoice",
      subtitle: "Pick a class, a student and the amount to collect.",
      classLabel: "Class",
      classPlaceholder: "Select a class...",
      studentLabel: "Student",
      studentPlaceholder: "Select a student...",
      studentNeedClass: "Select a class first",
      amountLabel: "Amount (VND)",
      amountPlaceholder: "e.g. 2000000",
      dueDateLabel: "Due date",
      noteLabel: "Note (optional)",
      notePlaceholder: "Note for this invoice...",
      cancel: "Cancel",
      submit: "Create invoice",
      classRequired: "Please select a class",
      studentRequired: "Please select a student",
      amountInvalid: "Amount must be greater than 0",
      toastSuccess: "Tuition invoice created",
      toastError: "Could not create the invoice",
    },
    payDialog: {
      titleUnpaid: "Tuition payment",
      titlePaid: "Tuition details",
      close: "Close",
      amountLabel: "Amount",
      periodLabel: "Billing period",
      dueDateLabel: "Due date",
      paidDateLabel: "Paid date",
      noteLabel: "Note",
      contactHint:
        "Please contact the tutor for the payment account details and bank transfer instructions.",
      bankLabel: "Bank",
      accountHolderLabel: "Account holder",
      accountNumberLabel: "Account number",
      branchLabel: "Branch",
    },
  },
};
