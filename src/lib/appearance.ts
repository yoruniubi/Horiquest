import { applyTheme } from "../theme";
import { prefs, setTheme } from "./prefs";

const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

function resolved(): "dark" | "light" {
  const mode = prefs.value.theme;
  return mode === "system" ? (darkQuery.matches ? "dark" : "light") : mode;
}

export function syncTheme() {
  applyTheme(resolved());
}

export function setThemeMode(mode: "system" | "dark" | "light") {
  setTheme(mode);
  syncTheme();
}

// 跟随系统时，系统换肤要立刻跟着换
darkQuery.addEventListener("change", () => {
  if (prefs.value.theme === "system") syncTheme();
});
