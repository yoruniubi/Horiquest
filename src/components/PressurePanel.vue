<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { Button } from "@/components/ui/button";
import { summarizeDebt } from "@/lib/debt";
import { prefs } from "@/lib/prefs";
import { closePressure } from "@/lib/pressure";
import { playOverdue } from "@/lib/sfx";
import { rotate, tierOf } from "@/lib/taunt";
import type { Task } from "@/lib/tasks";

const props = defineProps<{
  tasks: Task[];
  now: number;
}>();

const emit = defineEmits<{
  "go-start": [id: string];
}>();

const { t } = useI18n();

const SHOWN = 3;

const debt = computed(() => summarizeDebt(props.tasks, props.now));
const shown = computed(() => debt.value.items.slice(0, SHOWN));
const hiddenCount = computed(() => Math.max(0, debt.value.overdueCount - SHOWN));
const upcoming = computed(() => debt.value.upcoming.slice(0, 2));

const firstTaskId = computed(() => (debt.value.items[0] ?? debt.value.upcoming[0])?.task.id ?? "");

const stats = computed(() => [
  { value: debt.value.totalOverdueDays, label: t("dialog.debtDays") },
  { value: debt.value.overdueCount, label: t("dialog.debtCount") },
  { value: debt.value.worstDays, label: t("dialog.debtWorst") },
  { value: `${debt.value.worstFactor.toFixed(1)}×`, label: t("dialog.debtRatio") },
]);

const taunt = ref("");

onMounted(() => {
  const tone = prefs.value.tone;
  if (tone === "off" || debt.value.overdueCount === 0) return;
  const days = debt.value.worstDays;
  const tier = tierOf(days);
  const lines = t(`taunt.${tone}.${tier}`, { n: days }).split("§");
  taunt.value = rotate(`${tone}:${tier}`, lines);
  playOverdue();
});

function goStart() {
  closePressure();
  if (firstTaskId.value) emit("go-start", firstTaskId.value);
}
</script>

<template>
  <!-- 只盖住任务区，标题栏始终可点：这不是模态框 -->
  <div
    data-panel="pressure"
    class="absolute inset-0 z-30 flex flex-col justify-center gap-3 border-t border-hq-danger/30 bg-hq-bg/95 px-3"
  >
    <div v-if="taunt" class="flex items-start gap-2">
      <svg
        class="mt-0.5 size-4 shrink-0 text-hq-danger"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M3 5h4M9 5h4"
          stroke="currentColor"
          stroke-width="1.2"
          stroke-linecap="round"
        />
        <circle cx="5" cy="7.8" r="1.3" fill="currentColor" />
        <circle cx="11" cy="7.8" r="1.3" fill="currentColor" />
        <path
          d="M5.6 11.3c1.3 1.1 3.5 1.1 4.8 0"
          stroke="currentColor"
          stroke-width="1.2"
          stroke-linecap="round"
        />
      </svg>
      <p class="text-[13px] leading-snug text-hq-text">{{ taunt }}</p>
    </div>
    <p v-else class="text-sm text-hq-text">{{ t("dialog.opening") }}</p>

    <div
      v-if="debt.overdueCount > 0"
      class="grid grid-cols-4 rounded-sm border border-hq-border bg-hq-surface"
    >
      <div
        v-for="(stat, i) in stats"
        :key="stat.label"
        class="flex flex-col items-center gap-1.5 py-3"
        :class="i > 0 && 'border-l border-hq-border'"
      >
        <span
          class="text-xl leading-none font-semibold tracking-[-0.01em] tabular-nums text-hq-danger"
        >{{ stat.value }}</span>
        <span class="text-[11px] leading-none text-hq-text-muted">{{ stat.label }}</span>
      </div>
    </div>

    <div v-if="shown.length" class="flex flex-col gap-2.5">
      <div v-for="item in shown" :key="item.task.id" class="flex flex-col gap-0.5">
        <div class="flex items-baseline justify-between gap-2">
          <span class="truncate text-[13px] text-hq-text">{{ item.task.title }}</span>
          <span class="shrink-0 text-[11px] tabular-nums text-hq-danger">
            {{ t("dialog.overdueDays", { n: item.overdueDays }) }}
          </span>
        </div>
        <p class="text-[10px] leading-snug tabular-nums text-hq-text-dim">
          {{ t("dialog.plannedDays", { n: item.plannedDays }) }} · {{ t("dialog.factor", { n: item.factor }) }}<template v-if="item.idleDays > 0"> · {{ t("dialog.idleDays", { n: item.idleDays }) }}</template>
        </p>
      </div>
      <p v-if="hiddenCount > 0" class="text-[10px] text-hq-text-dim">
        {{ t("dialog.moreOverdue", { n: hiddenCount }) }}
      </p>
    </div>

    <p v-for="item in upcoming" :key="item.task.id" class="text-[11px] text-hq-text-muted">
      {{ item.days === 0
        ? t("dialog.dueToday", { title: item.task.title })
        : t("dialog.remaining", { title: item.task.title, n: item.days }) }}
    </p>

    <p class="text-sm font-medium text-hq-text">{{ t("dialog.question") }}</p>

    <div class="flex gap-2">
      <Button
        variant="ghost"
        class="h-9 flex-1 rounded-btn border border-hq-border text-[13px] font-normal text-hq-text-muted hover:border-hq-border-hover hover:bg-hq-surface-hover hover:text-hq-text active:scale-[0.98]"
        @click="closePressure"
      >{{ t("dialog.acknowledge") }}</Button>
      <Button
        variant="outline"
        class="h-9 flex-1 rounded-btn border-hq-accent/70 bg-hq-accent/10 text-[13px] font-normal text-hq-accent hover:bg-hq-accent/20 hover:text-hq-accent active:scale-[0.98]"
        @click="goStart"
      >{{ t("dialog.goStart") }}</Button>
    </div>
  </div>
</template>
