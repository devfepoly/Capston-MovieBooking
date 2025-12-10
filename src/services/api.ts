import axios, { AxiosInstance, InternalAxiosRequestConfig } from "axios";
import { User } from "@/types";

// Get environment variables with fallback
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://movienew.cybersoft.edu.vn/api";
const API_TOKEN = import.meta.env.VITE_API_TOKEN_CYBERSOFT || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0ZW5Mb3AiOiJCb290Y2FtcCA5MiIsIkhldEhhblN0cmluZyI6IjEzLzA4LzIwMjYiLCJIZXRIYW5UaW1lIjoiMTc4NjU3OTIwMDAwMCIsIm5iZiI6MTc2MTMyODgwMCwiZXhwIjoxNzg2NzMwNDAwfQ.EVIGXFIp0tF-QYHI4FO4gV5_yQsGy47QyTW052rjt3A";

export const MA_NHOM = import.meta.env.VITE_MA_NHOM || "GP01";

// Helper function to check if token is expired
function isTokenExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const exp = payload.exp * 1000; // Convert to milliseconds
    const now = Date.now();
    const isExpired = exp < now;

    if (isExpired) {
      const expDate = new Date(exp).toLocaleString('vi-VN');
      console.warn(`⚠️ Token đã hết hạn lúc: ${expDate}`);
    }

    return isExpired;
  } catch (error) {
    console.error("❌ Không thể decode token:", error);
    return true; // Consider invalid tokens as expired
  }
}

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const userJson = localStorage.getItem("USER_ADMIN");
  let accessToken = "";

  // Debug log
  console.log("🔍 API Interceptor - Checking auth...");
  console.log("📦 USER_ADMIN in localStorage:", userJson ? "✅ Found" : "❌ Not found");

  if (userJson) {
    try {
      const user: User = JSON.parse(userJson);
      accessToken = user.accessToken;
      console.log("👤 User:", user.taiKhoan);
      console.log("🎫 Token:", accessToken ? accessToken.substring(0, 30) + "..." : "❌ No token");

      // Check if token is expired
      if (accessToken && isTokenExpired(accessToken)) {
        console.error("❌ TOKEN ĐÃ HẾT HẠN - Cần đăng nhập lại!");
        // Don't set expired token
        accessToken = "";
        // Clear invalid user data
        localStorage.removeItem("USER_ADMIN");
      }
    } catch (error) {
      console.error("❌ Error parsing user data:", error);
    }
  } else {
    console.warn("⚠️ No USER_ADMIN found - API calls may fail for protected endpoints");
  }

  // Always set TokenCybersoft (REQUIRED for all requests)
  config.headers.TokenCybersoft = API_TOKEN;
  console.log("🔑 TokenCybersoft:", API_TOKEN.substring(0, 30) + "...");

  // Set Authorization if we have access token (NO "Bearer" prefix for Cybersoft API!)
  if (accessToken) {
    config.headers.Authorization = accessToken; // Direct token, no "Bearer"
    console.log("✅ Authorization header set (token only, no Bearer)");
  } else {
    console.warn("⚠️ No Authorization header - CRUD operations will fail");
  }

  console.log("📤 Request URL:", config.url);
  console.log("📤 Request Method:", config.method?.toUpperCase());
  console.log("📤 Headers:", {
    TokenCybersoft: config.headers.TokenCybersoft ? "✅ Set" : "❌ Missing",
    Authorization: config.headers.Authorization ? "✅ Set" : "❌ Missing"
  });

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const statusText = error.response?.statusText;
    const errorData = error.response?.data;
    const errorMessage = errorData?.content || errorData?.message || errorData?.error || '';

    console.log("❌ API Error:", status, statusText);
    console.log("❌ Error data:", errorData);
    console.log("❌ Error message:", errorMessage);

    // Handle 401 Unauthorized
    if (status === 401) {
      const isAuthPage = window.location.pathname.includes('/auth');
      const isAdminPage = window.location.pathname.includes('/admin');

      // For admin pages with 401, likely token expired
      if (isAdminPage && !isAuthPage) {
        console.warn("⚠️ Token expired or invalid - redirecting to login");

        // Show alert before redirect
        if (errorMessage) {
          alert(`❌ Phiên đăng nhập hết hạn: ${errorMessage}`);
        } else {
          alert('❌ Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại!');
        }

        localStorage.removeItem("USER_ADMIN");
        window.location.href = "/admin/auth";
      }
    }

    // Enhance error object with better message
    if (!errorMessage && status === 401) {
      error.message = 'Token hết hạn hoặc không hợp lệ. Vui lòng đăng nhập lại!';
      if (error.response?.data) {
        error.response.data.content = error.message;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
