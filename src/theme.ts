/**
 * 设计 token 的唯一来源。
 * style.css 只负责把 --hq-* 映射成 shadcn 语义变量，不再重复写字面量。
 */
export const theme = {
  bg: "#0e1013",
  surface: "#15181c",
  surfaceHover: "#1b1f24",
  surfaceActive: "#222930",

  border: "#2e343a",
  borderHover: "#464e57",

  accent: "#8fbacb",
  accentForeground: "#0e1013",

  warning: "#d2a263",
  danger: "#cf5b52",

  text: "#d9dee3",
  textMuted: "#8b939a",
  textDim: "#4e565e",

  fontMono: '"JetBrains Mono", ui-monospace, "Microsoft YaHei UI", "PingFang SC", monospace',
  fontBody: '"Inter", "Microsoft YaHei UI", "PingFang SC", "Noto Sans SC", system-ui, sans-serif',

  radius: "3px",
  // 按钮、输入框这类可点控件比容器更圆一档，2px 的方角按下去太硬
  radiusButton: "6px",
  rowHeight: "56px",
  padding: "12px",
} as const;

const cssVars = {
  "--hq-bg": theme.bg,
  "--hq-surface": theme.surface,
  "--hq-surface-hover": theme.surfaceHover,
  "--hq-surface-active": theme.surfaceActive,
  "--hq-border": theme.border,
  "--hq-border-hover": theme.borderHover,
  "--hq-accent": theme.accent,
  "--hq-accent-foreground": theme.accentForeground,
  "--hq-warning": theme.warning,
  "--hq-danger": theme.danger,
  "--hq-text": theme.text,
  "--hq-text-muted": theme.textMuted,
  "--hq-text-dim": theme.textDim,
  "--hq-font-mono": theme.fontMono,
  "--hq-font-body": theme.fontBody,
  "--hq-radius": theme.radius,
  "--hq-radius-button": theme.radiusButton,
  "--hq-row-height": theme.rowHeight,
  "--hq-padding": theme.padding,
} as const;

export function applyTheme(root: HTMLElement = document.documentElement) {
  for (const [name, value] of Object.entries(cssVars)) root.style.setProperty(name, value);
}
