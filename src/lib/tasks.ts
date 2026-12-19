import { computed, ref, watch } from "vue";
import { now as clock } from "./clock";
import { getItem, setItem } from "./storage";

const STORAGE_KEY = "horiquest:tasks:v1";
export const DAY_MS = 86_400_000;

export type TaskStatus = "pending" | "abandoned";
/** 具体的事 / 备考 / 习惯：只有备考带考试日 */
export type TaskKind = "once" | "exam" | "habit";
export type DueTone = "muted" | "warning" | "danger";

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  createdAt: number;
  touchedAt: number | null;
  completedAt: number | null;
  dueAt: number | null;
  /** "HH:mm"：每天坚持（备考 / 习惯），每天零点自己长回今天的这一场；null 是具体的事 */
  repeat: string | null;
  /** 考试日：备考的最后一天，过了就不再重复、退回成一条普通任务；习惯是 null */
  until: number | null;
  /** 放弃那一刻定格的欠账天数；不再增长 */
  debtDays: number | null;
}

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

const STATUSES: TaskStatus[] = ["pending", "abandoned"];

function isTask(value: unknown): value is Task {
  if (typeof value !== "object" || value === null) return false;
  const t = value as Record<string, unknown>;
  return (
    typeof t.id === "string" &&
    typeof t.title === "string" &&
    (STATUSES.includes(t.status as TaskStatus) || t.status === "active" || t.status === "shelved") &&
    typeof t.createdAt === "number" &&
    (t.dueAt === null || typeof t.dueAt === "number") &&
    (t.repeat === undefined || t.repeat === null || typeof t.repeat === "string") &&
    (t.until === undefined || t.until === null || typeof t.until === "number")
  );
}

function normalize(task: Task): Task {
  // 旧数据里的 active / shelved 都不存在了，回落成 pending，免得任务凭空消失
  const raw = task.status as string;
  return {
    id: task.id,
    title: task.title,
    status: raw === "abandoned" ? "abandoned" : "pending",
    createdAt: task.createdAt,
    touchedAt: typeof task.touchedAt === "number" ? task.touchedAt : null,
    completedAt: typeof task.completedAt === "number" ? task.completedAt : null,
    dueAt: task.dueAt,
    repeat: typeof task.repeat === "string" ? task.repeat : null,
    until: typeof task.until === "number" ? task.until : null,
    debtDays: typeof task.debtDays === "number" ? task.debtDays : null,
  };
}

const tasks = ref<Task[]>([]);

function load() {
  try {
    const raw = getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    tasks.value = parsed.filter(isTask).map(normalize);
  } catch {
    tasks.value = [];
  }
}

watch(tasks, () => setItem(STORAGE_KEY, JSON.stringify(tasks.value)), { deep: true });

export function initTasks() {
  load();
  sweepExpired(clock.value);
}

function startOfDay(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function addDays(dayTs: number, n: number): number {
  const d = new Date(dayTs);
  d.setDate(d.getDate() + n);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** "21:00" → 那一天的 21:00 */
function atTime(dayTs: number, time: string): number {
  const [h, m] = time.split(":").map(Number);
  const d = new Date(dayTs);
  d.setHours(h || 0, m || 0, 0, 0);
  return d.getTime();
}

/** 习惯的第一次到期：今天那个时刻还没到就算今天，已经过了就算明天，免得一建完就逾期 */
export function repeatDueAt(time: string, now = Date.now()): number {
  const today = atTime(startOfDay(now), time);
  return today > now ? today : atTime(addDays(startOfDay(now), 1), time);
}

export function kindOf(task: Task): TaskKind {
  if (task.repeat === null) return "once";
  return task.until === null ? "habit" : "exam";
}

/** 今天这一场已经做完了：当天只淡化，第二天零点自己回来 */
export function doneToday(task: Task, now = Date.now()): boolean {
  return (
    task.repeat !== null &&
    task.completedAt !== null &&
    startOfDay(task.completedAt) === startOfDay(now)
  );
}

export function dateInputToDueAt(value: string): number | null {
  if (!value) return null;
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d, 23, 59, 59, 999).getTime();
}

export function daysUntil(dueAt: number, now = Date.now()): number {
  return Math.round((startOfDay(dueAt) - startOfDay(now)) / DAY_MS);
}

export function dueTone(dueAt: number, now = Date.now()): DueTone {
  const days = daysUntil(dueAt, now);
  if (days < 0) return "danger";
  if (days <= 3) return "warning";
  return "muted";
}

/** 最后一次被碰过的时间：建、开始、继续都算。停滞从这一刻起算。 */
export function lastTouched(task: Task): number {
  return Math.max(task.createdAt, task.touchedAt ?? 0);
}

export function idleDays(task: Task, now = Date.now()): number {
  return Math.max(0, Math.floor((now - lastTouched(task)) / DAY_MS));
}

function isOpen(task: Task): boolean {
  return task.status === "pending";
}

/** 还能动手的：压力、插话、结算、欠账都只认这一份 */
export const openTasks = computed<Task[]>(() => {
  const at = clock.value;
  return tasks.value
    .filter((task) => isOpen(task) && !doneToday(task, at))
    .slice()
    .sort((a, b) => {
      if (a.dueAt === null && b.dueAt === null) return a.createdAt - b.createdAt;
      if (a.dueAt === null) return 1;
      if (b.dueAt === null) return -1;
      const overdueA = daysUntil(a.dueAt, at) < 0;
      const overdueB = daysUntil(b.dueAt, at) < 0;
      if (overdueA !== overdueB) return overdueA ? -1 : 1;
      return a.dueAt - b.dueAt;
    });
});

/** 列表要画的：今天做完的也留着，只是沉到这一组的最后 */
export const visibleTasks = computed<Task[]>(() => {
  const at = clock.value;
  return tasks.value
    .filter(isOpen)
    .slice()
    .sort((a, b) => {
      const doneA = doneToday(a, at);
      const doneB = doneToday(b, at);
      if (doneA !== doneB) return doneA ? 1 : -1;
      const overdueA = a.dueAt !== null && daysUntil(a.dueAt, at) < 0;
      const overdueB = b.dueAt !== null && daysUntil(b.dueAt, at) < 0;
      if (overdueA !== overdueB) return overdueA ? -1 : 1;
      if (a.dueAt === null && b.dueAt === null) return a.createdAt - b.createdAt;
      if (a.dueAt === null) return 1;
      if (b.dueAt === null) return -1;
      return a.dueAt - b.dueAt;
    });
});

export const abandonedTasks = computed<Task[]>(() =>
  tasks.value.filter((t) => t.status === "abandoned"),
);

export const pendingCount = computed(
  () => tasks.value.filter((task) => isOpen(task) && !doneToday(task, clock.value)).length,
);

export function addTask(
  title: string,
  dueAt: number,
  repeat: string | null = null,
  until: number | null = null,
): Task | null {
  const name = title.trim();
  if (!name) return null;
  const task: Task = {
    id: makeId(),
    title: name,
    status: "pending",
    createdAt: Date.now(),
    touchedAt: null,
    completedAt: null,
    dueAt,
    repeat,
    until,
    debtDays: null,
  };
  tasks.value.push(task);
  return task;
}

export function completeTask(id: string): boolean {
  const index = tasks.value.findIndex((t) => t.id === id);
  if (index === -1) return false;
  const task = tasks.value[index];
  const at = Date.now();
  if (task.repeat !== null) {
    // 今天这一场结束，下一次落到明天；中间漏掉的天数照旧算欠账
    task.completedAt = at;
    task.touchedAt = at;
    // 备考的最后一场做完了，这条就结束了，不再重复
    if (task.until !== null && startOfDay(at) >= startOfDay(task.until)) {
      tasks.value.splice(index, 1);
      return true;
    }
    task.dueAt = atTime(addDays(startOfDay(at), 1), task.repeat);
    return true;
  }
  task.completedAt = at;
  tasks.value.splice(index, 1);
  return true;
}

/** 继续：只重置停滞计时，债继续计息。 */
export function keepTask(id: string): boolean {
  const task = tasks.value.find((t) => t.id === id);
  if (!task || !isOpen(task)) return false;
  task.touchedAt = Date.now();
  return true;
}

/** 作废：这条本来就不该建，直接消失，不记欠账也不留痕。 */
export function cancelTask(id: string): boolean {
  const index = tasks.value.findIndex((t) => t.id === id);
  if (index === -1) return false;
  tasks.value.splice(index, 1);
  return true;
}

/** 放弃：债务定格在此刻，永久留在总账里。 */
export function abandonTask(id: string): boolean {
  const task = tasks.value.find((t) => t.id === id);
  if (!task || !isOpen(task)) return false;
  const overdue = task.dueAt === null ? 0 : Math.max(0, -daysUntil(task.dueAt));
  task.status = "abandoned";
  task.debtDays = overdue;
  task.touchedAt = Date.now();
  return true;
}

/** 考试日过了还没做完：不再重复，退回成一条普通任务，债从考试日算起，不因为考试结束就抹掉 */
function sweepExpired(now: number) {
  for (const task of tasks.value) {
    if (task.repeat === null || task.until === null) continue;
    if (startOfDay(now) <= startOfDay(task.until)) continue;
    task.repeat = null;
    task.dueAt = task.until;
    task.until = null;
  }
}

watch(clock, sweepExpired);

export { tasks };
