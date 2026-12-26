import { RegisterForm } from "@/components/auth/register-form";
import { AuthScreen } from "@/components/auth/auth-ui";
import { RegisterTopRight } from "@/components/auth/auth-top-right";

export const metadata = {
  title: "Đăng ký",
  description: "Tạo tài khoản học sinh trên Gia Sư Pro",
};

export default function RegisterPage() {
  return (
    <AuthScreen topRight={<RegisterTopRight />}>
      <RegisterForm />
    </AuthScreen>
  );
}
