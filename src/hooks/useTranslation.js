import {useSettings} from "../context/SettingsContext";
import {translations} from "../utils/translations";

export function useTranslation() {
  const {settings} = useSettings();
  const lang = settings.language || "id";
  const t = (key) => translations[lang]?.[key] ?? key;
  return {t, lang};
}
