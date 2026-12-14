import { createI18n } from "vue-i18n";
import { watch } from "vue";
import { getItem, setItem } from "@/lib/storage";
import { syncTrayLocale } from "@/lib/tray";
import zhCN from "./locales/zh-CN";
import en from "./locales/en";

export type AppLocale = "zh-CN" | "en";

const STORAGE_KEY = "horiquest_locale";

function detectLocale(): AppLocale {
  const saved = getItem(STORAGE_KEY);
  if (saved === "zh-CN" || saved === "en") return saved;
  const browser = (navigator.language || "").toLowerCase();
  return browser.startsWith("zh") ? "zh-CN" : "en";
}

const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: "zh-CN",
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
    setItem(STORAGE_KEY, next);
    document.documentElement.lang = next;
    syncTrayLocale(next);
  },
);

export function initLocale() {
  i18n.global.locale.value = detectLocale();
  document.documentElement.lang = currentLocale();
  syncTrayLocale(currentLocale());
}

export default i18n;
