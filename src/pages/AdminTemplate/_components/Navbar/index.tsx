import { NavLink } from "react-router-dom";

const navItems = [
  {
    to: "/admin/dashboard",
    label: "Tổng quan",
    icon: "📊",
  },
  {
    to: "/admin/movies",
    label: "Phim",
    icon: "🎬",
  },
  {
    to: "/admin/cinemas",
    label: "Rạp & lịch",
    icon: "🎟️",
  },
  {
    to: "/admin/add-user",
    label: "Người dùng",
    icon: "👤",
  },
  {
    to: "/admin/auth",
    label: "Đăng nhập",
    icon: "🔐",
  },
];

export default function Navbar() {
  return (
    <>
      <aside className="hidden md:flex w-64 bg-slate-900 text-slate-100 flex-col border-r border-slate-800 shadow-xl">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-white/10 grid place-items-center text-xl font-bold">
            🎟️
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Admin</p>
            <p className="text-lg font-semibold">Movie Control</p>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${isActive
                  ? "bg-white/10 text-white shadow-sm"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`
              }
            >
              <span className="text-lg" aria-hidden>
                {item.icon}
              </span>
              <span className="text-sm font-medium">{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="px-4 py-3 border-t border-slate-800">
          <p className="text-xs text-slate-500">© Movie Admin</p>
        </div>
      </aside>

      <div className="md:hidden sticky top-0 z-20 bg-slate-900 text-white px-4 py-3 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🎟️</span>
            <p className="font-semibold">Movie Admin</p>
          </div>
          <div className="flex items-center gap-3 text-sm">
            {navItems.slice(0, 3).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-2 py-1 rounded-lg ${isActive ? "bg-white/10" : "hover:bg-white/5"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
