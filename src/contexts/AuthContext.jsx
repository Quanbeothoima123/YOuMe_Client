// src/contexts/AuthContext.jsx
"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { useRouter } from "next/navigation";
import apiClient from "@/lib/axios";
import { useToast } from "./ToastContext";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const router = useRouter();
  const toast = useToast();

  // Kiểm tra token và load user khi app khởi động
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await apiClient.get("/auth/profile");
        setUser(response.data.data.user);
        setIsAuthenticated(true);
      } catch (error) {
        console.error("Init auth failed:", error);
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  // ==================== REGULAR AUTH ====================

  // Đăng ký
  const register = useCallback(
    async (userData) => {
      try {
        console.log("📝 Attempting register...");
        const response = await apiClient.post("/auth/register", userData);
        const { user, tokens, message } = response.data.data;

        localStorage.setItem("accessToken", tokens.accessToken);
        localStorage.setItem("refreshToken", tokens.refreshToken);

        setUser(user);
        setIsAuthenticated(true);

        toast.success(message || "Đăng ký thành công!");

        setTimeout(() => {
          router.push("/");
        }, 500);

        return { success: true };
      } catch (error) {
        console.error("❌ Register error:", error);
        const errorMessage =
          error.response?.data?.message || "Đăng ký thất bại";
        const errors = error.response?.data?.errors;

        if (errors && errors.length > 0) {
          toast.error(errors[0].message, 6000);
        } else {
          toast.error(errorMessage, 6000);
        }

        return { success: false, error: errorMessage };
      }
    },
    [router, toast]
  );

  // Đăng nhập
  const login = useCallback(
    async (email, password) => {
      try {
        console.log("🔐 AuthContext: Attempting login...", { email });

        const response = await apiClient.post("/auth/login", {
          email,
          password,
        });

        const { user, tokens } = response.data.data;

        localStorage.setItem("accessToken", tokens.accessToken);
        localStorage.setItem("refreshToken", tokens.refreshToken);

        setUser(user);
        setIsAuthenticated(true);

        toast.success("Đăng nhập thành công!");

        setTimeout(() => {
          router.push("/");
        }, 500);

        return { success: true };
      } catch (error) {
        console.error("❌ AuthContext: Login failed", error);
        const errorMessage =
          error.response?.data?.message || "Đăng nhập thất bại";

        toast.error(errorMessage, 6000);

        return { success: false, error: errorMessage };
      }
    },
    [router, toast]
  );

  // ==================== SOCIAL AUTH ====================

  // Đăng nhập qua Google
  const loginWithGoogle = useCallback(
    async (googleToken) => {
      try {
        console.log("🔵 Google login: Sending token to backend...");

        const response = await apiClient.post("/auth/google", {
          token: googleToken,
        });

        const { user, tokens, isNewUser } = response.data.data;

        localStorage.setItem("accessToken", tokens.accessToken);
        localStorage.setItem("refreshToken", tokens.refreshToken);

        setUser(user);
        setIsAuthenticated(true);

        // Thông báo khác nhau cho user mới và user cũ
        if (isNewUser) {
          toast.success("🎉 Chào mừng! Tài khoản đã được tạo qua Google!");
        } else {
          toast.success("Đăng nhập thành công qua Google!");
        }

        setTimeout(() => {
          router.push("/");
        }, 500);

        return { success: true, isNewUser };
      } catch (error) {
        console.error("❌ Google login failed:", error);
        const errorMessage =
          error.response?.data?.message || "Đăng nhập Google thất bại";

        toast.error(errorMessage, 6000);

        return { success: false, error: errorMessage };
      }
    },
    [router, toast]
  );

  // Đăng nhập qua Facebook
  const loginWithFacebook = useCallback(
    async (facebookToken) => {
      try {
        console.log("🔵 Facebook login: Sending token to backend...");

        const response = await apiClient.post("/auth/facebook", {
          token: facebookToken,
        });

        const { user, tokens, isNewUser } = response.data.data;

        localStorage.setItem("accessToken", tokens.accessToken);
        localStorage.setItem("refreshToken", tokens.refreshToken);

        setUser(user);
        setIsAuthenticated(true);

        if (isNewUser) {
          toast.success("🎉 Chào mừng! Tài khoản đã được tạo qua Facebook!");
        } else {
          toast.success("Đăng nhập thành công qua Facebook!");
        }

        setTimeout(() => {
          router.push("/");
        }, 500);

        return { success: true, isNewUser };
      } catch (error) {
        console.error("❌ Facebook login failed:", error);

        // ✅ Hiển thị lỗi cụ thể
        let errorMessage = "Đăng nhập Facebook thất bại";

        if (error.response?.data?.message) {
          errorMessage = error.response.data.message;

          // Nếu là lỗi về email
          if (errorMessage.includes("email")) {
            errorMessage =
              "⚠️ Facebook không cung cấp email. Vui lòng cho phép quyền truy cập email hoặc đăng ký bằng phương thức khác.";
          }
        }

        toast.error(errorMessage, 8000); // 8 giây để user đọc

        return { success: false, error: errorMessage };
      }
    },
    [router, toast]
  );

  // ==================== OTHER METHODS ====================

  // Đăng xuất
  const logout = useCallback(async () => {
    try {
      await apiClient.post("/auth/logout");
    } catch (error) {
      console.error("Logout API error:", error);
    } finally {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");

      setUser(null);
      setIsAuthenticated(false);

      toast.info("Đã đăng xuất");

      setTimeout(() => {
        router.push("/login");
      }, 300);
    }
  }, [router, toast]);

  // Refresh token
  const refreshToken = useCallback(async () => {
    try {
      const refreshToken = localStorage.getItem("refreshToken");

      if (!refreshToken) {
        throw new Error("No refresh token");
      }

      const response = await apiClient.post("/auth/refresh-token", {
        refreshToken,
      });

      const { accessToken } = response.data.data;
      localStorage.setItem("accessToken", accessToken);

      return accessToken;
    } catch (error) {
      console.error("Refresh token failed:", error);

      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      setUser(null);
      setIsAuthenticated(false);
      router.push("/login");

      throw error;
    }
  }, [router]);

  // Gửi lại email xác thực
  const resendVerification = useCallback(async () => {
    try {
      const response = await apiClient.post("/auth/resend-verification");
      toast.success(
        response.data.data.message || "Email xác thực đã được gửi!"
      );
      return { success: true };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Gửi email thất bại";
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  }, [toast]);

  const value = {
    user,
    loading,
    isAuthenticated,
    register,
    login,
    logout,
    refreshToken,
    resendVerification,
    // Social auth methods
    loginWithGoogle,
    loginWithFacebook,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
