/**
 * 设计 token 的唯一来源。
 * style.css 只负责把 --hq-* 映射成 shadcn 语义变量，不再重复写字面量。
 */
export type ThemeMode = "system" | "dark" | "light";

type Palette = Record<string, string>;

const dark: Palette = {
  bg: "#0e1013",
  surface: "#15181c",
  "surface-hover": "#1b1f24",
  "surface-active": "#222930",

  border: "#2e343a",
  "border-hover": "#464e57",

  accent: "#8fbacb",
  "accent-foreground": "#0e1013",

  warning: "#d2a263",
  danger: "#cf5b52",

  // 人格识别色：只跟角色走，不替代灰蓝、也不跟暗红抢
  pink: "#e9a0c5",
  "pink-soft": "#cfa9bd",

  text: "#d9dee3",
  "text-muted": "#8b939a",
  "text-dim": "#4e565e",

  "text-shadow": "0 1px 3px rgb(0 0 0 / 0.9), 0 0 12px rgb(0 0 0 / 0.6)",
};

// 浅色取账纸那套：纸白底、墨黑字、朱红报警，和落地页同一套色
const light: Palette = {
  bg: "#f3f2ee",
  surface: "#e9e6de",
  "surface-hover": "#e2ded4",
  "surface-active": "#d7d2c6",

  border: "#d3cfc4",
  "border-hover": "#b0aa9c",

  accent: "#2f6b7d",
  "accent-foreground": "#f3f2ee",

  warning: "#9a6a24",
  danger: "#b5342b",

  pink: "#c4789f",
  "pink-soft": "#b08a9c",

  text: "#16181a",
  "text-muted": "#5c6268",
  "text-dim": "#8d9198",

  "text-shadow": "0 1px 2px rgb(255 255 255 / 0.95), 0 0 14px rgb(255 255 255 / 0.85)",
};

const shape: Palette = {
  "font-mono": '"JetBrains Mono", ui-monospace, "Microsoft YaHei UI", "PingFang SC", monospace',
  "font-body": '"Inter", "Microsoft YaHei UI", "PingFang SC", "Noto Sans SC", system-ui, sans-serif',

  radius: "3px",
  // 按钮、输入框这类可点控件比容器更圆一档，2px 的方角按下去太硬
  "radius-button": "6px",
  "row-height": "56px",
  padding: "12px",
};

export function applyTheme(mode: "dark" | "light" = "dark", root: HTMLElement = document.documentElement) {
  for (const [name, value] of Object.entries({ ...shape, ...(mode === "dark" ? dark : light) })) {
    root.style.setProperty(`--hq-${name}`, value);
  }
  // .dark 只服务 shadcn 的 dark: 变体；颜色本身由 --hq-* 决定
  root.classList.toggle("dark", mode === "dark");
  // 让原生控件（时间选择器、滚动条）跟着换皮
  root.style.colorScheme = mode;
}
