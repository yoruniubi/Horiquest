<div align="center">
  <img src="public/logo.png" width="96" alt="Horiquest" />

# Horiquest

**A task HUD that sits in the corner of your screen and refuses to look away.**

[English](README.md) · [简体中文](README.zh-CN.md)

</div>

---

## What it is

Horiquest is a task HUD pinned to a corner of your desktop, not a task manager you can conveniently ignore.

It never encourages you. It never rewards you with points, levels or streaks. It never lets you quietly delete an unfinished task. Pressure comes from plain text; reward comes from a task being destroyed.

```
┌──────────────────────────────────┐
│ HORIQUEST            3 open [—][×]│
├──────────────────────────────────┤
│  ● 高数真题 第3章         剩 6 天 │
│  │ [进行中]              [完成]  │
│  ├───────────────────────────────│
│  ○ 英语阅读 2篇          剩 12 天 │
│    [开始]                [完成]  │
│  ├───────────────────────────────│
│  ○ 整理错题            已逾期 2 天│
│    [开始]                [完成]  │
├──────────────────────────────────┤
│ + 新任务                          │
└──────────────────────────────────┘
```

## Design tenets

- **Zero numbers** — no XP, coins, levels, progress bars or achievements.
- **Zero lockout** — it never blocks you from browsing, listening to music or opening other apps.
- **One state machine** — `pending → active → done`. There is no fourth state.
- **No delete, no undo** — a task can only be completed. That is the whole point.

Multiple tasks may be `active` at the same time. Single-tasking is not enforced.

## Features

| | |
|---|---|
| Always-on-top window | Frameless, transparent, 320×420, collapsible to a 40px title bar |
| Task list | One rounded row per task, 56px tall, no dividers |
| Deadline tones | `N days left` (muted) → `≤3 days` (amber) → `due today` (amber) → `N days overdue` (dark red) |
| Completion | 120ms highlight → 8–12 square particles → `CLEAR` banner → row removed, list slides up |
| Combo | `CLEAR ×2`, `CLEAR ×3` within 3s. Not stored, not accumulated |
| Deadline reminder | Checks on launch and daily at a configurable time. Up to 3 most urgent tasks. Never auto-dismisses |
| Persistence | Everything stays in `localStorage` on this device. No accounts, no network |
| i18n | 简体中文 / English, switchable at runtime |
| System tray | The window lives in the tray: left-click toggles it, the menu offers show/hide and quit. `✕` hides rather than exits |

## Deliberately not included

Priority, categories, tags, subtasks, search, sorting, statistics, achievements, theme switching, accounts, cloud sync, screen lockout, pomodoro, white noise.

## Tech stack

Tauri 2 · Vue 3 · TypeScript · Vite · Tailwind CSS v4 · shadcn-vue (reka-ui) · vue-router · vue-i18n

Fonts are bundled, not loaded from a CDN: [Inter](https://github.com/rsms/inter) for body text and [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) for numerals and the titlebar. Both are SIL OFL 1.1 — see `public/fonts/LICENSE.txt`. CJK text falls back to the system UI font (Microsoft YaHei UI on Windows, PingFang SC on macOS), since shipping a full CJK typeface would dwarf the rest of the bundle.

## Getting started

```bash
npm install
npm run tauri dev      # full desktop app
npm run dev            # browser only, window APIs are no-ops
```

Build:

```bash
npm run tauri build
```

## Project structure

```
src/
├── App.vue                      # window chrome: title bar, collapse, close
├── pages/
│   ├── Todolist.vue             # main HUD
│   └── Setting.vue              # language, deadline check time
├── components/
│   ├── TaskRow.vue              # one task row
│   ├── CreateTaskDialog.vue     # new task
│   ├── PressureDialog.vue       # deadline reminder
│   ├── ClearBanner.vue          # CLEAR / CLEAR ×N
│   ├── ParticleBurst.vue        # completion particles
│   └── ui/                      # shadcn-vue components
├── lib/
│   ├── tasks.ts                 # state machine, deadline math, persistence
│   ├── ddl.ts                   # deadline label formatting
│   ├── prefs.ts                 # UI preferences
│   ├── window.ts                # Tauri window helpers
│   └── highlight.ts             # row pulse highlight
├── i18n/                        # locale files
├── router/                      # hash router
├── assets/fonts/                # bundled Inter + JetBrains Mono
└── style.css                    # terminal-slate theme tokens
```

## Theme

`terminal-slate` — terminal greyscale, restrained, low decoration. All colours live as `--hq-*` CSS variables in `src/style.css`; components never hardcode colour values. Corners are 6px (`--hq-radius`), scaled to 4/6/8/10px across the Tailwind radii.

```css
--hq-bg: #101215;       --hq-accent: #7FA8B8;    /* accent: active state, completion */
--hq-surface: #171A1E;  --hq-warning: #C89A5B;   /* warning: deadline approaching only */
--hq-border: #2A2E33;   --hq-danger: #C4554D;    /* danger: overdue only */
--hq-text: #C9CDD2;     --hq-text-muted: #6B7076;
```

Reduced-motion is respected: particles fall back to a simple fade and the `CLEAR` banner loses its movement, but state changes never depend on animation to be readable.

## License

MIT
