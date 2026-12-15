import { idleDays as idleDaysOf, DAY_MS, daysUntil, type Task } from "./tasks";

export interface DebtItem {
  task: Task;
  overdueDays: number;
  plannedDays: number;
  factor: number;
  idleDays: number;
}

export interface Debt {
  items: DebtItem[];
  upcoming: { task: Task; days: number }[];
  overdueCount: number;
  totalOverdueDays: number;
  worstDays: number;
  worstFactor: number;
}

export function debtOf(task: Task, now = Date.now()): DebtItem | null {
  if (task.dueAt === null) return null;
  const days = daysUntil(task.dueAt, now);
  if (days >= 0) return null;
  const overdueDays = -days;
  const plannedDays = Math.max(1, Math.round((task.dueAt - task.createdAt) / DAY_MS));
  return {
    task,
    overdueDays,
    plannedDays,
    factor: Math.round((overdueDays / plannedDays) * 10) / 10,
    idleDays: idleDaysOf(task, now),
  };
}

export function summarizeDebt(tasks: Task[], now = Date.now()): Debt {
  const items: DebtItem[] = [];
  const upcoming: { task: Task; days: number }[] = [];

  for (const task of tasks) {
    if (task.dueAt === null) continue;
    const days = daysUntil(task.dueAt, now);
    if (days >= 0) {
      upcoming.push({ task, days });
      continue;
    }
    const item = debtOf(task, now);
    if (item) items.push(item);
  }

  items.sort((a, b) => b.overdueDays - a.overdueDays);
  upcoming.sort((a, b) => a.days - b.days);

  return {
    items,
    upcoming,
    overdueCount: items.length,
    totalOverdueDays: items.reduce((sum, item) => sum + item.overdueDays, 0),
    worstDays: items[0]?.overdueDays ?? 0,
    worstFactor: items.reduce((max, item) => Math.max(max, item.factor), 0),
  };
}

/** 已放弃任务定格的欠账：这笔账不再增长，但永远留在总账里。 */
export function abandonedDebt(tasks: Task[]): { count: number; days: number } {
  let count = 0;
  let days = 0;
  for (const task of tasks) {
    if (task.status !== "abandoned") continue;
    count += 1;
    days += task.debtDays ?? 0;
  }
  return { count, days };
}
