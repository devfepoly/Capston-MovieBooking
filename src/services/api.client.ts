// ========================================
// API CLIENT CONFIGURATION
// ========================================
// Centralized Axios instance with interceptors
// Handles: authentication, token refresh, error handling

import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosError } from "axios";
import {
    getAccessToken,
    isTokenExpired,
    clearUser
} from "@/utils/auth.utils";

// ========================================
// CONFIGURATION
// ========================================

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://movienew.cybersoft.edu.vn/api";
const API_TOKEN_CYBERSOFT = import.meta.env.VITE_API_TOKEN_CYBERSOFT ||
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0ZW5Mb3AiOiJCb290Y2FtcCA5MCIsIkhldEhhblN0cmluZyI6IjI5LzA1LzIwMjYiLCJIZXRIYW5UaW1lIjoiMTc4MDAxMjgwMDAwMCIsIm5iZiI6MTc1MzAzMDgwMCwiZXhwIjoxNzgwMTYwNDAwfQ.KkGRtLpEsgoM4M_TapjOZIzvAwbay3QvXIwwN8XUqWk";

export const MA_NHOM = import.meta.env.VITE_MA_NHOM || "GP01";

// ========================================
// CREATE AXIOS INSTANCE
// ========================================

const apiClient: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
    headers: {
        "Content-Type": "application/json"
    }
});

// ========================================
// REQUEST INTERCEPTOR
// ========================================

apiClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        // Always add TokenCybersoft (required for ALL requests)
        config.headers.TokenCybersoft = API_TOKEN_CYBERSOFT;

        // Get access token
        const accessToken = getAccessToken();

        // Check if token exists and is valid
        if (accessToken) {
            if (isTokenExpired(accessToken)) {
                console.error("❌ Token expired - clearing session");
                clearUser();

                // Don't send expired token
                return config;
            }

            // Add Authorization header (NO "Bearer" prefix for Cybersoft API)
            config.headers.Authorization = accessToken;
        }

        // Log request (only in development)
        if (import.meta.env.DEV) {
            console.log(`📤 ${config.method?.toUpperCase()} ${config.url}`);
            if (config.data) {
                console.log("📦 Payload:", config.data);
            }
        }

        return config;
    },
    (error) => {
        console.error("❌ Request interceptor error:", error);
        return Promise.reject(error);
    }
);

// ========================================
// RESPONSE INTERCEPTOR
// ========================================

apiClient.interceptors.response.use(
    (response) => {
        // Log success (only in development)
        if (import.meta.env.DEV) {
            console.log(`✅ ${response.status} ${response.config.url}`);
        }
        return response;
    },
    (error: AxiosError) => {
        const status = error.response?.status;
        const config = error.config;
        const url = config?.url || '';
        const method = config?.method?.toUpperCase() || '';

        // Extract error message
        const errorData = error.response?.data as { content?: string; message?: string; error?: string };
        const errorMessage = errorData?.content || errorData?.message || errorData?.error || error.message;

        // Log error
        console.error(`❌ ${status} ${method} ${url}`);
        console.error("Error:", errorMessage);

        // Handle specific status codes
        switch (status) {
            case 401:
                handleUnauthorized(errorMessage);
                break;

            case 403:
                handleForbidden(errorMessage);
                break;

            case 404:
                handleNotFound(errorMessage);
                break;

            case 500:
                handleServerError(errorMessage);
                break;
        }

        // Enhance error object
        const enhancedError = {
            ...error,
            message: errorMessage,
            statusCode: status,
            url: url,
            method: method
        };

        return Promise.reject(enhancedError);
    }
);

// ========================================
// ERROR HANDLERS
// ========================================

function handleUnauthorized(message: string): void {
    const isAuthPage = window.location.pathname.includes('/auth');
    const isAdminPage = window.location.pathname.includes('/admin');

    if (isAdminPage && !isAuthPage) {
        console.warn("⚠️ Unauthorized - redirecting to login");

        // Clear session
        clearUser();

        // Show alert
        alert(`❌ Phiên đăng nhập hết hạn.\n${message || 'Vui lòng đăng nhập lại!'}`);

        // Redirect
        window.location.href = "/admin/auth";
    }
}

function handleForbidden(message: string): void {
    console.error("🚫 Forbidden:", message);
    alert(`🚫 Bạn không có quyền thực hiện thao tác này.\n${message}`);
}

function handleNotFound(message: string): void {
    console.error("❓ Not Found:", message);
}

function handleServerError(message: string): void {
    console.error("💥 Server Error:", message);
    alert(`💥 Lỗi máy chủ.\n${message || 'Vui lòng thử lại sau!'}`);
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Check if request requires authentication
 */
export function isProtectedEndpoint(url: string): boolean {
    const protectedPaths = [
        '/QuanLyPhim/ThemPhimUploadHinh',
        '/QuanLyPhim/CapNhatPhimUpload',
        '/QuanLyPhim/XoaPhim',
        '/QuanLyDatVe/TaoLichChieu',
        '/QuanLyDatVe/DatVe',
        '/QuanLyNguoiDung/ThemNguoiDung',
        '/QuanLyNguoiDung/CapNhatThongTinNguoiDung',
        '/QuanLyNguoiDung/XoaNguoiDung'
    ];

    return protectedPaths.some(path => url.includes(path));
}

/**
 * Test API connection
 */
export async function testConnection(): Promise<boolean> {
    try {
        const response = await apiClient.get('/QuanLyPhim/LayDanhSachBanner');
        return response.status === 200;
    } catch (error) {
        console.error("❌ API connection test failed:", error);
        return false;
    }
}

// ========================================
// EXPORTS
// ========================================

export default apiClient;
