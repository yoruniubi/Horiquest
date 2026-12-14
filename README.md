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
| Always-on-top window | Frameless, transparent, 320×420, collapsible to a 40px title bar that stays see-through until hovered |
| Task list | One row per task, 56px tall, hairline separators, 3px accent bar on the active task |
| Deadline tones | `N days left` (muted) → `≤3 days` (amber) → `due today` (amber) → `N days overdue` (dark red) |
| Completion | 120ms highlight → 8–12 square particles → `CLEAR` banner → row removed, list slides up |
| Combo | `CLEAR ×2`, `CLEAR ×3` within 3s. Not stored, not accumulated |
| Deadline reminder | On launch and daily at a configurable time. Opens with the numbers that hurt: total days owed, tasks late, longest overdue, worst ratio, plus per-task `overdue / planned / ×over / idle`. Never auto-dismisses |
| Persistent pressure | The title bar keeps a dark-red `N late` counter next to the open count, so the debt is visible without opening anything |
| Persistence | One plain JSON file per machine — `store.json` in the OS config dir. No accounts, no network |
| i18n | 简体中文 / English, switchable at runtime |
| System tray | The window lives in the tray: left-click toggles it, the menu offers show/hide and quit. `✕` hides rather than exits. On Linux, AppIndicator delivers no click events, so the menu is the only way in |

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

Releases are built on CI: pushing a `v*.*.*` tag runs `.github/workflows/release.yml`, which builds Windows (msi + nsis), macOS (universal dmg) and Linux (deb + AppImage) and attaches them to a draft release. `workflow_dispatch` builds the same set without touching releases.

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
│   ├── debt.ts                  # overdue debt math (days owed, ratio, idle)
│   ├── prefs.ts                 # UI preferences
│   ├── window.ts                # Tauri window helpers
│   └── highlight.ts             # row pulse highlight
├── i18n/                        # locale files
├── router/                      # hash router
├── assets/fonts/                # bundled Inter + JetBrains Mono
├── theme.ts                     # terminal-slate tokens (single source of truth)
└── style.css                    # token -> shadcn variable mapping, base layer
```

## Theme

`terminal-slate` — terminal greyscale, restrained, low decoration. Every colour lives in `src/theme.ts` as the single source of truth; it injects the `--hq-*` CSS variables before mount, and `src/style.css` only maps them onto shadcn's semantic variables. Components never hardcode colour values. Corners are 3px (`--hq-radius`), scaled to 2/3/5/7px across the Tailwind radii — crisp enough to read as a tool, not as a card.

```css
--hq-bg: #0E1013;       --hq-accent: #8FBACB;    /* accent: active state, completion */
--hq-surface: #15181C;  --hq-warning: #D2A263;   /* warning: deadline approaching only */
--hq-border: #2E343A;   --hq-danger: #CF5B52;    /* danger: overdue only */
--hq-text: #D9DEE3;     --hq-text-muted: #8B939A;
```

Reduced-motion is respected: particles fall back to a simple fade and the `CLEAR` banner loses its movement, but state changes never depend on animation to be readable.

## Data

Tasks, preferences and the locale live in a single plain-text JSON file, written by the Rust side (temp file + rename, so a crash never leaves half a file):

| OS | Path |
| --- | --- |
| Windows | `%APPDATA%\com.frank.horiquest\store.json` |
| macOS | `~/Library/Application Support/com.frank.horiquest/store.json` |
| Linux | `~/.config/com.frank.horiquest/store.json` |

Back up by copying the file, reset by deleting it. The app shows the resolved path under Settings → Task data. Older builds kept everything in `localStorage`; on first launch the file is seeded from it so nothing is lost.

## License

MIT
