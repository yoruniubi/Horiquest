import { invoke, isTauri } from "@tauri-apps/api/core";

export function syncTrayLocale(locale: string) {
  if (!isTauri()) return;
  void invoke("set_tray_locale", { locale }).catch(() => {});
}
