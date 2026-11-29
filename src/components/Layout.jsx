import {useState, useEffect} from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import ShortcutHelp from "./ShortcutHelp";
import {useShortcuts} from "../hooks/useShortcuts";
import {useSettings} from "../context/SettingsContext";
import {useAuth} from "../context/AuthContext";

export default function Layout({children, onShowProfile, onShowSettings}) {
  const {settings} = useSettings();
  const {logout} = useAuth();

  const [collapsed, setCollapsed] = useState(settings.sidebarDefaultCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [pageTitle, setPageTitle] = useState("Dashboard");
  const [helpOpen, setHelpOpen] = useState(false);

  // Sync sidebar default
  useEffect(() => {
    setCollapsed(settings.sidebarDefaultCollapsed);
  }, [settings.sidebarDefaultCollapsed]);

  // Auto logout idle
  useEffect(() => {
    const minutes = settings.autoLogoutMinutes;
    if (!minutes || minutes <= 0) return;

    let timer;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(() => logout(), minutes * 60 * 1000);
    };

    const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];
    events.forEach((ev) => window.addEventListener(ev, reset));
    reset();

    return () => {
      clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, reset));
    };
  }, [settings.autoLogoutMinutes, logout]);

  const navigate = (labelOrKey) => {
    setActiveMenu(labelOrKey);
    setPageTitle(labelOrKey);
    setMobileOpen(false);
  };

  const handleMenuClick = (item) => navigate(item.key);

  useShortcuts(navigate, () => setHelpOpen(true));

  return (
    <div className="flex h-screen overflow-hidden bg-white dark:bg-slate-950">
      <div
        onClick={() => setMobileOpen(false)}
        className={`fixed inset-0 z-30 bg-ink/30 dark:bg-black/60 backdrop-blur-sm transition-opacity md:hidden
          ${mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
      />

      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        activeMenu={activeMenu}
        onMenuClick={handleMenuClick}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex flex-1 flex-col min-w-0">
        <Header
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((v) => !v)}
          onOpenMobile={() => setMobileOpen(true)}
          pageTitle={pageTitle}
          onShowHelp={() => setHelpOpen(true)}
          onShowProfile={onShowProfile}
          onShowSettings={onShowSettings}
        />

        <main className="flex-1 overflow-y-auto bg-white dark:bg-slate-950">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
            {typeof children === "function"
              ? children(pageTitle, navigate)
              : children}
          </div>
        </main>
      </div>

      <ShortcutHelp open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
