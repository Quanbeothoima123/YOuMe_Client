import axios from "axios";

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor để tự động thêm token vào mỗi request
apiClient.interceptors.request.use(
  (config) => {
    console.log("📤 API Request:", config.method?.toUpperCase(), config.url);

    // Lấy token từ localStorage
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("accessToken");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        console.log("🔑 Token attached to request");
      } else {
        console.log("⚠️ No token found");
      }
    }
    return config;
  },
  (error) => {
    console.error("📤 Request error:", error);
    return Promise.reject(error);
  }
);

// Interceptor để xử lý response và refresh token
apiClient.interceptors.response.use(
  (response) => {
    console.log("📥 API Response:", response.status, response.config.url);
    return response;
  },
  async (error) => {
    console.error("📥 API Error:", error.response?.status, error.config?.url);
    console.error("Error data:", error.response?.data);

    const originalRequest = error.config;

    // QUAN TRỌNG: Chỉ auto-refresh token cho các request ĐÃ CÓ TOKEN
    // KHÔNG auto-refresh cho login/register requests (chúng chưa có token)
    const isAuthEndpoint =
      originalRequest.url?.includes("/auth/login") ||
      originalRequest.url?.includes("/auth/register") ||
      originalRequest.url?.includes("/auth/refresh-token");

    if (isAuthEndpoint) {
      console.log("🔴 Auth endpoint failed, NOT attempting refresh");
      // Đối với login/register, trả về lỗi ngay để form xử lý
      return Promise.reject(error);
    }

    // Nếu token hết hạn (401) và chưa retry VÀ không phải auth endpoint
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      console.log("🔄 Token expired, attempting refresh...");

      try {
        if (typeof window === "undefined") {
          return Promise.reject(error);
        }

        const refreshToken = localStorage.getItem("refreshToken");

        if (!refreshToken) {
          console.error("❌ No refresh token available");
          // Không có refresh token, redirect về login
          localStorage.removeItem("accessToken");
          window.location.href = "/login";
          return Promise.reject(error);
        }

        // Gọi API refresh token
        console.log("🔄 Calling refresh token API...");
        const response = await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh-token`,
          { refreshToken }
        );

        const { accessToken } = response.data.data;
        console.log("✅ Token refreshed successfully");

        // Lưu token mới vào localStorage
        localStorage.setItem("accessToken", accessToken);

        // Retry request ban đầu với token mới
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        console.log("🔄 Retrying original request...");
        return apiClient(originalRequest);
      } catch (refreshError) {
        console.error("❌ Refresh token failed:", refreshError);
        // Refresh token thất bại, xóa token và redirect về login
        if (typeof window !== "undefined") {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          window.location.href = "/login";
        }
        return Promise.reject(refreshError);
      }
    }

    // Các lỗi khác, trả về để component xử lý
    return Promise.reject(error);
  }
);

export default apiClient;
