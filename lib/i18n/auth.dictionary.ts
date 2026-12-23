import type { Language } from "@/types";

export type AuthDictionary = {
  shared: {
    continueWith: string;
    google: string;
    facebook: string;
    showPassword: string;
    themeToggle: string;
    themeLight: string;
    themeDark: string;
    hidePassword: string;
    processing: string;
    encryptedNote: string;
    requiredField: string;
    passwordTooShort: string;
    passwordTooLong: string;
    newPasswordTooLong: string;
    passwordComplexity: string;
    backToLogin: string;
    back: string;
    footer: string;
    checkingSession: string;
    redirecting: string;
    restoreFailedTitle: string;
    restoreFailedMessage: string;
    retry: string;
  };
  hero: {
    brand: string;
    tagline: string;
    title: string;
    description: string;
    statsTutors: string;
    statsSessions: string;
    statsRating: string;
    quote: string;
    quoteName: string;
    quoteRole: string;
  };
  login: {
    heading: string;
    subtitle: string;
    roleTutor: string;
    roleStudent: string;
    roleParent: string;
    emailLabel: string;
    emailPlaceholder: string;
    identifierLabel: string;
    identifierPlaceholder: string;
    identifierEmailNotAllowed: string;
    studentIdentifierLabel: string;
    studentIdentifierPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    forgotPassword: string;
    submit: string;
    errorFallback: string;
    oauthFailed: string;
    noAccount: string;
    registerNow: string;
  };
  register: {
    heading: string;
    subtitle: string;
    firstNameLabel: string;
    firstNamePlaceholder: string;
    lastNameLabel: string;
    lastNamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    confirmPasswordLabel: string;
    confirmPasswordPlaceholder: string;
    passwordMismatch: string;
    submit: string;
    pendingLabel: string;
    errorFallback: string;
    registeredNotice: string;
    haveAccount: string;
    signIn: string;
  };
  forgotPassword: {
    heading: string;
    subtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    submit: string;
    pendingLabel: string;
    errorFallback: string;
    sentTitle: string;
    sentSubtitle: string;
    sentMessagePrefix: string;
    sentMessageSuffix: string;
    enterCode: string;
    resend: string;
    resendIn: string;
    sentToast: string;
    resentToast: string;
    resendErrorFallback: string;
  };
  resetPassword: {
    heading: string;
    subtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    otpLabel: string;
    otpHint: string;
    otpIncomplete: string;
    otpAriaLabel: string;
    resendCode: string;
    resendIn: string;
    codeResent: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    confirmLabel: string;
    confirmPlaceholder: string;
    passwordMismatch: string;
    submit: string;
    pendingLabel: string;
    errorFallback: string;
    successTitle: string;
    successSubtitle: string;
    loginNow: string;
  };
  verifyOtp: {
    heading: string;
    subtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    otpLabel: string;
    otpHint: string;
    otpIncomplete: string;
    resendCode: string;
    resendIn: string;
    codeResent: string;
    submit: string;
    errorFallback: string;
    verifyErrorFallback: string;
  };
  verifyEmail: {
    heading: string;
    verifyingTitle: string;
    verifyingSubtitle: string;
    missingToken: string;
    successTitle: string;
    successSubtitle: string;
    loginNow: string;
    errorTitle: string;
    errorSubtitle: string;
    failedSubtitle: string;
    goHome: string;
    errorFallback: string;
    resendEmailLabel: string;
    resendEmailPlaceholder: string;
    resendSubmit: string;
    resendIn: string;
    resendSent: string;
    resendToast: string;
    resendErrorFallback: string;
  };
  oauthCallback: {
    title: string;
    subtitle: string;
    waitMessage: string;
  };
};

const vi: AuthDictionary = {
  shared: {
    continueWith: "hoặc tiếp tục với",
    google: "Google",
    facebook: "Facebook",
    showPassword: "Hiện mật khẩu",
    themeToggle: "Chuyển giao diện sáng/tối",
    themeLight: "Giao diện sáng",
    themeDark: "Giao diện tối",
    hidePassword: "Ẩn mật khẩu",
    processing: "Đang xử lý…",
    encryptedNote: "Thông tin của bạn được bảo vệ & mã hóa",

    requiredField: "Vui lòng nhập thông tin này",
    passwordTooShort: "Mật khẩu phải có ít nhất 8 ký tự",
    passwordTooLong: "Mật khẩu tối đa 100 ký tự",
    newPasswordTooLong: "Mật khẩu tối đa 72 ký tự (ít hơn nếu có chữ có dấu)",
    passwordComplexity:
      "Mật khẩu cần có chữ thường, chữ hoa, chữ số và ký tự đặc biệt",
    backToLogin: "Quay lại đăng nhập",
    back: "Quay lại",
    footer: "© 2026 Gia Sư Pro · Hỗ trợ · Điều khoản",
    checkingSession: "Đang kiểm tra phiên đăng nhập…",
    redirecting: "Đang chuyển hướng…",
    restoreFailedTitle: "Chưa kết nối được máy chủ",
    restoreFailedMessage:
      "Phiên đăng nhập của bạn có thể vẫn còn. Hãy kiểm tra mạng rồi thử lại.",
    retry: "Thử lại",
  },
  hero: {
    brand: "Gia Sư Pro",
    tagline: "Nền tảng quản lý dạy & học",
    title: "Dạy thông minh hơn, quản lý nhẹ nhàng hơn.",
    description:
      "Lịch học, điểm danh, học phí và liên lạc với phụ huynh — tất cả trong một nơi. Dành cho gia sư, học sinh và phụ huynh.",
    statsTutors: "Gia sư tin dùng",
    statsSessions: "Buổi học mỗi tháng",
    statsRating: "Đánh giá phụ huynh",
    quote:
      "Từ ngày dùng Gia Sư Pro mình không còn ghi sổ học phí tay nữa. Phụ huynh quét QR là xong, đối soát cực nhanh.",
    quoteName: "Cô Thu Lan",
    quoteRole: "Gia sư Tiếng Anh · Hà Nội",
  },
  login: {
    heading: "Đăng nhập",
    subtitle: "Chào mừng trở lại! Chọn vai trò và đăng nhập.",
    roleTutor: "Gia sư",
    roleStudent: "Học sinh",
    roleParent: "Phụ huynh",
    emailLabel: "Email",
    emailPlaceholder: "quan.nguyen@giasupro.vn",
    identifierLabel: "Mã người dùng",
    identifierPlaceholder: "Nhập mã người dùng",
    identifierEmailNotAllowed: "Vui lòng đăng nhập bằng mã người dùng, không dùng email",
    studentIdentifierLabel: "Mã người dùng hoặc email",
    studentIdentifierPlaceholder: "Nhập mã người dùng hoặc email",
    passwordLabel: "Mật khẩu",
    passwordPlaceholder: "Nhập mật khẩu",
    forgotPassword: "Quên mật khẩu?",
    submit: "Đăng nhập",
    errorFallback: "Đăng nhập thất bại",
    oauthFailed: "Đăng nhập bằng mạng xã hội thất bại. Vui lòng thử lại.",
    noAccount: "Chưa có tài khoản?",
    registerNow: "Đăng ký ngay",
  },
  register: {
    heading: "Tạo tài khoản",
    subtitle: "Đăng ký tài khoản học sinh bằng email.",
    firstNameLabel: "Tên",
    firstNamePlaceholder: "An",
    lastNameLabel: "Họ",
    lastNamePlaceholder: "Nguyễn",
    emailLabel: "Email",
    emailPlaceholder: "name@example.com",
    passwordLabel: "Mật khẩu",
    passwordPlaceholder: "Tối thiểu 8 ký tự",
    confirmPasswordLabel: "Xác nhận mật khẩu",
    confirmPasswordPlaceholder: "Nhập lại mật khẩu",
    passwordMismatch: "Mật khẩu xác nhận không khớp",
    submit: "Đăng ký",
    pendingLabel: "Đang tạo tài khoản…",
    errorFallback: "Đăng ký thất bại",
    registeredNotice:
      "Đăng ký thành công. Hãy kiểm tra email để xác minh tài khoản.",
    haveAccount: "Đã có tài khoản?",
    signIn: "Đăng nhập",
  },
  forgotPassword: {
    heading: "Quên mật khẩu?",
    subtitle: "Nhập email để nhận mã xác nhận 6 số.",
    emailLabel: "Email",
    emailPlaceholder: "name@example.com",
    submit: "Gửi mã xác nhận",
    pendingLabel: "Đang gửi…",
    errorFallback: "Gửi yêu cầu thất bại",
    sentTitle: "Kiểm tra email của bạn",
    sentSubtitle: "Mã xác nhận gồm 6 số. Hãy xem cả thư rác.",
    sentMessagePrefix: "Nếu email này đã đăng ký, mã xác nhận sẽ được gửi tới",
    sentMessageSuffix: "Mã có hiệu lực trong 5 phút.",
    enterCode: "Nhập mã xác nhận",
    resend: "Gửi lại email",
    resendIn: "Gửi lại sau {s}s",
    sentToast: "Đã gửi yêu cầu. Hãy kiểm tra email của bạn",
    resentToast: "Đã gửi lại yêu cầu",
    resendErrorFallback: "Gửi lại email thất bại",
  },
  resetPassword: {
    heading: "Đặt mật khẩu mới",
    subtitle: "Chọn một mật khẩu mạnh cho tài khoản của bạn.",
    emailLabel: "Email",
    emailPlaceholder: "name@example.com",
    otpLabel: "Mã xác nhận",
    otpHint: "Nhập 6 chữ số trong email (hiệu lực 5 phút)",
    otpIncomplete: "Vui lòng nhập đủ 6 chữ số",
    otpAriaLabel: "Chữ số",
    resendCode: "Gửi lại mã",
    resendIn: "Gửi lại sau {s}s",
    codeResent: "Đã gửi mã mới tới email của bạn",
    passwordLabel: "Mật khẩu mới",
    passwordPlaceholder: "Tối thiểu 8 ký tự",
    confirmLabel: "Xác nhận mật khẩu",
    confirmPlaceholder: "Nhập lại mật khẩu",
    passwordMismatch: "Mật khẩu xác nhận không khớp",
    submit: "Cập nhật mật khẩu",
    pendingLabel: "Đang cập nhật…",
    errorFallback: "Đặt lại mật khẩu thất bại",
    successTitle: "Đổi mật khẩu thành công",
    successSubtitle: "Mật khẩu của bạn đã được cập nhật. Hãy đăng nhập lại.",
    loginNow: "Đăng nhập ngay",
  },
  verifyOtp: {
    heading: "Xác nhận mã",
    subtitle: "Nhập mã 6 số đã gửi tới email của bạn.",
    emailLabel: "Email",
    emailPlaceholder: "name@example.com",
    otpLabel: "Mã xác nhận",
    otpHint: "Nhập 6 chữ số trong email (hiệu lực 5 phút)",
    otpIncomplete: "Vui lòng nhập đủ 6 chữ số",
    resendCode: "Gửi lại mã",
    resendIn: "Gửi lại sau {s}s",
    codeResent: "Đã gửi mã mới tới email của bạn",
    submit: "Tiếp tục",
    errorFallback: "Gửi lại mã thất bại",
    verifyErrorFallback: "Xác nhận mã thất bại",
  },
  verifyEmail: {
    heading: "Xác minh email",
    verifyingTitle: "Đang xác minh email…",
    verifyingSubtitle: "Vui lòng đợi trong giây lát.",
    missingToken:
      "Liên kết thiếu mã xác minh. Hãy mở lại liên kết trong email, hoặc nhập email để nhận liên kết mới.",
    successTitle: "Xác minh email thành công",
    successSubtitle:
      "Tài khoản của bạn đã được xác minh.",
    loginNow: "Đăng nhập ngay",
    errorTitle: "Không thể xác minh email",
    errorSubtitle:
      "Liên kết không hợp lệ hoặc đã hết hạn. Nhập email để nhận liên kết mới.",
    failedSubtitle:
      "Có lỗi tạm thời nên chưa xác minh được. Hãy kiểm tra mạng rồi thử lại sau ít phút.",
    goHome: "Về trang chủ",
    errorFallback: "Xác minh email thất bại",
    resendEmailLabel: "Email đã đăng ký",
    resendEmailPlaceholder: "name@example.com",
    resendSubmit: "Gửi lại email xác minh",
    resendIn: "Gửi lại sau {s}s",
    resendToast: "Đã gửi yêu cầu. Hãy kiểm tra email của bạn",
    resendSent: "Nếu email này đã đăng ký và chưa xác minh, bạn sẽ nhận được liên kết mới. Hãy kiểm tra cả thư rác.",
    resendErrorFallback: "Gửi lại email thất bại",
  },
  oauthCallback: {
    title: "Đang đăng nhập…",
    subtitle: "Đang hoàn tất kết nối tài khoản",
    waitMessage: "Vui lòng đợi trong giây lát.",
  },
};

const en: AuthDictionary = {
  shared: {
    continueWith: "or continue with",
    google: "Google",
    facebook: "Facebook",
    showPassword: "Show password",
    themeToggle: "Switch light/dark theme",
    themeLight: "Light theme",
    themeDark: "Dark theme",
    hidePassword: "Hide password",
    processing: "Processing…",
    encryptedNote: "Your information is protected & encrypted",

    requiredField: "This field is required",
    passwordTooShort: "Password must be at least 8 characters",
    passwordTooLong: "Password must be at most 100 characters",
    newPasswordTooLong: "Password must be at most 72 characters (fewer with accented letters)",
    passwordComplexity:
      "Password must include a lowercase letter, an uppercase letter, a digit and a special character",
    backToLogin: "Back to sign in",
    back: "Back",
    footer: "© 2026 Gia Sư Pro · Support · Terms",
    checkingSession: "Checking your session…",
    redirecting: "Redirecting…",
    restoreFailedTitle: "Could not reach the server",
    restoreFailedMessage:
      "You may still be signed in. Check your connection and try again.",
    retry: "Try again",
  },
  hero: {
    brand: "Gia Sư Pro",
    tagline: "Teaching & learning management platform",
    title: "Teach smarter, manage lighter.",
    description:
      "Schedules, attendance, tuition and parent communication — all in one place. Built for tutors, students and parents.",
    statsTutors: "Trusted tutors",
    statsSessions: "Sessions every month",
    statsRating: "Parent rating",
    quote:
      "Since switching to Gia Sư Pro I stopped tracking tuition by hand. Parents scan a QR code and reconciliation is instant.",
    quoteName: "Ms. Thu Lan",
    quoteRole: "English Tutor · Hanoi",
  },
  login: {
    heading: "Sign in",
    subtitle: "Welcome back! Choose your role and sign in.",
    roleTutor: "Tutor",
    roleStudent: "Student",
    roleParent: "Parent",
    emailLabel: "Email",
    emailPlaceholder: "quan.nguyen@giasupro.vn",
    identifierLabel: "User code",
    identifierPlaceholder: "Enter your user code",
    identifierEmailNotAllowed: "Please sign in with your user code, not an email",
    studentIdentifierLabel: "User code or email",
    studentIdentifierPlaceholder: "Enter your user code or email",
    passwordLabel: "Password",
    passwordPlaceholder: "Enter your password",
    forgotPassword: "Forgot password?",
    submit: "Sign in",
    errorFallback: "Sign in failed",
    oauthFailed: "Social sign-in failed. Please try again.",
    noAccount: "Don't have an account?",
    registerNow: "Register now",
  },
  register: {
    heading: "Create account",
    subtitle: "Sign up for a student account with your email.",
    firstNameLabel: "First name",
    firstNamePlaceholder: "John",
    lastNameLabel: "Last name",
    lastNamePlaceholder: "Doe",
    emailLabel: "Email",
    emailPlaceholder: "name@example.com",
    passwordLabel: "Password",
    passwordPlaceholder: "At least 8 characters",
    confirmPasswordLabel: "Confirm password",
    confirmPasswordPlaceholder: "Re-enter your password",
    passwordMismatch: "Passwords do not match",
    submit: "Register",
    pendingLabel: "Creating account…",
    errorFallback: "Registration failed",
    registeredNotice:
      "Registration successful. Please check your email to verify your account.",
    haveAccount: "Already have an account?",
    signIn: "Sign in",
  },
  forgotPassword: {
    heading: "Forgot password?",
    subtitle: "Enter your email to receive a 6-digit verification code.",
    emailLabel: "Email",
    emailPlaceholder: "name@example.com",
    submit: "Send verification code",
    pendingLabel: "Sending…",
    errorFallback: "Failed to send request",
    sentTitle: "Check your email",
    sentSubtitle: "The verification code has 6 digits. Check your spam folder too.",
    sentMessagePrefix: "If this email is registered, a verification code will be sent to",
    sentMessageSuffix: "The code is valid for 5 minutes.",
    enterCode: "Enter verification code",
    resend: "Resend email",
    resendIn: "Resend in {s}s",
    sentToast: "Request sent. Please check your email",
    resentToast: "Request sent again",
    resendErrorFallback: "Failed to resend the email",
  },
  resetPassword: {
    heading: "Set a new password",
    subtitle:
      "Enter the 6-digit code from your email and choose a strong password.",
    emailLabel: "Email",
    emailPlaceholder: "name@example.com",
    otpLabel: "Verification code",
    otpHint: "Enter the 6 digits from your email (valid for 5 minutes)",
    otpIncomplete: "Please enter all 6 digits",
    otpAriaLabel: "Digit",
    resendCode: "Resend code",
    resendIn: "Resend in {s}s",
    codeResent: "A new code has been sent to your email",
    passwordLabel: "New password",
    passwordPlaceholder: "At least 8 characters",
    confirmLabel: "Confirm password",
    confirmPlaceholder: "Re-enter your password",
    passwordMismatch: "Passwords do not match",
    submit: "Update password",
    pendingLabel: "Updating…",
    errorFallback: "Failed to reset password",
    successTitle: "Password changed successfully",
    successSubtitle: "Your password has been updated. Please sign in again.",
    loginNow: "Sign in now",
  },
  verifyOtp: {
    heading: "Enter your code",
    subtitle: "Enter the 6-digit code we emailed you.",
    emailLabel: "Email",
    emailPlaceholder: "name@example.com",
    otpLabel: "Verification code",
    otpHint: "Enter the 6 digits from the email (valid for 5 minutes)",
    otpIncomplete: "Please enter all 6 digits",
    resendCode: "Resend code",
    resendIn: "Resend in {s}s",
    codeResent: "A new code has been sent to your email",
    submit: "Continue",
    errorFallback: "Could not resend the code",
    verifyErrorFallback: "Could not verify the code",
  },
  verifyEmail: {
    heading: "Verify email",
    verifyingTitle: "Verifying your email…",
    verifyingSubtitle: "Please wait a moment.",
    missingToken:
      "The link is missing a verification token. Open the link from your email again, or enter your email to get a new one.",
    successTitle: "Email verified successfully",
    successSubtitle: "Your account has been verified.",
    loginNow: "Sign in now",
    errorTitle: "Could not verify your email",
    errorSubtitle:
      "The link is invalid or has expired. Enter your email to get a new link.",
    failedSubtitle:
      "A temporary problem stopped the verification. Check your connection and try again in a few minutes.",
    goHome: "Go to home",
    errorFallback: "Email verification failed",
    resendEmailLabel: "Registered email",
    resendEmailPlaceholder: "name@example.com",
    resendSubmit: "Resend verification email",
    resendIn: "Resend in {s}s",
    resendToast: "Request sent. Please check your email",
    resendSent: "If this email is registered and not yet verified, you will receive a new link. Check your spam folder too.",
    resendErrorFallback: "Failed to resend the email",
  },
  oauthCallback: {
    title: "Signing you in…",
    subtitle: "Finishing account connection",
    waitMessage: "Please wait a moment.",
  },
};

export const authDictionary: Record<Language, AuthDictionary> = { vi, en };
