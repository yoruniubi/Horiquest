import { computed, ref, watch } from "vue";
import { now as clock } from "./clock";
import { getItem, setItem } from "./storage";

const STORAGE_KEY = "horiquest:tasks:v1";
export const DAY_MS = 86_400_000;

export type TaskStatus = "pending" | "abandoned";
export type DueTone = "muted" | "warning" | "danger";

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  createdAt: number;
  touchedAt: number | null;
  completedAt: number | null;
  dueAt: number | null;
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
    (t.dueAt === null || typeof t.dueAt === "number")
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
}

function startOfDay(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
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

export const openTasks = computed<Task[]>(() => {
  const now = clock.value;
  return tasks.value
    .filter(isOpen)
    .slice()
    .sort((a, b) => {
      if (a.dueAt === null && b.dueAt === null) return a.createdAt - b.createdAt;
      if (a.dueAt === null) return 1;
      if (b.dueAt === null) return -1;
      const overdueA = daysUntil(a.dueAt, now) < 0;
      const overdueB = daysUntil(b.dueAt, now) < 0;
      if (overdueA !== overdueB) return overdueA ? -1 : 1;
      return a.dueAt - b.dueAt;
    });
});

export const abandonedTasks = computed<Task[]>(() =>
  tasks.value.filter((t) => t.status === "abandoned"),
);

export const pendingCount = computed(() => tasks.value.filter(isOpen).length);

export function addTask(title: string, dueAt: number): Task | null {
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
    debtDays: null,
  };
  tasks.value.push(task);
  return task;
}

export function completeTask(id: string): boolean {
  const index = tasks.value.findIndex((t) => t.id === id);
  if (index === -1) return false;
  tasks.value[index].completedAt = Date.now();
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

export { tasks };
