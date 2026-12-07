import {useState, useEffect} from "react";
import {
  ShoppingBagIcon,
  MagnifyingGlassIcon,
  Bars3Icon,
  XMarkIcon,
  SunIcon,
  MoonIcon,
} from "@heroicons/react/24/outline";
import {useTheme} from "../../context/ThemeContext";

export default function Navbar({navigate, currentPage}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const {theme, toggleTheme} = useTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    {label: "Beranda", path: "#/shop", key: "home"},
    {label: "Katalog", path: "#/shop/catalog", key: "catalog"},
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300
        ${
          scrolled
            ? "bg-white/90 dark:bg-slate-950/90 backdrop-blur border-b border-line dark:border-slate-800 shadow-sm"
            : "bg-transparent"
        }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <button
            onClick={() => navigate("#/shop")}
            className="flex items-center gap-2"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-sm font-bold">
              S
            </div>
            <span className="text-base font-bold tracking-tight text-ink dark:text-white">
              Simple<span className="text-accent">Store</span>
            </span>
          </button>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-8">
            {links.map((l) => (
              <button
                key={l.key}
                onClick={() => navigate(l.path)}
                className={`text-sm font-medium transition-colors
                  ${
                    currentPage === l.key
                      ? "text-accent"
                      : "text-muted hover:text-ink dark:text-slate-400 dark:hover:text-white"
                  }`}
              >
                {l.label}
              </button>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={toggleTheme}
              className="rounded-md p-2 text-muted hover:bg-line hover:text-ink dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              aria-label="Toggle tema"
            >
              {theme === "dark" ? (
                <SunIcon className="h-5 w-5" />
              ) : (
                <MoonIcon className="h-5 w-5" />
              )}
            </button>
            <button
              className="rounded-md p-2 text-muted hover:bg-line hover:text-ink dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              aria-label="Cari"
            >
              <MagnifyingGlassIcon className="h-5 w-5" />
            </button>
            <button
              className="relative rounded-md p-2 text-muted hover:bg-line hover:text-ink dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              aria-label="Keranjang"
            >
              <ShoppingBagIcon className="h-5 w-5" />
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
                0
              </span>
            </button>
            <button
              onClick={() => setOpen((v) => !v)}
              className="md:hidden rounded-md p-2 text-muted hover:bg-line dark:text-slate-400 dark:hover:bg-slate-800"
              aria-label="Menu"
            >
              {open ? (
                <XMarkIcon className="h-5 w-5" />
              ) : (
                <Bars3Icon className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-line dark:border-slate-800 bg-white dark:bg-slate-950">
          <div className="px-4 py-3 space-y-1">
            {links.map((l) => (
              <button
                key={l.key}
                onClick={() => {
                  navigate(l.path);
                  setOpen(false);
                }}
                className={`block w-full rounded-lg px-3 py-2 text-left text-sm font-medium
                  ${
                    currentPage === l.key
                      ? "bg-surface text-accent dark:bg-slate-800"
                      : "text-muted hover:bg-surface dark:text-slate-400 dark:hover:bg-slate-800"
                  }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
