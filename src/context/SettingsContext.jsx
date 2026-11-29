import {createContext, useContext, useEffect, useState} from "react";

const SettingsContext = createContext(null);
const STORAGE_KEY = "app_settings";

const DEFAULT_SETTINGS = {
  accentColor: "ink",
  sidebarDefaultCollapsed: false,
  fontSize: "md",
  compactMode: false,
  soundNotifications: true,
  autoLogoutMinutes: 30,
  language: "id",
  itemsPerPage: 10,
};

export function SettingsProvider({children}) {
  const [settings, setSettings] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return {...DEFAULT_SETTINGS, ...JSON.parse(raw)};
    } catch (_) {}
    return DEFAULT_SETTINGS;
  });

  // Simpan ke localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  // Apply ke <html> attribute
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-accent", settings.accentColor);
    root.setAttribute("data-font-size", settings.fontSize);
    root.setAttribute("data-compact", settings.compactMode ? "true" : "false");
  }, [settings.accentColor, settings.fontSize, settings.compactMode]);

  const updateSetting = (key, value) => {
    setSettings((prev) => ({...prev, [key]: value}));
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
  };

  return (
    <SettingsContext.Provider
      value={{settings, updateSetting, resetSettings, DEFAULT_SETTINGS}}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => {
  const ctx = useContext(SettingsContext);
  if (!ctx)
    throw new Error("useSettings harus dipakai di dalam <SettingsProvider>");
  return ctx;
};
