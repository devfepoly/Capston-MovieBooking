import { Outlet, Navigate, useLocation, useNavigate } from "react-router-dom";
import Navbar from "./_components/Navbar";
import { useAppSelector, useAppDispatch } from "@hooks/useRedux";
import { logout } from "./Auth/slice";

export default function AdminTemplate() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const authState = useAppSelector((state) => state.authReducer);
  const { data } = authState;

  const isAuthRoute = location.pathname.startsWith("/admin/auth");

  if (isAuthRoute) {
    return <Outlet />;
  }

  if (!data) {
    return <Navigate to="/admin/auth" replace />;
  }

  if (location.pathname === "/admin") {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleLogout = () => {
    dispatch(logout());
    navigate("/admin/auth", { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      <Navbar />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-slate-200 bg-white/90 backdrop-blur sticky top-0 z-10 flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-indigo-100 text-indigo-600 font-semibold grid place-items-center shadow-inner">
              A
            </div>
            <div>
              <p className="text-sm text-slate-500">Quản trị viên</p>
              <p className="text-base font-semibold text-slate-900">{data?.hoTen}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="hidden md:inline-flex items-center gap-2 px-3 py-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
            >
              <span aria-hidden>←</span>
              <span>Quay lại</span>
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition shadow-sm"
            >
              <span aria-hidden>⎋</span>
              <span>Đăng xuất</span>
            </button>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
