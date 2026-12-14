<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { summarizeDebt } from "@/lib/debt";
import type { Task } from "@/lib/tasks";

const props = defineProps<{
  open: boolean;
  tasks: Task[];
  now: number;
}>();

const emit = defineEmits<{
  "update:open": [value: boolean];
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

function acknowledge() {
  emit("update:open", false);
}

function goStart() {
  emit("update:open", false);
  if (firstTaskId.value) emit("go-start", firstTaskId.value);
}
</script>

<template>
  <Dialog :open="open" @update:open="(v: boolean) => emit('update:open', v)">
    <DialogContent
      class="hq-dialog w-[320px] max-w-[calc(100vw-2rem)] gap-3 rounded-lg border-border bg-hq-bg p-4 shadow-none"
      :show-close-button="false"
      @escape-key-down="(e: KeyboardEvent) => e.preventDefault()"
      @pointer-down-outside="(e: Event) => e.preventDefault()"
    >
      <DialogHeader class="gap-1">
        <DialogTitle class="sr-only">{{ t("app.name") }}</DialogTitle>
        <DialogDescription as-child>
          <p class="text-left text-sm text-hq-text">{{ t("dialog.opening") }}</p>
        </DialogDescription>
      </DialogHeader>

      <div
        v-if="debt.overdueCount > 0"
        class="grid grid-cols-4 border border-hq-danger/40 bg-hq-danger/5 py-2"
      >
        <div
          v-for="(stat, i) in stats"
          :key="stat.label"
          class="flex flex-col items-center gap-1"
          :class="i > 0 && 'border-l border-hq-danger/25'"
        >
          <span class="font-mono text-lg leading-none tabular-nums text-hq-danger">{{ stat.value }}</span>
          <span class="text-[9px] leading-none text-hq-text-dim">{{ stat.label }}</span>
        </div>
      </div>

      <div v-if="shown.length" class="flex flex-col gap-2.5">
        <div v-for="item in shown" :key="item.task.id" class="flex items-start gap-2">
          <span class="mt-0.5 h-3.5 w-0.5 shrink-0 bg-hq-danger" />
          <div class="flex min-w-0 flex-1 flex-col gap-0.5">
            <div class="flex items-baseline justify-between gap-2">
              <span class="truncate text-[13px] text-hq-text">{{ item.task.title }}</span>
              <span class="shrink-0 font-mono text-[11px] tabular-nums text-hq-danger">
                {{ t("dialog.overdueDays", { n: item.overdueDays }) }}
              </span>
            </div>
            <p class="font-mono text-[10px] leading-snug tabular-nums text-hq-text-dim">
              {{ t("dialog.plannedDays", { n: item.plannedDays }) }} · {{ t("dialog.factor", { n: item.factor }) }}<template v-if="item.idleDays > 0"> · {{ t("dialog.idleDays", { n: item.idleDays }) }}</template>
            </p>
          </div>
        </div>
        <p v-if="hiddenCount > 0" class="text-[10px] text-hq-text-dim">
          {{ t("dialog.moreOverdue", { n: hiddenCount }) }}
        </p>
      </div>

      <p
        v-for="item in upcoming"
        :key="item.task.id"
        class="text-[11px] text-hq-text-muted"
      >
        {{ item.days === 0
          ? t("dialog.dueToday", { title: item.task.title })
          : t("dialog.remaining", { title: item.task.title, n: item.days }) }}
      </p>

      <p class="text-sm font-medium text-hq-text">{{ t("dialog.question") }}</p>

      <DialogFooter class="flex-row justify-between gap-2 sm:justify-between">
        <Button
          variant="ghost"
          class="h-9 flex-1 rounded-sm border border-hq-border text-[13px] font-normal text-hq-text-muted hover:border-hq-border-hover hover:bg-hq-surface-hover hover:text-hq-text active:scale-[0.98]"
          @click="acknowledge"
        >{{ t("dialog.acknowledge") }}</Button>
        <Button
          variant="outline"
          class="h-9 flex-1 rounded-sm border-hq-accent/70 bg-hq-accent/10 text-[13px] font-normal text-hq-accent hover:bg-hq-accent/20 hover:text-hq-accent active:scale-[0.98]"
          @click="goStart"
        >{{ t("dialog.goStart") }}</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
