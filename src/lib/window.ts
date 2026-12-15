import { invoke, isTauri } from "@tauri-apps/api/core";
import { LogicalSize } from "@tauri-apps/api/dpi";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { flushNow } from "./storage";

export const WINDOW = {
  width: 320,
  expandedHeight: 420,
  collapsedHeight: 40,
  minWidth: 280,
  minHeight: 200,
} as const;

const inTauri = isTauri();

export async function applyCollapsed(collapsed: boolean) {
  if (!inTauri) return;
  const win = getCurrentWindow();
  // 折叠态只有 40px，比 minHeight(200) 小，需临时放宽约束再复原
  await win.setMinSize(
    new LogicalSize(WINDOW.minWidth, collapsed ? WINDOW.collapsedHeight : WINDOW.minHeight),
  );
  await win.setSize(
    new LogicalSize(WINDOW.width, collapsed ? WINDOW.collapsedHeight : WINDOW.expandedHeight),
  );
}

export async function hideWindow() {
  if (!inTauri) return;
  await getCurrentWindow().hide();
}

export async function quitApp() {
  // 先落盘再退：store 是 200ms 防抖写的，直接 exit 可能丢掉最后一次改动
  await flushNow();
  if (inTauri) await invoke("quit_app");
}
