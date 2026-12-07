import {useEffect, useRef, useState} from "react";
import {
  Bars3Icon,
  BellIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  SunIcon,
  MoonIcon,
  QuestionMarkCircleIcon,
  ArrowTopRightOnSquareIcon,
} from "@heroicons/react/24/outline";
import {useTheme} from "../context/ThemeContext";
import {useAuth} from "../context/AuthContext";
import AdminAvatar from "./AdminAvatar";

export default function Header({
  collapsed,
  onToggleCollapse,
  onOpenMobile,
  pageTitle,
  onShowHelp,
  onShowProfile,
  onShowSettings,
}) {
  const [openNotif, setOpenNotif] = useState(false);
  const [openProfile, setOpenProfile] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const {theme, toggleTheme} = useTheme();
  const {admin, logout} = useAuth();

  useEffect(() => {
    const onClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target))
        setOpenNotif(false);
      if (profileRef.current && !profileRef.current.contains(e.target))
        setOpenProfile(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const goToShop = () => {
    window.location.hash = "#/shop";
  };

  return (
    <header?
      className="sticky top-0 z-20 flex h-14 md:h-16 items-center justify-between
      border-b border-line bg-surface/80 backdrop-blur px-3 sm:px-4 md:px-6
      dark:bg-slate-900/80 dark:border-slate-800"
    >
      {/* Kiri */}
      <div className="flex items-center gap-2 md:gap-3 min-w-0">
        <button
          onClick={onOpenMobile}
          className="md:hidden rounded-md p-2 text-muted hover:bg-line hover:text-ink
            dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          aria-label="Buka sidebar"
        >
          <Bars3Icon className="h-5 w-5" />
        </button>

        <button
          onClick={onToggleCollapse}
          className="hidden md:inline-flex rounded-md p-2 text-muted hover:bg-line hover:text-ink
            dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          aria-label="Collapse sidebar"
        >
          <ChevronLeftIcon
            className={`h-5 w-5 transition-transform duration-300 ${
              collapsed ? "rotate-180" : ""
            }`}
          />
        </button>

        <div className="min-w-0">
          <p className="text-[10px] md:text-xs text-muted leading-tight dark:text-slate-400 truncate">
            Admin / {pageTitle}
          </p>
          <h1 className="truncate text-sm md:text-base font-semibold text-ink leading-tight dark:text-white">
            {pageTitle}
          </h1>
        </div>
      </div>

      {/* Kanan */}
      <div className="flex items-center gap-1 md:gap-2 shrink-0">
        {/* ✅ Tombol Lihat Toko — desktop */}
        <button
          onClick={goToShop}
          className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-accent/30
            bg-accent-soft px-3 py-1.5 text-xs font-medium text-accent
            hover:bg-accent hover:text-white transition-colors"
          title="Buka toko di tab yang sama"
        >
          <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5" />
          Lihat Toko
        </button>

        {/* ✅ Tombol Lihat Toko — mobile (ikon saja) */}
        <button
          onClick={goToShop}
          className="md:hidden inline-flex items-center justify-center rounded-md p-2
            text-accent bg-accent-soft hover:bg-accent hover:text-white transition-colors"
          title="Lihat Toko"
          aria-label="Lihat Toko"
        >
          <ArrowTopRightOnSquareIcon className="h-5 w-5" />
        </button>

        {/* Bantuan shortcut — hanya desktop */}
        <button
          onClick={onShowHelp}
          className="hidden md:inline-flex rounded-md p-2 text-muted hover:bg-line hover:text-ink transition
            dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          aria-label="Bantuan shortcut"
          title="Shortcut keyboard (?)"
        >
          <QuestionMarkCircleIcon className="h-5 w-5" />
        </button>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="rounded-md p-1.5 md:p-2 text-muted hover:bg-line hover:text-ink transition
            dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          aria-label="Toggle tema"
          title={theme === "dark" ? "Mode terang" : "Mode gelap"}
        >
          {theme === "dark" ? (
            <SunIcon className="h-5 w-5" />
          ) : (
            <MoonIcon className="h-5 w-5" />
          )}
        </button>

        {/* Notifikasi */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => {
              setOpenNotif((v) => !v);
              setOpenProfile(false);
            }}
            className="relative rounded-md p-1.5 md:p-2 text-muted hover:bg-line hover:text-ink
              dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            aria-label="Notifikasi"
          >
            <BellIcon className="h-5 w-5" />
            <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-surface dark:ring-slate-900" />
          </button>

          <div
            className={`absolute right-0 mt-2 w-[calc(100vw-1.5rem)] max-w-xs sm:w-72 origin-top-right rounded-xl border border-line
              bg-white shadow-lg transition-all duration-150
              dark:bg-slate-900 dark:border-slate-800
              ${
                openNotif
                  ? "opacity-100 scale-100 pointer-events-auto"
                  : "opacity-0 scale-95 pointer-events-none"
              }`}
          >
            <div
              className="border-b border-line px-4 py-3 text-sm font-semibold text-ink
              dark:border-slate-800 dark:text-white"
            >
              Notifikasi
            </div>
            <div className="px-4 py-8 text-center text-sm text-muted dark:text-slate-400">
              Belum ada notifikasi.
            </div>
          </div>
        </div>

        {/* Profil */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => {
              setOpenProfile((v) => !v);
              setOpenNotif(false);
            }}
            className="flex items-center gap-1 md:gap-2 rounded-full pl-1 pr-1 md:pr-2 py-1 hover:bg-line
              dark:hover:bg-slate-800"
            aria-label="Menu profil"
          >
            <AdminAvatar admin={admin} size="sm" />
            <ChevronDownIcon className="hidden md:block h-4 w-4 text-muted dark:text-slate-400" />
          </button>

          <div
            className={`absolute right-0 mt-2 w-[calc(100vw-1.5rem)] max-w-xs sm:w-56 origin-top-right rounded-xl border border-line
              bg-white shadow-lg transition-all duration-150
              dark:bg-slate-900 dark:border-slate-800
              ${
                openProfile
                  ? "opacity-100 scale-100 pointer-events-auto"
                  : "opacity-0 scale-95 pointer-events-none"
              }`}
          >
            <div className="flex items-center gap-2 px-4 py-3 border-b border-line dark:border-slate-800">
              <AdminAvatar admin={admin} size="md" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink dark:text-white truncate">
                  {admin?.username || "Admin"}
                </p>
                <p className="text-xs text-muted truncate dark:text-slate-400">
                  {admin?.email || "-"}
                </p>
              </div>
            </div>
            <ul className="py-1 text-sm text-muted dark:text-slate-400">
              <li>
                <button
                  onClick={() => {
                    setOpenProfile(false);
                    onShowProfile?.();
                  }}
                  className="w-full px-4 py-2 text-left hover:bg-surface hover:text-ink
                    dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  Profile
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setOpenProfile(false);
                    onShowSettings?.();
                  }}
                  className="w-full px-4 py-2 text-left hover:bg-surface hover:text-ink
                    dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  Settings
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    setOpenProfile(false);
                    goToShop();
                  }}
                  className="w-full px-4 py-2 text-left hover:bg-surface hover:text-ink
                    md:hidden dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  Lihat Toko
                </button>
              </li>
              <li>
                <button
                  onClick={logout}
                  className="w-full px-4 py-2 text-left text-rose-600 hover:bg-rose-50
                    dark:text-rose-400 dark:hover:bg-rose-500/10"
                >
                  Logout
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </header?\>
  );
}
