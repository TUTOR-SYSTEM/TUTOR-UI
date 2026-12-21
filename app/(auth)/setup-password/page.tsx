import { Suspense } from "react";

import { SetupParentPassword } from "@/components/auth/setup-parent-password";
import { AuthScreen } from "@/components/auth/auth-ui";

export const metadata = {
  title: "Tạo mật khẩu",
  description: "Tự chọn mật khẩu cho tài khoản phụ huynh",
};

// Opened from the one-time link in the mail sent when a tutor/admin creates a parent account.
export default function SetupPasswordPage() {
  return (
    <AuthScreen>
      <Suspense
        fallback={
          <div className="relative z-10 h-[28rem] w-full max-w-[26.5rem] animate-pulse rounded-3xl bg-card/90 shadow-lg" />
        }
      >
        <SetupParentPassword />
      </Suspense>
    </AuthScreen>
  );
}
