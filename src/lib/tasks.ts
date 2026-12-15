import { computed, ref, watch } from "vue";
import { getItem, setItem } from "./storage";

const STORAGE_KEY = "horiquest:tasks:v1";
export const DAY_MS = 86_400_000;

export type TaskStatus = "pending" | "active" | "shelved" | "abandoned";
export type DueTone = "muted" | "warning" | "danger";

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  createdAt: number;
  startedAt: number | null;
  touchedAt: number | null;
  completedAt: number | null;
  dueAt: number | null;
  /** 挂账后的回看日；到点自动回到列表 */
  shelvedUntil: number | null;
  /** 放弃那一刻定格的欠账天数；不再增长 */
  debtDays: number | null;
}

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

const STATUSES: TaskStatus[] = ["pending", "active", "shelved", "abandoned"];

function isTask(value: unknown): value is Task {
  if (typeof value !== "object" || value === null) return false;
  const t = value as Record<string, unknown>;
  return (
    typeof t.id === "string" &&
    typeof t.title === "string" &&
    STATUSES.includes(t.status as TaskStatus) &&
    typeof t.createdAt === "number" &&
    (t.dueAt === null || typeof t.dueAt === "number")
  );
}

function normalize(task: Task): Task {
  return {
    ...task,
    touchedAt: typeof task.touchedAt === "number" ? task.touchedAt : null,
    shelvedUntil: typeof task.shelvedUntil === "number" ? task.shelvedUntil : null,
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
  return Math.max(task.createdAt, task.startedAt ?? 0, task.touchedAt ?? 0);
}

export function idleDays(task: Task, now = Date.now()): number {
  return Math.max(0, Math.floor((now - lastTouched(task)) / DAY_MS));
}

function isOpen(task: Task): boolean {
  return task.status === "pending" || task.status === "active";
}

export const openTasks = computed<Task[]>(() => {
  const now = Date.now();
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

export const shelvedTasks = computed<Task[]>(() =>
  tasks.value.filter((t) => t.status === "shelved"),
);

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
    startedAt: null,
    touchedAt: null,
    completedAt: null,
    dueAt,
    shelvedUntil: null,
    debtDays: null,
  };
  tasks.value.push(task);
  return task;
}

export function startTask(id: string): boolean {
  const task = tasks.value.find((t) => t.id === id);
  if (!task || task.status !== "pending") return false;
  task.status = "active";
  task.startedAt = Date.now();
  task.touchedAt = task.startedAt;
  return true;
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

/** 挂账：移出列表，债务暂停，到回看日自动回来。 */
export function shelveTask(id: string, until: number): boolean {
  const task = tasks.value.find((t) => t.id === id);
  if (!task || !isOpen(task)) return false;
  task.status = "shelved";
  task.shelvedUntil = until;
  task.touchedAt = Date.now();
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

/** 回看日到了的挂账任务回到列表；返回释放条数。 */
export function releaseShelved(now = Date.now()): number {
  let released = 0;
  for (const task of tasks.value) {
    if (task.status !== "shelved") continue;
    if (task.shelvedUntil === null || task.shelvedUntil > now) continue;
    task.status = "pending";
    task.shelvedUntil = null;
    task.touchedAt = now;
    released += 1;
  }
  return released;
}

export { tasks };
