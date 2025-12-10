import { useEffect } from 'react';
import { getCurrentUser, isAdmin } from '@/utils/auth';

/**
 * Auth Guard Component - Kiểm tra và log auth status
 * Sử dụng để debug authentication issues
 */
export const AuthDebugger = () => {
    useEffect(() => {
        const checkAuth = () => {
            console.log("\n========================================");
            console.log("🔐 AUTH DEBUGGER - Status Check");
            console.log("========================================");

            const user = getCurrentUser();

            if (!user) {
                console.error("❌ KHÔNG CÓ USER - Chưa đăng nhập!");
                console.log("👉 Hành động: Đăng nhập tại /admin/auth");
                return;
            }

            console.log("✅ USER FOUND");
            console.log("📧 Tài khoản:", user.taiKhoan);
            console.log("👤 Họ tên:", user.hoTen);
            console.log("📞 SĐT:", user.soDt);
            console.log("✉️ Email:", user.email);
            console.log("🎫 Mã nhóm:", user.maNhom);
            console.log("🔑 Loại người dùng:", user.maLoaiNguoiDung);

            if (user.accessToken) {
                console.log("🎟️ Access Token:", user.accessToken.substring(0, 50) + "...");
                console.log("✅ Token length:", user.accessToken.length);
            } else {
                console.error("❌ KHÔNG CÓ ACCESS TOKEN!");
            }

            if (isAdmin()) {
                console.log("✅ CÓ QUYỀN ADMIN - Có thể thực hiện CRUD");
            } else {
                console.error("❌ KHÔNG CÓ QUYỀN ADMIN - Không thể CRUD");
                console.log("🔑 Role hiện tại:", user.maLoaiNguoiDung);
                console.log("👉 Cần role: QuanTri");
            }

            console.log("========================================\n");
        };

        checkAuth();

        // Check lại mỗi 30 giây
        const interval = setInterval(checkAuth, 30000);

        return () => clearInterval(interval);
    }, []);

    return null; // Component này chỉ log, không render gì
};

export default AuthDebugger;
