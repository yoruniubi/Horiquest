import { ref } from "vue";
import { abandonedDebt, summarizeDebt } from "./debt";
import { todayKey } from "./prefs";
import { getItem, setItem } from "./storage";
import { openTasks, tasks } from "./tasks";

const STORAGE_KEY = "horiquest:ledger:v1";
const STREAK_KEY = "horiquest:streak:v1";
export const LEDGER_DAYS = 30;
export const MILESTONES = [7, 30, 100, 365];

export interface LedgerPoint {
  day: string;
  owed: number;
}

export const ledger = ref<LedgerPoint[]>([]);

/** since = 这一轮无欠账从哪天开始；best = 历史最长的一轮。 */
export const streak = ref<{ since: string | null; best: number }>({ since: null, best: 0 });

function isPoint(value: unknown): value is LedgerPoint {
  if (typeof value !== "object" || value === null) return false;
  const p = value as Record<string, unknown>;
  return typeof p.day === "string" && typeof p.owed === "number";
}

export function initLedger() {
  try {
    const raw = getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) ledger.value = parsed.filter(isPoint).slice(-LEDGER_DAYS);
    }
  } catch {
    ledger.value = [];
  }
  try {
    const raw = getItem(STREAK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<{ since: string | null; best: number }>;
      streak.value = {
        since: typeof parsed.since === "string" ? parsed.since : null,
        best: typeof parsed.best === "number" ? parsed.best : 0,
      };
    }
  } catch {
    streak.value = { since: null, best: 0 };
  }
}

function parseDay(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

function daysBetween(from: string, to: string) {
  return Math.round((parseDay(to) - parseDay(from)) / 86_400_000);
}

/** 连续无欠账天数（含今天）；此刻还有未结清的逾期就是 0。 */
export function cleanDays(now = Date.now()) {
  const since = streak.value.since;
  if (!since) return 0;
  return Math.max(0, daysBetween(since, todayKey(now)) + 1);
}

export function bestDays(now = Date.now()) {
  return Math.max(streak.value.best, cleanDays(now));
}

export function nextMilestone(now = Date.now()) {
  const days = cleanDays(now);
  return MILESTONES.find((m) => m > days) ?? null;
}

function updateStreak(now: number) {
  const today = todayKey(now);
  const current = streak.value;

  // 已放弃的旧账已经定格，不再参与清账：否则放弃一件小事就永远没有无欠账的那天
  if (openOwed(now) > 0) {
    if (current.since !== null) {
      const best = Math.max(current.best, daysBetween(current.since, today));
      streak.value = { since: null, best };
      setItem(STREAK_KEY, JSON.stringify(streak.value));
    }
    return;
  }

  const days = current.since ? daysBetween(current.since, today) + 1 : 1;
  const since = current.since ?? today;
  const best = Math.max(current.best, days);
  if (since !== current.since || best !== current.best) {
    streak.value = { since, best };
    setItem(STREAK_KEY, JSON.stringify(streak.value));
  }
}

/** 未结清的逾期天数，不含已放弃定格的旧账。 */
export function openOwed(now = Date.now()): number {
  return summarizeDebt(openTasks.value, now).totalOverdueDays;
}

/** 此刻的总欠账：未结清的逾期天数 + 已放弃定格的欠账。 */
export function owedNow(now = Date.now()): number {
  return openOwed(now) + abandonedDebt(tasks.value).days;
}

export function recordToday(now = Date.now()) {
  const day = todayKey(now);
  const owed = owedNow(now);
  const rest = ledger.value.filter((point) => point.day !== day);
  const next = [...rest, { day, owed }].sort((a, b) => a.day.localeCompare(b.day));
  const trimmed = next.slice(-LEDGER_DAYS);
  const changed =
    trimmed.length !== ledger.value.length ||
    trimmed.some((point, i) => point.day !== ledger.value[i]?.day || point.owed !== ledger.value[i]?.owed);
  ledger.value = trimmed;
  if (changed) setItem(STORAGE_KEY, JSON.stringify(trimmed));
  updateStreak(now);
}
