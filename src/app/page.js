"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Mail, MailCheck } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function HomePage() {
  const router = useRouter();
  const { user, loading, isAuthenticated, logout, resendVerification } =
    useAuth();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push("/login");
    }
  }, [loading, isAuthenticated, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-500">Đang tải...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">My App</h1>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-lg transition"
            >
              <LogOut className="w-4 h-4" />
              Đăng xuất
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Chào mừng, {user?.full_name || user?.username}!
          </h2>
          <div className="space-y-3 text-gray-600">
            <p>
              <span className="font-medium">Email:</span> {user?.email}
            </p>
            <p>
              <span className="font-medium">Username:</span> {user?.username}
            </p>
            <div className="flex items-center gap-2">
              <span className="font-medium">Trạng thái xác thực:</span>
              {user?.is_verified ? (
                <span className="flex items-center gap-1 text-green-600 font-medium">
                  <MailCheck className="w-4 h-4" />
                  Đã xác thực
                </span>
              ) : (
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 text-orange-600 font-medium">
                    <Mail className="w-4 h-4" />
                    Chưa xác thực
                  </span>
                  <button
                    onClick={resendVerification}
                    className="text-sm text-blue-600 hover:text-blue-700 underline"
                  >
                    Gửi lại email
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
