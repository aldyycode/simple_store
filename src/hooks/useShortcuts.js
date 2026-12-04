import {useEffect} from "react";
import {SHORTCUTS, matchShortcut} from "../config/shortcuts";

/**
 * @param {(target: string) => void} onTrigger
 * @param {() => void} [onHelp]
 */
export function useShortcuts(onTrigger, onHelp) {
  useEffect(() => {
    // ✅ Shortcut hanya aktif di desktop (≥768px)
    if (typeof window === "undefined") return;
    if (window.matchMedia("(max-width: 767px)").matches) return;

    const handler = (e) => {
      const tag = document.activeElement?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        document.activeElement?.isContentEditable
      ) {
        return;
      }

      if (e.key === "?" && !e.altKey && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        onHelp?.();
        return;
      }

      for (const sc of SHORTCUTS) {
        if (matchShortcut(e, sc.keys)) {
          e.preventDefault();
          onTrigger(sc.target);
          return;
        }
      }
    };

    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onTrigger, onHelp]);
}
