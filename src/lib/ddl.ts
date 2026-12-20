import type { ComposerTranslation } from "vue-i18n";
import { daysUntil, dueTone, type DueTone, type Task } from "./tasks";

export interface DueLabel {
  text: string;
  tone: DueTone;
}

export function formatDue(
  t: ComposerTranslation,
  task: Task,
  now = Date.now(),
): DueLabel | null {
  // 备考报考试日：每天几点只是它计息的方式，不是它的终点
  if (task.until !== null) {
    const days = daysUntil(task.until, now);
    const tone = dueTone(task.until, now);
    if (days < 0) return { text: t("ddl.overdue", { n: Math.abs(days) }), tone };
    if (days === 0) return { text: t("ddl.examToday"), tone };
    if (days === 1) return { text: t("ddl.examTomorrow"), tone };
    return { text: t("ddl.examLeft", { n: days }), tone };
  }

  const dueAt = task.dueAt;
  if (dueAt === null) return null;
  const days = daysUntil(dueAt, now);
  const tone = dueTone(dueAt, now);

  if (days < 0) return { text: t("ddl.overdue", { n: Math.abs(days) }), tone };
  // 习惯带着时刻，别只报日期
  if (task.repeat) {
    if (days === 0) return { text: t("ddl.todayAt", { time: task.repeat }), tone };
    if (days === 1) return { text: t("ddl.tomorrowAt", { time: task.repeat }), tone };
    return { text: t("ddl.laterAt", { n: days, time: task.repeat }), tone };
  }
  if (days === 0) return { text: t("ddl.dueToday"), tone };
  return { text: t("ddl.daysLeft", { n: days }), tone };
}

export const toneClass: Record<DueTone, string> = {
  muted: "text-hq-text-muted",
  warning: "text-hq-warning",
  danger: "text-hq-danger",
};
