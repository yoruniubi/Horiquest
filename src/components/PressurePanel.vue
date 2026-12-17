<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { Button } from "@/components/ui/button";
import { summarizeDebt } from "@/lib/debt";
import { prefs } from "@/lib/prefs";
import { closePressure } from "@/lib/pressure";
import { playOverdue } from "@/lib/sfx";
import { faceOf, lineKey, rotate, tierOf, type Face } from "@/lib/persona";
import type { Task } from "@/lib/tasks";
import FaceGlyph from "./FaceGlyph.vue";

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

const firstTaskId = computed(() => debt.value.items[0]?.task.id ?? "");

// 单据式清单，不是四宫格仪表盘
const stats = computed(() => [
  { label: t("dialog.debtDays"), value: t("dialog.unitDays", { n: debt.value.totalOverdueDays }) },
  { label: t("dialog.debtCount"), value: t("dialog.unitTasks", { n: debt.value.overdueCount }) },
  { label: t("dialog.debtWorst"), value: t("dialog.unitDays", { n: debt.value.worstDays }) },
  { label: t("dialog.debtRatio"), value: t("dialog.unitTimes", { n: debt.value.worstFactor.toFixed(1) }) },
]);

const taunt = ref("");
const face = ref<Face>("smug");

onMounted(() => {
  const tone = prefs.value.tone;
  if (tone === "off" || debt.value.overdueCount === 0) return;
  const days = debt.value.worstDays;
  const tier = tierOf(days);
  const key = lineKey(tone, "overdue", tier);
  if (!key) return;
  taunt.value = rotate(`${tone}:overdue:${tier}`, t(key, { n: days }).split("§"));
  face.value = faceOf(tone, tier) ?? "smug";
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
      <FaceGlyph :name="face" class="mt-px" />
      <p class="text-[13px] leading-[1.4] text-hq-text">{{ taunt }}</p>
    </div>
    <div
      v-if="debt.overdueCount > 0"
      class="flex flex-col gap-1 border-y border-hq-border py-2"
    >
      <div
        v-for="stat in stats"
        :key="stat.label"
        class="flex items-baseline justify-between gap-3"
      >
        <span class="text-[11px] tracking-[0.04em] text-hq-text-muted">{{ stat.label }}</span>
        <span class="text-[13px] leading-none font-semibold tabular-nums text-hq-danger">{{ stat.value }}</span>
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
