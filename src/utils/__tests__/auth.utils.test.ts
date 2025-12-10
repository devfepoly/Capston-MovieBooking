// ========================================
// AUTHENTICATION UTILITIES TEST SUITE
// ========================================

import { describe, it, expect, beforeEach } from 'vitest';
import {
    decodeToken,
    isTokenExpired,
    getTokenExpiration,
    getTokenTimeRemaining,
    getCurrentUser,
    saveUser,
    clearUser,
    getAccessToken,
    isAuthenticated,
    isAdmin,
    canPerformCRUD,
    getUserRoles,
    logout,
    isSessionExpiringSoon
} from '../auth.utils';
import { User } from '@/types';

// Mock localStorage
const localStorageMock = (() => {
    let store: Record<string, string> = {};

    return {
        getItem: (key: string) => store[key] || null,
        setItem: (key: string, value: string) => {
            store[key] = value.toString();
        },
        removeItem: (key: string) => {
            delete store[key];
        },
        clear: () => {
            store = {};
        }
    };
})();

Object.defineProperty(window, 'localStorage', {
    value: localStorageMock
});

// Test data
const VALID_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJodHRwOi8vc2NoZW1hcy54bWxzb2FwLm9yZy93cy8yMDA1LzA1L2lkZW50aXR5L2NsYWltcy9uYW1lIjoiYWRtaW5idCIsImh0dHA6Ly9zY2hlbWFzLnhtbHNvYXAub3JnL3dzLzIwMDUvMDUvaWRlbnRpdHkvY2xhaW1zL2VtYWlsYWRkcmVzcyI6ImFkZGRkdEBnbWFpbC5jb20iLCJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL3dzLzIwMDgvMDYvaWRlbnRpdHkvY2xhaW1zL3JvbGUiOlsiUXVhblRyaSIsImFkZGRkdEBnbWFpbC5jb20iLCJHUDAxIl0sIm5iZiI6MTc2NTM3MTk2NiwiZXhwIjo5OTk5OTk5OTk5fQ.example";

const EXPIRED_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJodHRwOi8vc2NoZW1hcy54bWxzb2FwLm9yZy93cy8yMDA1LzA1L2lkZW50aXR5L2NsYWltcy9uYW1lIjoiYWRtaW5idCIsImh0dHA6Ly9zY2hlbWFzLnhtbHNvYXAub3JnL3dzLzIwMDUvMDUvaWRlbnRpdHkvY2xhaW1zL2VtYWlsYWRkcmVzcyI6ImFkZGRkdEBnbWFpbC5jb20iLCJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL3dzLzIwMDgvMDYvaWRlbnRpdHkvY2xhaW1zL3JvbGUiOlsiUXVhblRyaSIsImFkZGRkdEBnbWFpbC5jb20iLCJHUDAxIl0sIm5iZiI6MTc2NTM3MTk2NiwiZXhwIjoxNTAwMDAwMDAwfQ.example";

const MOCK_ADMIN_USER: User = {
    taiKhoan: "adminbt",
    email: "admin@test.com",
    soDt: "0123456789",
    maNhom: "GP01",
    maLoaiNguoiDung: "QuanTri",
    hoTen: "Admin Test",
    accessToken: VALID_TOKEN
};

const MOCK_REGULAR_USER: User = {
    taiKhoan: "user01",
    email: "user@test.com",
    soDt: "0987654321",
    maNhom: "GP01",
    maLoaiNguoiDung: "KhachHang",
    hoTen: "User Test",
    accessToken: VALID_TOKEN
};

describe('Token Management', () => {
    beforeEach(() => {
        localStorageMock.clear();
    });

    describe('decodeToken', () => {
        it('should decode valid JWT token', () => {
            const payload = decodeToken(VALID_TOKEN);
            expect(payload).not.toBeNull();
            expect(payload).toHaveProperty('exp');
            expect(payload).toHaveProperty('nbf');
        });

        it('should return null for invalid token', () => {
            const payload = decodeToken('invalid.token.here');
            expect(payload).toBeNull();
        });

        it('should return null for malformed token', () => {
            const payload = decodeToken('not-a-jwt');
            expect(payload).toBeNull();
        });
    });

    describe('isTokenExpired', () => {
        it('should return false for valid token', () => {
            expect(isTokenExpired(VALID_TOKEN)).toBe(false);
        });

        it('should return true for expired token', () => {
            expect(isTokenExpired(EXPIRED_TOKEN)).toBe(true);
        });

        it('should return true for invalid token', () => {
            expect(isTokenExpired('invalid-token')).toBe(true);
        });
    });

    describe('getTokenExpiration', () => {
        it('should return Date object for valid token', () => {
            const exp = getTokenExpiration(VALID_TOKEN);
            expect(exp).toBeInstanceOf(Date);
            expect(exp!.getTime()).toBeGreaterThan(Date.now());
        });

        it('should return null for invalid token', () => {
            const exp = getTokenExpiration('invalid-token');
            expect(exp).toBeNull();
        });
    });

    describe('getTokenTimeRemaining', () => {
        it('should return positive minutes for valid token', () => {
            const minutes = getTokenTimeRemaining(VALID_TOKEN);
            expect(minutes).toBeGreaterThan(0);
        });

        it('should return 0 for expired token', () => {
            const minutes = getTokenTimeRemaining(EXPIRED_TOKEN);
            expect(minutes).toBe(0);
        });
    });
});

describe('User Session Management', () => {
    beforeEach(() => {
        localStorageMock.clear();
    });

    describe('saveUser and getCurrentUser', () => {
        it('should save and retrieve user correctly', () => {
            saveUser(MOCK_ADMIN_USER);
            const user = getCurrentUser();

            expect(user).not.toBeNull();
            expect(user?.taiKhoan).toBe('adminbt');
            expect(user?.email).toBe('admin@test.com');
            expect(user?.maLoaiNguoiDung).toBe('QuanTri');
        });

        it('should return null when no user is saved', () => {
            const user = getCurrentUser();
            expect(user).toBeNull();
        });

        it('should return null for user with expired token', () => {
            const expiredUser = { ...MOCK_ADMIN_USER, accessToken: EXPIRED_TOKEN };
            saveUser(expiredUser);

            const user = getCurrentUser();
            expect(user).toBeNull();
        });
    });

    describe('clearUser', () => {
        it('should remove user from storage', () => {
            saveUser(MOCK_ADMIN_USER);
            expect(getCurrentUser()).not.toBeNull();

            clearUser();
            expect(getCurrentUser()).toBeNull();
        });
    });

    describe('getAccessToken', () => {
        it('should return token from current user', () => {
            saveUser(MOCK_ADMIN_USER);
            const token = getAccessToken();

            expect(token).toBe(VALID_TOKEN);
        });

        it('should return null when no user', () => {
            const token = getAccessToken();
            expect(token).toBeNull();
        });
    });
});

describe('Authorization Checks', () => {
    beforeEach(() => {
        localStorageMock.clear();
    });

    describe('isAuthenticated', () => {
        it('should return true for valid user session', () => {
            saveUser(MOCK_ADMIN_USER);
            expect(isAuthenticated()).toBe(true);
        });

        it('should return false when no user', () => {
            expect(isAuthenticated()).toBe(false);
        });

        it('should return false for expired token', () => {
            const expiredUser = { ...MOCK_ADMIN_USER, accessToken: EXPIRED_TOKEN };
            saveUser(expiredUser);
            expect(isAuthenticated()).toBe(false);
        });
    });

    describe('isAdmin', () => {
        it('should return true for admin user', () => {
            saveUser(MOCK_ADMIN_USER);
            expect(isAdmin()).toBe(true);
        });

        it('should return false for regular user', () => {
            saveUser(MOCK_REGULAR_USER);
            expect(isAdmin()).toBe(false);
        });

        it('should return false when no user', () => {
            expect(isAdmin()).toBe(false);
        });
    });

    describe('canPerformCRUD', () => {
        it('should return true for authenticated admin', () => {
            saveUser(MOCK_ADMIN_USER);
            expect(canPerformCRUD()).toBe(true);
        });

        it('should return false for regular user', () => {
            saveUser(MOCK_REGULAR_USER);
            expect(canPerformCRUD()).toBe(false);
        });

        it('should return false when no user', () => {
            expect(canPerformCRUD()).toBe(false);
        });
    });

    describe('getUserRoles', () => {
        it('should return array of roles from token', () => {
            saveUser(MOCK_ADMIN_USER);
            const roles = getUserRoles();

            expect(Array.isArray(roles)).toBe(true);
            expect(roles).toContain('QuanTri');
        });

        it('should return empty array when no user', () => {
            const roles = getUserRoles();
            expect(roles).toEqual([]);
        });
    });
});

describe('Authentication Actions', () => {
    beforeEach(() => {
        localStorageMock.clear();
    });

    describe('logout', () => {
        it('should clear user session', () => {
            saveUser(MOCK_ADMIN_USER);
            expect(getCurrentUser()).not.toBeNull();

            logout();
            expect(getCurrentUser()).toBeNull();
        });
    });

    describe('isSessionExpiringSoon', () => {
        it('should return false for long-lived token', () => {
            saveUser(MOCK_ADMIN_USER);
            expect(isSessionExpiringSoon()).toBe(false);
        });

        it('should return false when no user', () => {
            expect(isSessionExpiringSoon()).toBe(false);
        });
    });
});
