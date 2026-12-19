import type { ComposerTranslation } from "vue-i18n";
import { daysUntil, dueTone, type DueTone } from "./tasks";

export interface DueLabel {
  text: string;
  tone: DueTone;
}

export function formatDue(
  t: ComposerTranslation,
  dueAt: number | null,
  now = Date.now(),
  time: string | null = null,
): DueLabel | null {
  if (dueAt === null) return null;
  const days = daysUntil(dueAt, now);
  const tone = dueTone(dueAt, now);

  if (days < 0) return { text: t("ddl.overdue", { n: Math.abs(days) }), tone };
  // 每天坚持的那条带着时刻，别只报日期
  if (time) {
    if (days === 0) return { text: t("ddl.todayAt", { time }), tone };
    if (days === 1) return { text: t("ddl.tomorrowAt", { time }), tone };
    return { text: t("ddl.laterAt", { n: days, time }), tone };
  }
  if (days === 0) return { text: t("ddl.dueToday"), tone };
  return { text: t("ddl.daysLeft", { n: days }), tone };
}

export const toneClass: Record<DueTone, string> = {
  muted: "text-hq-text-muted",
  warning: "text-hq-warning",
  danger: "text-hq-danger",
};
