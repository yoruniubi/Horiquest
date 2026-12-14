import { computed, ref, watch } from "vue";
import { getItem, setItem } from "./storage";

const STORAGE_KEY = "horiquest:tasks:v1";
export const DAY_MS = 86_400_000;

export type TaskStatus = "pending" | "active" | "done";
export type DueTone = "muted" | "warning" | "danger";

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  createdAt: number;
  startedAt: number | null;
  completedAt: number | null;
  dueAt: number | null;
}

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function isTask(value: unknown): value is Task {
  if (typeof value !== "object" || value === null) return false;
  const t = value as Record<string, unknown>;
  return (
    typeof t.id === "string" &&
    typeof t.title === "string" &&
    (t.status === "pending" || t.status === "active" || t.status === "done") &&
    typeof t.createdAt === "number" &&
    (t.dueAt === null || typeof t.dueAt === "number")
  );
}

const tasks = ref<Task[]>([]);

function load() {
  try {
    const raw = getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    tasks.value = parsed.filter(isTask).filter((t) => t.status !== "done");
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

export const openTasks = computed<Task[]>(() => {
  const now = Date.now();
  return tasks.value
    .filter((t) => t.status !== "done")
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

export const pendingCount = computed(() => tasks.value.filter((t) => t.status !== "done").length);

export const overdueCount = computed(() => {
  const now = Date.now();
  return tasks.value.filter((t) => t.dueAt !== null && daysUntil(t.dueAt, now) < 0).length;
});

export function addTask(title: string, dueAt: number | null = null): Task | null {
  const name = title.trim();
  if (!name) return null;
  const task: Task = {
    id: makeId(),
    title: name,
    status: "pending",
    createdAt: Date.now(),
    startedAt: null,
    completedAt: null,
    dueAt,
  };
  tasks.value.push(task);
  return task;
}

export function startTask(id: string): boolean {
  const task = tasks.value.find((t) => t.id === id);
  if (!task || task.status !== "pending") return false;
  task.status = "active";
  task.startedAt = Date.now();
  return true;
}

export function completeTask(id: string): boolean {
  const index = tasks.value.findIndex((t) => t.id === id);
  if (index === -1) return false;
  tasks.value[index].status = "done";
  tasks.value[index].completedAt = Date.now();
  tasks.value.splice(index, 1);
  return true;
}

export { tasks };
