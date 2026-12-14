import { createI18n } from "vue-i18n";
import { watch } from "vue";
import { syncTrayLocale } from "@/lib/tray";
import zhCN from "./locales/zh-CN";
import en from "./locales/en";

export type AppLocale = "zh-CN" | "en";

const STORAGE_KEY = "horiquest_locale";

export function getInitialLocale(): AppLocale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "zh-CN" || saved === "en") return saved;
  } catch {
    // ignore
  }
  const browser = (navigator.language || "").toLowerCase();
  return browser.startsWith("zh") ? "zh-CN" : "en";
}

const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: getInitialLocale(),
  fallbackLocale: "zh-CN",
  messages: {
    "zh-CN": zhCN,
    en,
  },
});

export function currentLocale(): AppLocale {
  return i18n.global.locale.value as AppLocale;
}

export function setLocale(locale: AppLocale) {
  i18n.global.locale.value = locale;
}

watch(
  () => i18n.global.locale.value,
  (locale) => {
    const next = locale as AppLocale;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
    document.documentElement.lang = next;
    syncTrayLocale(next);
  },
  { immediate: true },
);

export default i18n;
