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
const IDLE_DAYS = 3;

export interface Aside {
  key: string;
  event: Event;
  bag: string;
  face: Face | null;
  /** 台词里的 {n}：今天截止件数 / 最长停滞天数 / 剩余件数 */
  n: number;
  /** 这次说的是哪几件事，对话框里列出来；启动那句没有具体对象 */
  ids: string[];
}

export const aside = ref<Aside | null>(null);
export const asideOpen = ref(false);

interface Said {
  date: string;
  ids: string[];
}

function load(): Said {
  try {
    const raw = getItem(STORE_KEY);
    if (!raw) return { date: "", ids: [] };
    const parsed = JSON.parse(raw) as Partial<Said>;
    return {
      date: typeof parsed.date === "string" ? parsed.date : "",
      ids: Array.isArray(parsed.ids) ? parsed.ids.filter((id) => typeof id === "string") : [],
    };
  } catch {
    return { date: "", ids: [] };
  }
}

const said = ref<Said>(load());

function fresh(id: string, today: string): boolean {
  return said.value.date !== today || !said.value.ids.includes(id);
}

function mark(ids: string[], today: string) {
  said.value =
    said.value.date === today
      ? { date: today, ids: [...said.value.ids, ...ids] }
      : { date: today, ids };
  setItem(STORE_KEY, JSON.stringify(said.value));
}

function build(tone: Tone, event: Event, n: number, ids: string[]): Aside | null {
  const key = lineKey(tone, event);
  return key ? { key, event, bag: `${tone}:${event}`, face: faceOf(tone, "d1"), n, ids } : null;
}

/**
 * 没欠账时才轮得到这两句，优先级：今天截止 > 停滞 ≥3 天。
 * 有欠账就闭嘴：那是压力面板的活，这里不跟它抢。
 */
function pick(tasks: Task[], at: number): Aside | null {
  const tone = prefs.value.tone;
  if (tone === "off" || tasks.length === 0) return null;
  if (summarizeDebt(tasks, at).overdueCount > 0) return null;

  const today = todayKey(at);

  const dueToday = tasks.filter((task) => task.dueAt !== null && daysUntil(task.dueAt, at) === 0);
  const freshDue = dueToday.filter((task) => fresh(`near:${task.id}`, today));
  if (freshDue.length > 0) {
    mark(freshDue.map((task) => `near:${task.id}`), today);
    return build(tone, "near", dueToday.length, dueToday.map((task) => task.id));
  }

  const stale = tasks.filter((task) => idleDays(task, at) >= IDLE_DAYS);
  const freshStale = stale.filter((task) => fresh(`idle:${task.id}`, today));
  if (freshStale.length > 0) {
    mark(freshStale.map((task) => `idle:${task.id}`), today);
    const worst = Math.max(...stale.map((task) => idleDays(task, at)));
    return build(tone, "idle", worst, stale.map((task) => task.id));
  }

  return null;
}

export function checkAside() {
  // 折叠着就是不想被打扰；压力面板与结算面板开着时也不插队
  if (prefs.value.collapsed || pressureOpen.value || settleId.value || asideOpen.value) return;
  const next = pick(openTasks.value, now.value);
  if (!next) return;
  aside.value = next;
  asideOpen.value = true;
}

export function closeAside() {
  asideOpen.value = false;
}
