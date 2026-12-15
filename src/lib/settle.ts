import { ref } from "vue";
import { idleDays, openTasks, type Task } from "./tasks";

/** 停滞多久算「该结算了」 */
export const STALE_DAYS = 7;

export const settleId = ref<string | null>(null);

export function staleTasks(tasks: Task[], now = Date.now()): Task[] {
  return tasks
    .filter((task) => task.status === "pending" || task.status === "active")
    .filter((task) => idleDays(task, now) >= STALE_DAYS)
    .sort((a, b) => idleDays(b, now) - idleDays(a, now));
}

export function openSettle(id: string) {
  settleId.value = id;
}

export function openWorstSettle() {
  const worst = staleTasks(openTasks.value)[0];
  if (worst) settleId.value = worst.id;
}

export function closeSettle() {
  settleId.value = null;
}
