// src/components/auth/LoginForm.jsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, Lock, LogIn, Chrome, Facebook } from "lucide-react";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "@/contexts/AuthContext";

export default function LoginForm() {
  const { login, loginWithGoogle, loginWithFacebook } = useAuth();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [facebookLoading, setFacebookLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (loading) return;

    setLoading(true);

    try {
      await login(formData.email, formData.password);
    } catch (error) {
      console.error("❌ Login error:", error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ FIXED: Xử lý Google Login Success
  const handleGoogleSuccess = async (credentialResponse) => {
    console.log("✅ Google credential received:", credentialResponse);
    setGoogleLoading(true);

    try {
      // credentialResponse.credential chính là ID Token
      await loginWithGoogle(credentialResponse.credential);
    } catch (error) {
      console.error("Google login error:", error);
    } finally {
      setGoogleLoading(false);
    }
  };

  // ✅ FIXED: Xử lý Google Login Error
  const handleGoogleError = () => {
    console.error("❌ Google login failed");
    setGoogleLoading(false);
  };

  // Facebook Login Handler
  const handleFacebookLogin = () => {
    // ✅ Check Facebook SDK
    if (typeof window === "undefined") {
      console.error("Window not available");
      return;
    }

    if (!window.FB) {
      console.error("❌ Facebook SDK not loaded yet. Please wait...");
      alert("Facebook SDK đang tải, vui lòng thử lại sau vài giây");
      return;
    }

    setFacebookLoading(true);

    window.FB.login(
      (response) => {
        console.log("Facebook response:", response);

        if (response.authResponse) {
          console.log("✅ Facebook login success");
          console.log("Access token:", response.authResponse.accessToken);

          // ✅ GỬI TOKEN NÀY LÊN BACKEND
          loginWithFacebook(response.authResponse.accessToken).finally(() =>
            setFacebookLoading(false)
          );
        } else {
          console.log("❌ Facebook login cancelled");
          setFacebookLoading(false);
        }
      },
      { scope: "email,public_profile" } // ✅ Request permissions
    );
  };

  const isAnyLoading = loading || googleLoading || facebookLoading;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-cover bg-center bg-no-repeat overflow-hidden"
      style={{
        backgroundImage: "url('/images/bg.png')",
        backgroundColor: "#f3f4f6",
      }}
    >
      <div className="w-full max-w-md px-4">
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl border border-gray-200 shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-semibold text-gray-900">Đăng nhập</h1>
            <p className="text-sm text-gray-500 mt-2">
              Chào mừng bạn quay trở lại
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  placeholder="example@email.com"
                  disabled={isAnyLoading}
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  placeholder="••••••••"
                  disabled={isAnyLoading}
                  autoComplete="current-password"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleSubmit(e);
                    }
                  }}
                />
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={isAnyLoading}
              className="w-full bg-gray-900 hover:bg-gray-800 text-white py-2.5 rounded-lg font-medium transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Đang xử lý...
                </span>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Đăng nhập
                </>
              )}
            </button>
          </div>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-gray-500 rounded-full">
                Hoặc
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {/* ✅ FIXED: Dùng GoogleLogin component thay vì useGoogleLogin */}
            <div className="w-full">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
                text="signin_with"
                shape="rectangular"
                size="large"
                width="100%"
                logo_alignment="left"
                disabled={isAnyLoading}
              />
            </div>

            <button
              onClick={handleFacebookLogin}
              type="button"
              disabled={isAnyLoading}
              className="w-full border border-gray-300 hover:bg-gray-50 py-2.5 rounded-lg font-medium transition flex items-center justify-center gap-2 disabled:opacity-50 bg-white"
            >
              {facebookLoading ? (
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
              ) : (
                <Facebook className="w-5 h-5 text-blue-600" />
              )}
              {facebookLoading ? "Đang xử lý..." : "Đăng nhập với Facebook"}
            </button>
          </div>

          <p className="text-center text-sm text-gray-600 mt-6">
            Chưa có tài khoản?{" "}
            <Link
              href="/register"
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Đăng ký ngay
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
