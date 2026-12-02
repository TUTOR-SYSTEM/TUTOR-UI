import type { Language } from "@/types";

export type ParentsDictionary = {
  addButton: string;
  addDialog: {
    title: string;
    subtitle: string;
    password: string;
    passwordHint: string;
    contactHint: string;
    contactRequired: string;
    submit: string;
    toastSuccess: string;
    toastError: string;
  };
  searchPlaceholder: string;
  columns: {
    index: string;
    name: string;
    email: string;
    phone: string;
    status: string;
    actions: string;
  };
  statusActive: string;
  statusInactive: string;
  emptyMessage: string;
  errorMessage: string;
  loading: string;
  noEmail: string;
  noPhone: string;
  setPassword: string;
  passwordDialog: {
    title: string;
    subtitle: string;
    passwordLabel: string;
    confirmLabel: string;
    passwordPlaceholder: string;
    mismatch: string;
    submit: string;
    cancel: string;
    toastSuccess: string;
    toastError: string;
  };
  unnamed: string;
  actions: {
    edit: string;
    changePassword: string;
    delete: string;
  };
  editDialog: {
    title: string;
    subtitle: string;
    lastName: string;
    firstName: string;
    email: string;
    phone: string;
    submit: string;
    cancel: string;
    required: string;
    emailInvalid: string;
    toastSuccess: string;
    toastError: string;
  };
  deleteDialog: {
    title: string;
    description: string;
    warning: string;
    confirm: string;
    cancel: string;
    toastSuccess: string;
    toastError: string;
  };
};

export const parentsDictionary: Record<Language, ParentsDictionary> = {
  vi: {
    addButton: "Thêm phụ huynh",
    addDialog: {
      title: "Thêm phụ huynh",
      subtitle: "Tạo tài khoản phụ huynh mới",
      password: "Mật khẩu",
      passwordHint: "Để trống để hệ thống tự tạo mật khẩu",
      contactHint: "Nhập email hoặc số điện thoại (cần ít nhất một)",
      contactRequired: "Vui lòng nhập email hoặc số điện thoại",
      submit: "Tạo phụ huynh",
      toastSuccess: "Đã tạo phụ huynh",
      toastError: "Không thể tạo phụ huynh",
    },
    searchPlaceholder: "Tìm theo tên, email, SĐT...",
    columns: {
      index: "STT",
      name: "Phụ huynh",
      email: "Email",
      phone: "Số điện thoại",
      status: "Trạng thái",
      actions: "Thao tác",
    },
    statusActive: "Hoạt động",
    statusInactive: "Đã khoá",
    emptyMessage: "Chưa có phụ huynh nào.",
    errorMessage: "Không tải được danh sách phụ huynh.",
    loading: "Đang tải...",
    noEmail: "—",
    noPhone: "—",
    setPassword: "Đặt mật khẩu",
    passwordDialog: {
      title: "Đặt mật khẩu phụ huynh",
      subtitle: "Phụ huynh sẽ phải đổi mật khẩu khi đăng nhập lần sau",
      passwordLabel: "Mật khẩu mới",
      confirmLabel: "Nhập lại mật khẩu",
      passwordPlaceholder: "Nhập mật khẩu",
      mismatch: "Mật khẩu nhập lại không khớp",
      submit: "Lưu mật khẩu",
      cancel: "Hủy",
      toastSuccess: "Đã đặt mật khẩu cho phụ huynh",
      toastError: "Không thể đặt mật khẩu",
    },
    unnamed: "Chưa có tên",
    actions: {
      edit: "Sửa thông tin",
      changePassword: "Đổi mật khẩu",
      delete: "Xoá phụ huynh",
    },
    editDialog: {
      title: "Sửa thông tin phụ huynh",
      subtitle: "Cập nhật họ tên, email và số điện thoại",
      lastName: "Họ",
      firstName: "Tên",
      email: "Email",
      phone: "Số điện thoại",
      submit: "Lưu thay đổi",
      cancel: "Hủy",
      required: "Vui lòng nhập thông tin này",
      emailInvalid: "Email không hợp lệ",
      toastSuccess: "Đã cập nhật phụ huynh",
      toastError: "Không thể cập nhật phụ huynh",
    },
    deleteDialog: {
      title: "Xoá phụ huynh",
      description: "Bạn có chắc muốn xoá tài khoản phụ huynh này?",
      warning: "Không thể hoàn tác. Phụ huynh đang liên kết với học sinh sẽ không xoá được.",
      confirm: "Xoá",
      cancel: "Hủy",
      toastSuccess: "Đã xoá phụ huynh",
      toastError: "Không thể xoá phụ huynh",
    },
  },
  en: {
    addButton: "Add parent",
    addDialog: {
      title: "Add parent",
      subtitle: "Create a new parent account",
      password: "Password",
      passwordHint: "Leave blank to auto-generate a password",
      contactHint: "Enter an email or a phone number (at least one)",
      contactRequired: "Enter an email or a phone number",
      submit: "Create parent",
      toastSuccess: "Parent created",
      toastError: "Could not create parent",
    },
    searchPlaceholder: "Search name, email, phone...",
    columns: {
      index: "No.",
      name: "Parent",
      email: "Email",
      phone: "Phone",
      status: "Status",
      actions: "Actions",
    },
    statusActive: "Active",
    statusInactive: "Locked",
    emptyMessage: "No parents yet.",
    errorMessage: "Could not load parents.",
    loading: "Loading...",
    noEmail: "—",
    noPhone: "—",
    setPassword: "Set password",
    passwordDialog: {
      title: "Set parent password",
      subtitle: "The parent must change the password at next sign-in",
      passwordLabel: "New password",
      confirmLabel: "Confirm password",
      passwordPlaceholder: "Enter password",
      mismatch: "Passwords do not match",
      submit: "Save password",
      cancel: "Cancel",
      toastSuccess: "Parent password updated",
      toastError: "Could not set password",
    },
    unnamed: "No name",
    actions: {
      edit: "Edit",
      changePassword: "Change password",
      delete: "Delete parent",
    },
    editDialog: {
      title: "Edit parent",
      subtitle: "Update name, email and phone",
      lastName: "Last name",
      firstName: "First name",
      email: "Email",
      phone: "Phone",
      submit: "Save changes",
      cancel: "Cancel",
      required: "This field is required",
      emailInvalid: "Invalid email address",
      toastSuccess: "Parent updated",
      toastError: "Could not update parent",
    },
    deleteDialog: {
      title: "Delete parent",
      description: "Are you sure you want to delete this parent account?",
      warning: "This cannot be undone. Parents linked to students cannot be deleted.",
      confirm: "Delete",
      cancel: "Cancel",
      toastSuccess: "Parent deleted",
      toastError: "Could not delete parent",
    },
  },
};
