// ========================================
// AUTHENTICATION & AUTHORIZATION UTILITIES
// ========================================
// Centralized auth logic for the application
// Handles: token management, role checks, session validation

import { User } from "@/types";

// ========================================
// TOKEN MANAGEMENT
// ========================================

/**
 * Decode JWT token and extract payload
 * @param token - JWT token string
 * @returns Decoded payload or null if invalid
 */
export function decodeToken(token: string): Record<string, unknown> | null {
    try {
        const parts = token.split('.');
        if (parts.length !== 3) {
            console.error("❌ Invalid token format");
            return null;
        }

        const payload = JSON.parse(atob(parts[1]));
        return payload;
    } catch (error) {
        console.error("❌ Failed to decode token:", error);
        return null;
    }
}

/**
 * Check if token is expired
 * @param token - JWT token string
 * @returns true if expired, false otherwise
 */
export function isTokenExpired(token: string): boolean {
    const payload = decodeToken(token);
    if (!payload || typeof payload.exp !== 'number') {
        return true;
    }

    const expiration = (payload.exp as number) * 1000; // Convert to milliseconds
    const now = Date.now();
    const isExpired = expiration < now;

    if (isExpired) {
        const expDate = new Date(expiration).toLocaleString('vi-VN');
        console.warn(`⚠️ Token expired at: ${expDate}`);
    }

    return isExpired;
}

/**
 * Get token expiration time
 * @param token - JWT token string
 * @returns Date object or null
 */
export function getTokenExpiration(token: string): Date | null {
    const payload = decodeToken(token);
    if (!payload || typeof payload.exp !== 'number') {
        return null;
    }
    return new Date((payload.exp as number) * 1000);
}

/**
 * Get time remaining before token expires
 * @param token - JWT token string
 * @returns Minutes remaining or 0 if expired
 */
export function getTokenTimeRemaining(token: string): number {
    const expiration = getTokenExpiration(token);
    if (!expiration) {
        return 0;
    }

    const now = Date.now();
    const remaining = expiration.getTime() - now;
    return Math.max(0, Math.floor(remaining / 60000)); // Convert to minutes
}

// ========================================
// USER SESSION MANAGEMENT
// ========================================

const STORAGE_KEY = "USER_ADMIN";

/**
 * Get current user from localStorage
 * @returns User object or null
 */
export function getCurrentUser(): User | null {
    try {
        const userJson = localStorage.getItem(STORAGE_KEY);
        if (!userJson) {
            return null;
        }

        const user: User = JSON.parse(userJson);

        // Validate token
        if (!user.accessToken || isTokenExpired(user.accessToken)) {
            console.warn("⚠️ User session expired");
            clearUser();
            return null;
        }

        return user;
    } catch (error) {
        console.error("❌ Failed to get current user:", error);
        clearUser();
        return null;
    }
}

/**
 * Save user to localStorage
 * @param user - User object
 */
export function saveUser(user: User): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
        console.log("✅ User saved:", user.taiKhoan);
    } catch (error) {
        console.error("❌ Failed to save user:", error);
    }
}

/**
 * Clear user from localStorage
 */
export function clearUser(): void {
    localStorage.removeItem(STORAGE_KEY);
    console.log("🗑️ User session cleared");
}

/**
 * Get access token from current user
 * @returns Token string or null
 */
export function getAccessToken(): string | null {
    const user = getCurrentUser();
    return user?.accessToken || null;
}

// ========================================
// AUTHORIZATION CHECKS
// ========================================

/**
 * Check if user is authenticated
 * @returns true if user has valid token
 */
export function isAuthenticated(): boolean {
    const token = getAccessToken();
    return token !== null && !isTokenExpired(token);
}

/**
 * Check if user has admin role
 * @returns true if user is admin
 */
export function isAdmin(): boolean {
    const user = getCurrentUser();
    if (!user) {
        return false;
    }

    // Check maLoaiNguoiDung field
    return user.maLoaiNguoiDung === "QuanTri";
}

/**
 * Check if user can perform CRUD operations
 * @returns true if user has admin privileges
 */
export function canPerformCRUD(): boolean {
    return isAuthenticated() && isAdmin();
}

/**
 * Get user roles from token
 * @returns Array of role strings
 */
export function getUserRoles(): string[] {
    const token = getAccessToken();
    if (!token) {
        return [];
    }

    const payload = decodeToken(token);
    if (!payload) {
        return [];
    }

    // Check different possible role claim names
    const roleKey = "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";
    const roles = payload[roleKey];

    if (Array.isArray(roles)) {
        return roles;
    } else if (typeof roles === 'string') {
        return [roles];
    }

    return [];
}

// ========================================
// AUTHENTICATION ACTIONS
// ========================================

/**
 * Logout user and clear session
 */
export function logout(): void {
    clearUser();
    console.log("👋 User logged out");
}

/**
 * Check if user session is about to expire (< 5 minutes)
 * @returns true if session expires soon
 */
export function isSessionExpiringSoon(): boolean {
    const token = getAccessToken();
    if (!token) {
        return false;
    }

    const minutesRemaining = getTokenTimeRemaining(token);
    return minutesRemaining > 0 && minutesRemaining < 5;
}

// ========================================
// DEBUG UTILITIES
// ========================================

/**
 * Log current authentication state (for debugging)
 */
export function debugAuthState(): void {
    console.group("🔍 Auth State Debug");

    const user = getCurrentUser();
    if (!user) {
        console.log("❌ No user logged in");
        console.groupEnd();
        return;
    }

    console.log("👤 User:", user.taiKhoan);
    console.log("📧 Email:", user.email);
    console.log("🔑 Role:", user.maLoaiNguoiDung);

    const token = user.accessToken;
    if (token) {
        const expiration = getTokenExpiration(token);
        const minutesRemaining = getTokenTimeRemaining(token);

        console.log("⏰ Token expires:", expiration?.toLocaleString('vi-VN'));
        console.log("⏳ Time remaining:", minutesRemaining, "minutes");
        console.log("✅ Authenticated:", isAuthenticated());
        console.log("👮 Is Admin:", isAdmin());
        console.log("🛡️ Can CRUD:", canPerformCRUD());
        console.log("📋 Roles:", getUserRoles());
    }

    console.groupEnd();
}

// ========================================
// EXPORTS
// ========================================

export default {
    // Token management
    decodeToken,
    isTokenExpired,
    getTokenExpiration,
    getTokenTimeRemaining,

    // User session
    getCurrentUser,
    saveUser,
    clearUser,
    getAccessToken,

    // Authorization
    isAuthenticated,
    isAdmin,
    canPerformCRUD,
    getUserRoles,

    // Actions
    logout,
    isSessionExpiringSoon,

    // Debug
    debugAuthState
};
