import RegisterForm from "@/components/auth/RegisterForm";

export const metadata = {
  title: "Đăng ký",
  description: "Tạo tài khoản mới",
};

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <RegisterForm />
    </div>
  );
}
