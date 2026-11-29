import {useSettings} from "../context/SettingsContext";
import Swal from "sweetalert2";
import {
  ArrowPathIcon,
  PaintBrushIcon,
  AdjustmentsHorizontalIcon,
  SpeakerWaveIcon,
  ClockIcon,
  LanguageIcon,
  TableCellsIcon,
  ArrowLeftIcon,
} from "@heroicons/react/24/outline";

const ACCENT_OPTIONS = [
  {value: "ink", label: "Hitam", color: "#0F172A"},
  {value: "emerald", label: "Emerald", color: "#10B981"},
  {value: "sky", label: "Sky", color: "#0EA5E9"},
  {value: "rose", label: "Rose", color: "#F43F5E"},
  {value: "amber", label: "Amber", color: "#F59E0B"},
];

const FONT_SIZES = [
  {value: "sm", label: "Kecil"},
  {value: "md", label: "Sedang"},
  {value: "lg", label: "Besar"},
];

const LANGUAGES = [
  {value: "id", label: "Bahasa Indonesia"},
  {value: "en", label: "English"},
];

const ITEMS_PER_PAGE = [10, 25, 50, 100];

const AUTO_LOGOUT_OPTIONS = [
  {value: 0, label: "Nonaktif"},
  {value: 5, label: "5 menit"},
  {value: 15, label: "15 menit"},
  {value: 30, label: "30 menit"},
  {value: 60, label: "1 jam"},
];

export default function Settings({onBack}) {
  const {settings, updateSetting, resetSettings} = useSettings();

  const isDark = () => document.documentElement.classList.contains("dark");
  const swalTheme = {
    background: isDark() ? "#0f172a" : "#ffffff",
    color: isDark() ? "#E5E7EB" : "#0F172A",
    customClass: {popup: "rounded-2xl"},
  };

  const handleReset = async () => {
    const confirm = await Swal.fire({
      title: "Reset semua pengaturan?",
      text: "Semua preferensi akan dikembalikan ke default.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, reset",
      cancelButtonText: "Batal",
      confirmButtonColor: "#DC2626",
      cancelButtonColor: isDark() ? "#334155" : "#E2E8F0",
      ...swalTheme,
    });
    if (confirm.isConfirmed) {
      resetSettings();
      Swal.fire({
        icon: "success",
        title: "Berhasil direset",
        timer: 1200,
        showConfirmButton: false,
        ...swalTheme,
      });
    }
  };

  return (
    <section className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="rounded-md p-2 text-muted hover:bg-line hover:text-ink
            dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </button>
        <div>
          <h2 className="text-xl font-semibold text-ink dark:text-white">
            Settings
          </h2>
          <p className="text-sm text-muted dark:text-slate-400">
            Sesuaikan tampilan & perilaku panel admin.
          </p>
        </div>
      </div>

      {/* Tampilan */}
      <div className="rounded-2xl border border-line bg-white p-6 dark:bg-slate-900 dark:border-slate-800 space-y-5">
        <SectionHeader
          icon={<PaintBrushIcon className="h-4 w-4" />}
          title="Tampilan"
        />

        <div>
          <Label>Warna Aksen</Label>
          <div className="mt-2 flex flex-wrap gap-2">
            {ACCENT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => updateSetting("accentColor", opt.value)}
                className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition
                  ${
                    settings.accentColor === opt.value
                      ? "border-ink bg-surface text-ink dark:border-white dark:bg-slate-800 dark:text-white"
                      : "border-line text-muted hover:bg-surface dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
              >
                <span
                  className="h-3 w-3 rounded-full"
                  style={{background: opt.color}}
                />
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label>Ukuran Font</Label>
          <div className="mt-2 flex gap-2">
            {FONT_SIZES.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => updateSetting("fontSize", opt.value)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition
                  ${
                    settings.fontSize === opt.value
                      ? "border-ink bg-surface text-ink dark:border-white dark:bg-slate-800 dark:text-white"
                      : "border-line text-muted hover:bg-surface dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <ToggleRow
          label="Sidebar Tertutup (default)"
          description="Sidebar collapsed saat pertama dibuka."
          checked={settings.sidebarDefaultCollapsed}
          onChange={(v) => updateSetting("sidebarDefaultCollapsed", v)}
        />

        <ToggleRow
          label="Compact Mode"
          description="Padding lebih kecil untuk tabel & card."
          checked={settings.compactMode}
          onChange={(v) => updateSetting("compactMode", v)}
        />
      </div>

      {/* Perilaku */}
      <div className="rounded-2xl border border-line bg-white p-6 dark:bg-slate-900 dark:border-slate-800 space-y-5">
        <SectionHeader
          icon={<AdjustmentsHorizontalIcon className="h-4 w-4" />}
          title="Perilaku"
        />

        <ToggleRow
          icon={<SpeakerWaveIcon className="h-4 w-4" />}
          label="Suara Notifikasi"
          description="Mainkan suara saat ada notifikasi baru."
          checked={settings.soundNotifications}
          onChange={(v) => updateSetting("soundNotifications", v)}
        />

        <div>
          <Label icon={<ClockIcon className="h-3.5 w-3.5" />}>
            Auto Logout
          </Label>
          <p className="text-xs text-muted dark:text-slate-400 mb-2">
            Otomatis logout setelah tidak aktif.
          </p>
          <select
            value={settings.autoLogoutMinutes}
            onChange={(e) =>
              updateSetting("autoLogoutMinutes", Number(e.target.value))
            }
            className="w-full max-w-xs rounded-lg border border-line bg-white px-3 py-2 text-sm
              text-ink focus:outline-none focus:ring-2 focus:ring-ink/20
              dark:bg-slate-800 dark:border-slate-700 dark:text-white"
          >
            {AUTO_LOGOUT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <Label icon={<LanguageIcon className="h-3.5 w-3.5" />}>Bahasa</Label>
          <select
            value={settings.language}
            onChange={(e) => updateSetting("language", e.target.value)}
            className="mt-1 w-full max-w-xs rounded-lg border border-line bg-white px-3 py-2 text-sm
              text-ink focus:outline-none focus:ring-2 focus:ring-ink/20
              dark:bg-slate-800 dark:border-slate-700 dark:text-white"
          >
            {LANGUAGES.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <Label icon={<TableCellsIcon className="h-3.5 w-3.5" />}>
            Item per Halaman
          </Label>
          <div className="mt-2 flex gap-2">
            {ITEMS_PER_PAGE.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => updateSetting("itemsPerPage", n)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition
                  ${
                    settings.itemsPerPage === n
                      ? "border-ink bg-surface text-ink dark:border-white dark:bg-slate-800 dark:text-white"
                      : "border-line text-muted hover:bg-surface dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 dark:border-rose-500/30 dark:bg-rose-500/10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">
              Reset Pengaturan
            </p>
            <p className="text-xs text-rose-600/80 dark:text-rose-400/80">
              Kembalikan semua preferensi ke default.
            </p>
          </div>
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-lg border border-rose-300 bg-white px-3 py-2 text-sm font-medium text-rose-600
              hover:bg-rose-100 dark:border-rose-500/40 dark:bg-transparent dark:text-rose-400 dark:hover:bg-rose-500/20"
          >
            <ArrowPathIcon className="h-4 w-4" />
            Reset
          </button>
        </div>
      </div>
    </section>
  );
}

function SectionHeader({icon, title}) {
  return (
    <div className="flex items-center gap-2 border-b border-line pb-3 dark:border-slate-800">
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent-soft text-accent">
        {icon}
      </span>
      <h3 className="text-sm font-semibold text-ink dark:text-white">
        {title}
      </h3>
    </div>
  );
}

function Label({children, icon}) {
  return (
    <div className="flex items-center gap-1.5 text-sm font-medium text-ink dark:text-white">
      {icon}
      {children}
    </div>
  );
}

function ToggleRow({label, description, checked, onChange}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm font-medium text-ink dark:text-white">{label}</p>
        {description && (
          <p className="text-xs text-muted dark:text-slate-400">
            {description}
          </p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition
          ${checked ? "bg-accent" : "bg-line dark:bg-slate-700"}`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition
            dark:bg-slate-900
            ${checked ? "translate-x-6" : "translate-x-1"}`}
        />
      </button>
    </div>
  );
}
