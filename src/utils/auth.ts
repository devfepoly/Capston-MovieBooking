/**
 * Authentication utilities
 */

import { User } from "@/types";

/**
 * Get current logged in user from localStorage
 */
export const getCurrentUser = (): User | null => {
    try {
        const userJson = localStorage.getItem("USER_ADMIN");
        if (!userJson) return null;

        const user: User = JSON.parse(userJson);
        return user;
    } catch (error) {
        console.error("Error getting current user:", error);
        return null;
    }
};

/**
 * Check if user is logged in
 */
export const isAuthenticated = (): boolean => {
    const user = getCurrentUser();
    return !!(user && user.accessToken);
};

/**
 * Check if user has admin role
 */
export const isAdmin = (): boolean => {
    const user = getCurrentUser();
    return user?.maLoaiNguoiDung === "QuanTri";
};

/**
 * Get access token
 */
export const getAccessToken = (): string | null => {
    const user = getCurrentUser();
    return user?.accessToken || null;
};

/**
 * Validate if user can perform CRUD operations
 */
export const canPerformCRUD = (): {
    canDo: boolean;
    reason?: string;
} => {
    if (!isAuthenticated()) {
        return {
            canDo: false,
            reason: "Chưa đăng nhập. Vui lòng đăng nhập trước!"
        };
    }

    if (!isAdmin()) {
        return {
            canDo: false,
            reason: "Bạn không có quyền Admin. Chỉ Admin mới có thể thực hiện thao tác này!"
        };
    }

    return { canDo: true };
};

/**
 * Logout user
 */
export const logout = (): void => {
    localStorage.removeItem("USER_ADMIN");
    window.location.href = "/auth";
};
