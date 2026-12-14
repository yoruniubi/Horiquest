import { DAY_MS, daysUntil, type Task } from "./tasks";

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

    const overdueDays = -days;
    const plannedDays = Math.max(1, Math.round((task.dueAt - task.createdAt) / DAY_MS));
    const idleDays = Math.max(0, Math.floor((now - (task.startedAt ?? task.createdAt)) / DAY_MS));

    items.push({
      task,
      overdueDays,
      plannedDays,
      factor: Math.round((overdueDays / plannedDays) * 10) / 10,
      idleDays,
    });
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
