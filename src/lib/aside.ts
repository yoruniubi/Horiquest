import { ref } from "vue";
import { now } from "./clock";
import { summarizeDebt } from "./debt";
import { faceOf, lineKey, type Event, type Face, type Tone } from "./persona";
import { prefs, todayKey } from "./prefs";
import { pressureOpen } from "./pressure";
import { settleId } from "./settle";
import { getItem, setItem } from "./storage";
import { daysUntil, idleDays, openTasks, type Task } from "./tasks";

const STORE_KEY = "horiquest:aside:v1";

export interface Aside {
  key: string;
  event: Event;
  bag: string;
  face: Face | null;
  /** 台词里的 {n}：今天截止件数 / 最长停滞天数 / 剩余件数 */
  n: number;
  /** 这次说的是哪几件事，对话框里列出来 */
  ids: string[];
}

export const aside = ref<Aside | null>(null);
export const asideOpen = ref(false);

// 一天只插一次话，存的就是说过的那天
function spoken(today: string): boolean {
  return getItem(STORE_KEY) === today;
}

function build(tone: Tone, event: Event, n: number, ids: string[]): Aside | null {
  const key = lineKey(tone, event);
  return key ? { key, event, bag: `${tone}:${event}`, face: faceOf(tone, "d1"), n, ids } : null;
}

/**
 * 没欠账时才轮得到这两句，优先级：今天截止 > 停滞到设定天数。
 * 有欠账就闭嘴：那是压力面板的活，这里不跟它抢。
 */
function pick(tasks: Task[], at: number): Aside | null {
  const { tone, asideMode, idleDays: threshold } = prefs.value;
  if (tone === "off" || asideMode === "off" || tasks.length === 0) return null;
  if (summarizeDebt(tasks, at).overdueCount > 0) return null;

  const dueToday = tasks.filter((task) => task.dueAt !== null && daysUntil(task.dueAt, at) === 0);
  if (asideMode !== "idle" && dueToday.length > 0) {
    return build(tone, "near", dueToday.length, dueToday.map((task) => task.id));
  }

  const stale = tasks
    .filter((task) => idleDays(task, at) >= threshold)
    .sort((a, b) => idleDays(b, at) - idleDays(a, at));
  if (asideMode !== "near" && stale.length > 0) {
    return build(tone, "idle", idleDays(stale[0], at), stale.map((task) => task.id));
  }

  return null;
}

export function checkAside() {
  // 折叠着就是不想被打扰；压力面板与结算面板开着时也不插队
  if (prefs.value.collapsed || pressureOpen.value || settleId.value || asideOpen.value) return;
  const today = todayKey();
  if (spoken(today)) return;
  const next = pick(openTasks.value, now.value);
  if (!next) return;
  setItem(STORE_KEY, today);
  aside.value = next;
  asideOpen.value = true;
}

export function closeAside() {
  asideOpen.value = false;
}
