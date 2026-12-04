import {useRef, useState} from "react";
import {
  HomeIcon,
  UsersIcon,
  ShoppingBagIcon,
  ArrowLeftOnRectangleIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import Swal from "sweetalert2";
import {getShortcutLabel} from "../config/shortcuts";
import {useAuth} from "../context/AuthContext";
import {useTranslation} from "../hooks/useTranslation";
import AdminAvatar from "./AdminAvatar";
import MenuTooltip from "./MenuTooltip";

export default function Sidebar({
  collapsed,
  mobileOpen,
  activeMenu,
  onMenuClick,
  onCloseMobile,
}) {
  const {admin, logout} = useAuth();
  const {t} = useTranslation();
  const width = collapsed ? "md:w-[72px]" : "md:w-64";
  const itemRefs = useRef({});
  const [hovered, setHovered] = useState(null);

  const MENU = [
    {key: "Dashboard", label: t("dashboard"), icon: HomeIcon},
    {key: "Users", label: t("users"), icon: UsersIcon},
    {key: "Product", label: t("product"), icon: ShoppingBagIcon},
  ];

  const handleLogout = async () => {
    const isDark = document.documentElement.classList.contains("dark");
    const res = await Swal.fire({
      title: "Keluar dari akun?",
      text: "Anda akan diarahkan ke halaman login.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Ya, logout",
      cancelButtonText: "Batal",
      confirmButtonColor: "#0F172A",
      cancelButtonColor: isDark ? "#334155" : "#E2E8F0",
      background: isDark ? "#0f172a" : "#ffffff",
      color: isDark ? "#E5E7EB" : "#0F172A",
      customClass: {popup: "rounded-2xl"},
    });
    if (res.isConfirmed) logout();
  };

  return (
    <aside
      className={`
        fixed md:static inset-y-0 left-0 z-40
        flex flex-col
        bg-surface border-r border-line
        dark:bg-slate-900 dark:border-slate-800
        transform transition-all duration-300 ease-in-out
        w-[260px] sm:w-64 ${width}
        ${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
      `}
    >
      {/* Logo */}
      <div className="flex h-14 md:h-16 items-center justify-between px-3 md:px-4 border-b border-line dark:border-slate-800">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="flex h-8 w-8 md:h-9 md:w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-xs md:text-sm font-semibold">
            A
          </div>
          <span
            className={`text-sm font-semibold text-ink whitespace-nowrap transition-opacity dark:text-white
              ${collapsed ? "md:opacity-0 md:w-0" : "opacity-100"}`}
          >
            Admin Panel
          </span>
        </div>
        <button
          onClick={onCloseMobile}
          className="md:hidden rounded-md p-2 text-muted hover:bg-line dark:text-slate-400 dark:hover:bg-slate-800"
          aria-label="Tutup sidebar"
        >
          <XMarkIcon className="h-5 w-5" />
        </button>
      </div>

      {/* Menu */}
      <nav className="flex-1 overflow-y-auto px-2 py-3 md:py-4">
        <ul className="space-y-1">
          {MENU.map((item) => {
            const Icon = item.icon;
            const active = activeMenu === item.key;
            const shortcut = getShortcutLabel(item.key);
            const isHover = hovered === item.key;

            return (
              <li key={item.key}>
                <button
                  ref={(el) => (itemRefs.current[item.key] = el)}
                  onClick={() => onMenuClick(item)}
                  onMouseEnter={() => setHovered(item.key)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(item.key)}
                  onBlur={() => setHovered(null)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 md:py-2.5 text-sm font-medium transition-colors border-l-2
                    ${
                      active
                        ? "bg-white text-ink shadow-sm ring-1 ring-line border-accent dark:bg-slate-800 dark:text-white dark:ring-slate-700"
                        : "text-muted hover:bg-white hover:text-ink border-transparent dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                    }
                  `}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span
                    className={`whitespace-nowrap transition-opacity flex-1 text-left
                      ${collapsed ? "md:opacity-0 md:w-0 md:overflow-hidden" : "opacity-100"}`}
                  >
                    {item.label}
                  </span>
                </button>

                <MenuTooltip
                  anchorRef={{current: itemRefs.current[item.key]}}
                  open={isHover}
                  label={item.label}
                  shortcut={shortcut}
                />
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Profil / Logout */}
      <div className="border-t border-line dark:border-slate-800 p-2 md:p-3">
        <div
          className={`flex items-center gap-2 md:gap-3 rounded-lg px-1.5 md:px-2 py-1.5 md:py-2
            ${collapsed ? "md:justify-center" : ""}`}
        >
          <AdminAvatar admin={admin} size="md" />
          <div className={`min-w-0 flex-1 ${collapsed ? "md:hidden" : ""}`}>
            <p className="truncate text-sm font-medium text-ink dark:text-white">
              {admin?.username || "Admin"}
            </p>
            <p className="truncate text-xs text-muted dark:text-slate-400">
              {admin?.email || "admin@mail.com"}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className={`shrink-0 rounded-md p-1.5 text-muted hover:bg-line hover:text-ink transition
              dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white
              ${collapsed ? "md:hidden" : ""}`}
            title="Logout"
            aria-label="Logout"
          >
            <ArrowLeftOnRectangleIcon className="h-5 w-5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
