<div align="center">
  <img src="public/logo.png" width="96" alt="Horiquest" />

# Horiquest

**A to-do HUD manager with a personality of its own — pinned to a corner of the screen, it praises you when you finish and needles you when you are late.**

[English](README.en.md) · [简体中文](README.md)

![Tauri](https://img.shields.io/badge/Tauri-2-8fbacb?labelColor=15181c&logo=tauri&logoColor=white)
![Vue](https://img.shields.io/badge/Vue-3-8fbacb?labelColor=15181c&logo=vuedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-8fbacb?labelColor=15181c&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-8fbacb?labelColor=15181c&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-8fbacb?labelColor=15181c&logo=tailwindcss&logoColor=white)

</div>

## What it is

Most to-do apps are either cumbersome to operate or too weak at reminding; once the number of tasks grows, the list quickly spirals out of control. Introducing a full project-management suite for a handful of items is a disproportionate cost.

Hence Horiquest: **a to-do HUD manager with a personality of its own**. It is pinned to a corner of the desktop and stays within your field of view — not the sort of task manager that can be closed and thereafter disregarded. Its personality is the point — a mesugaki, a big sister: finish a task on time and she says something for it (voiced); run overdue and she needles you until you move. If the voice gets to be too much you can switch it off. Tune it however you like.

It never cheers you on. There are no points, levels or badges, and no unfinished task gets to vanish quietly either. Any task can be asked one question — does this still stand? — and the only answers are keep going, discard it (it never should have been written down, so it goes, and nothing is recorded) or give it up (the debt is frozen where it stands and stays in the ledger for good); anything idle for more than seven days gets asked one at a time. Pressure comes from plain text, from a voice that answers back, and from an account you cannot avoid. You get two things back: the moment a task is destroyed, and the count of clean days that grows by one for every day you owe nothing — there is no check-in button; the only way to raise it is to not be in debt.

## Screenshots

| Task list | Overdue warning | Settle |
| --- | --- | --- |
| <img src="docs/screenshots/list.png" width="270" alt="Task list: grouped by kind, deadline and idle count on one small line under the title, today's finished run faded, settle button at the bottom"> | <img src="docs/screenshots/pressure.png" width="270" alt="Overdue warning: days owed, tasks late, longest overdue, worst ratio"> | <img src="docs/screenshots/settle.png" width="270" alt="Settle: the ⋯ at the end of a row asks the question — keep going, discard or give up"> |

| Completion | Settled | Her aside |
| --- | --- | --- |
| <img src="docs/screenshots/clear.png" width="270" alt="Completion: CLEAR and N days paid off, with the list area covered by a flat scrim"> | <img src="docs/screenshots/settled.png" width="270" alt="Settled: clearing the last open overdue task turns the banner into an accent SETTLED"> | <img src="docs/screenshots/aside.png" width="270" alt="Her aside: with nothing owed, a small dialog with her line, the tasks involved and a dismiss button"> |

| Ledger | Nothing owed | Reminder settings |
| --- | --- | --- |
| <img src="docs/screenshots/ledger.png" width="270" alt="Ledger: current debt, seven-day change and the 30-day debt curve"> | <img src="docs/screenshots/clean.png" width="270" alt="Nothing owed: the ledger shows days clean and the best run"> | <img src="docs/screenshots/remind.png" width="270" alt="Reminder settings: the switch, the hour of the day, the tone, the sound"> |

## Design tenets

- **Zero numbers** — no XP, coins, levels, progress bars or achievements. Two figures exist: the debt, and the count of days you have owed nothing. Neither has a check-in button; the only way to improve either is to pay the debt down.
- **Zero lockout** — it never blocks you from browsing, listening to music or opening other apps.
- **Deleting is a signature** — there is no off-hand delete key. A task disappears one way only: answer "does this still stand?" with discard or give up.
- **Giving up does not settle the debt** — it only freezes it at today's figure. The number never gets prettier.
- **Pink belongs to her** — grey-blue tracks task state, dark red tracks overdue, and pink only marks that the character is on stage: the face in the header, the face before a line, the dialog she speaks from. Pick "shut up" and pink leaves the page.
- **A persona is not a skin** — the mesugaki and the big sister are not one line re-tongued: one needles and dares, the other asks whether you are stuck. Same event, two ways of pushing, and not even the same moments of speaking.

A task has only two states: open and done. There is no `active`, and single-tasking is not enforced; seven days of idleness triggers the question.

## Why it works

Horiquest is not a reminder. It is a device for getting unfinished work out of your head. Zeigarnik (1927) found that interrupted tasks stay more active in memory than completed ones. Masicampo and Baumeister (2011) found the release valve: writing a specific plan for an unfinished goal removes the intrusive thoughts and the measurable cognitive cost, **even though the goal is still unfinished.** What the brain asks for is not completion. It is a schedule.

That one result explains most of what this app does, and most of what it refuses to do.

| Decision | Mechanism | Evidence |
| --- | --- | --- |
| Sits in a corner, never takes focus | Peripheral displays carry information without demanding an attention shift; the goal is awareness, not notification | Matthews et al. 2004; Pousman & Stasko 2006 |
| Blocks nothing, ever | The overwhelming majority of digital self-control tools block or remove the distraction; that only engages the impulsive system and trains no reflective self-regulation | Lyngs et al. 2019 |
| No points, levels or badges | Points and leaderboards raise output but not intrinsic motivation; expected tangible rewards undercut motivation for tasks that are already interesting. The clean-day count is not a reward — it only records how long the debt has been zero, and there is no way to check in | Mekler et al. 2017; Deci et al. 1999 |
| Every task must carry a deadline | A goal is a reference point; below it you are in the domain of loss, and losses weigh more than equal gains | Heath et al. 1999; Kahneman & Tversky 1979 |
| Seven days idle forces a settlement | A task that never moves occupies attention and produces no action | Zeigarnik 1927; Ariely & Wertenbroch 2002 |
| Giving up freezes the debt into the ledger | Owning a debt has to cost something. A task that genuinely should never have existed has its own unrecorded exit — discard — and the two must not be blurred | Kahneman & Tversky 1979; Ariely & Wertenbroch 2002 |
| The bar reports how many tasks are left | Attention goes to the smaller of two sides, accumulated versus remaining, so the frame should follow the smaller side | Koo & Fishbach 2012 |
| At zero the bar shows `ALL CLEAR` alone | Same slot, framed as what is left to go, so zero reads as progress rather than as blank | Koo & Fishbach 2012 |

<details>
<summary>References</summary>

1. ZEIGARNIK B. Über das Behalten von erledigten und unerledigten Handlungen[J]. Psychologische Forschung, 1927, 9(1): 1-85.
2. MASICAMPO E J, BAUMEISTER R F. Consider it done! Plan making can eliminate the cognitive effects of unfulfilled goals[J]. Journal of Personality and Social Psychology, 2011, 101(4): 667-683.
3. MATTHEWS T, DEY A K, MANKOFF J, et al. A toolkit for managing user attention in peripheral displays[C]//UIST '04. New York: ACM, 2004: 247-256.
4. POUSMAN Z, STASKO J. A taxonomy of ambient information systems: four patterns of design[C]//AVI '06. New York: ACM, 2006: 67-74.
5. LYNGS U, LUKOFF K, SLOVAK P, et al. Self-control in cyberspace: applying dual systems theory to a review of digital self-control tools[C]//CHI '19. New York: ACM, 2019.
6. MEKLER E D, BRÜHLMANN F, TUCH A N, et al. Towards understanding the effects of individual gamification elements on intrinsic motivation and performance[J]. Computers in Human Behavior, 2017, 71: 525-534.
7. DECI L, KOESTNER R, RYAN R M. A meta-analytic review of experiments examining the effects of extrinsic rewards on intrinsic motivation[J]. Psychological Bulletin, 1999, 125(6): 627-668.
8. HEATH C, LARRICK R P, WU G. Goals as reference points[J]. Cognitive Psychology, 1999, 38(1): 79-109.
9. KAHNEMAN D, TVERSKY A. Prospect theory: an analysis of decision under risk[J]. Econometrica, 1979, 47(2): 263-291.
10. KOO M, FISHBACH A. The small-area hypothesis: effects of progress monitoring on goal adherence[J]. Journal of Consumer Research, 2012, 39(3): 493-509.
11. ARIELY D, WERTENBROCH K. Procrastination, deadlines, and performance: self-control by precommitment[J]. Psychological Science, 2002, 13(3): 219-224.

</details>

## Features

| | |
|---|---|
| Always-on-top window | Frameless, transparent, 320×420; snaps when released within 24px of a screen edge, remembers where it was and reopens there. Collapses to 40px: a horizontal bar at the top, a vertical strip (upright vertical text) on either side. Stays see-through until hovered |
| Task list | One row per task, 56px tall, hairline separators; grouped by kind (one-off / exam / habit) under a 10px group label and a hairline, with today's finished run faded at the end of its group; the deadline and the idle count share one small line under the title, and the `⋯` at the end of the row asks whether it still stands |
| Deadline tones | `N days left` (muted) → `≤3 days` (amber) → `due today` (amber) → `N days overdue` (dark red) |
| Three kinds of task | Pick the kind when you create one. **One-off**: a deadline, gone when done. **Exam**: exam day plus an hour of the day — it comes due at that hour daily, exam day is the last run, and after it the task stops repeating and falls back to a plain task, so skipping it still accrues debt. **Habit**: an hour of the day and no end. The last two only fade once today's run is done and come back at midnight on their own; days you skip accrue debt like anything else — same pressure panel, same ledger, same clean-days count. A habit reads `Today 21:00` / `Tomorrow 21:00`, an exam reads `Exam in Nd` / `Exam today`, and anything overdue reads `Nd overdue` |
| Completion | 120ms highlight → square particles → `CLEAR` and `N days paid off` → row removed, list slides up. Clearing the last of the debt upgrades it to an accent `SETTLED` with a `nothing owed` sub-line (or `Nd abandoned, still owed` while the ledger still holds given-up debt), with double the particles. While the banner runs the list area is covered by a flat scrim, so the `ALL CLEAR` empty state that appears the moment the list empties cannot compete with it |
| Three exits | The `⋯` at the end of a row opens the question — does this still stand? Keep going resets the idle clock while the debt keeps running; discarding removes the task outright, recording neither debt nor history; giving up freezes the debt and counts it forever. Tasks that are not yet overdue are not offered "give up". Anything idle for seven days is questioned one at a time from the `settle N` button in the footer |
| Warning voice | One character, two ways of pushing. **Pressure panel** (only when something is owed): on launch and at the daily check time (22:00 by default), at most once a day — acknowledged once, it stays away until tomorrow — graded by the longest overdue run — 1 / 3 / 7 / 14 days, six lines per tier for the mesugaki and three for the big sister, drawn from a shuffled bag so nothing repeats within a round; the lines needle, they never report numbers. **On every completion**: one of five lines when it finished early, one of five when it was on time, one of five tsundere lines when it paid down debt (three each for the big sister), joining 250ms after the `CLEAR` flash and staying 2.25s in total. **Two further moments open a small dialog**: something is due today, or something has been idle for 3 days or more — her line plus the tasks it refers to, dismissed with one button, the title bar stays clickable, and it too opens at most once a day. The mesugaki needles; the big sister asks whether you are stuck. Every line carries one of her faces, drawn in pink (the split is in the design tenets): mesugaki gets raised-brow smirk / squint / pout / x-eyes and a wink on completion; big sister gets soft eyes / concern / closed eyes / a sigh and a heart on completion — the longer the debt, the worse the face, and settlement and the empty state reuse the reward face. The header keeps the current persona's face on show — someone is speaking, not the system reporting. Settings offer mesugaki / big sister / shut up, mesugaki by default. Wording and faces only — no number ever changes. The Reminders tab holds only two things: whether to remind, and at what hour (22:00 by default) — plus tone and sound. |
| Sound | Off by default; three settings: sound + voice / sound only / off. **Effects**: a synthesised wooden stamp on every completion (240ms), swapped for a stamp plus a rising two-note figure when the last debt is cleared (1.2s). **Voice**: five trigger moments — an overdue reminder, finishing a day or more early and finishing on the day (two takes each, alternating), something due today and something idle for 3 days or more (one take each). Both follow the tone setting (mesugaki / big sister), sixteen files in `public/audios/`, drawn without repeats within a round. **The voice follows window focus** — it speaks only while the window is focused (you are looking at it); when it is not, the reminder stays silent and the line is held until you come back to the HUD, dropped after 30 minutes. Only one voice line plays at a time; a missing file simply plays nothing |
| Deadline reminder | On launch and daily at a configurable time. Opens with the numbers that hurt: total days owed, tasks late, longest overdue, worst ratio, plus per-task `overdue / planned / ×over / idle`. Never auto-dismisses |
| Tasks left in the title bar | One line, always there: `6 left`. It reports only how many tasks remain; at zero it becomes an accent `ALL CLEAR` |
| Ledger | On the settings page: current debt, seven-day change (paying down shows in the accent colour), a thirty-day debt curve (one point per day), how many tasks were given up and for how many days, days clean and the best run |
| Deadline required | Work without a deadline is not a debt: a one-off needs a date, an exam needs its day, a habit's deadline is the hour it comes due every day |
| Persistence | One plain JSON file per machine — `store.json` in the OS config dir, hand-editable. No accounts, no network |
| i18n | 简体中文 / English, switchable at runtime |
| Dark / light | Three choices in settings: follow the system, dark, or light. Dark is near-black; light is paper white with ink text. Defaults to following the system, and switches the moment your OS does |
| System tray | The window lives in the tray: left-click toggles it, the menu offers show/hide and quit. Both `✕` and the tray menu's Quit ask for confirmation first, then flush and exit; Alt+F4 hides. On Linux, AppIndicator delivers no click events, so the menu is the only way in |

Adding a persona takes one entry in `src/lib/persona.ts` (faces + voice) and one block of lines in `src/i18n/locales/`; the task and reminder logic stays untouched.

## Deliberately not included

Priority, categories, tags, subtasks, search, sorting, statistics, achievements, accounts, cloud sync, screen lockout, pomodoro, white noise.

## Getting started

```bash
npm install
npm run tauri dev
npm run dev
```

Build:

```bash
npm run tauri build
```

## License

MIT

Fonts are bundled, not loaded from a CDN: [Inter](https://github.com/rsms/inter) for body text and [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) for numerals and the titlebar. Both are SIL OFL 1.1 — see `public/fonts/LICENSE.txt`. CJK text falls back to the system UI font (Microsoft YaHei UI on Windows, PingFang SC on macOS), since shipping a full CJK typeface would dwarf the rest of the bundle.

## Links

Linux.do community: https://linux.do
