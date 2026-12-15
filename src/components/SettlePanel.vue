<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { Button } from "@/components/ui/button";
import { debtOf } from "@/lib/debt";
import { closeSettle } from "@/lib/settle";
import {
  abandonTask,
  dateInputToDueAt,
  idleDays,
  keepTask,
  shelveTask,
  type Task,
} from "@/lib/tasks";

const props = defineProps<{ task: Task; now: number; more: number }>();
const emit = defineEmits<{ settled: [] }>();

const { t } = useI18n();

const step = ref<"ask" | "shelve" | "abandon">("ask");

function dateValue(ts: number): string {
  const d = new Date(ts);
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

const DEFAULT_REVISIT = 7 * 86_400_000;
const revisit = ref(dateValue(Date.now() + DEFAULT_REVISIT));

// 换一条任务就退回第一问，别把上一条的步骤和日期带过来
watch(
  () => props.task.id,
  () => {
    step.value = "ask";
    revisit.value = dateValue(Date.now() + DEFAULT_REVISIT);
  },
);

const idle = computed(() => idleDays(props.task, props.now));
const debt = computed(() => debtOf(props.task, props.now));
const frozen = computed(() => debt.value?.overdueDays ?? 0);
const canShelve = computed(() => {
  const until = dateInputToDueAt(revisit.value);
  return until !== null && until > Date.now();
});

const meta = computed(() => {
  const parts = [t("dialog.idleDays", { n: idle.value })];
  if (debt.value) {
    parts.push(
      t("dialog.overdueDays", { n: debt.value.overdueDays }),
      t("dialog.plannedDays", { n: debt.value.plannedDays }),
      t("dialog.factor", { n: debt.value.factor }),
    );
  }
  return parts.join(" · ");
});

function done() {
  closeSettle();
  emit("settled");
}

function keep() {
  keepTask(props.task.id);
  done();
}

function shelve() {
  const until = dateInputToDueAt(revisit.value);
  if (until === null || until <= Date.now()) return;
  shelveTask(props.task.id, until);
  done();
}

function abandon() {
  abandonTask(props.task.id);
  done();
}
</script>

<template>
  <div
    data-panel="settle"
    class="absolute inset-0 z-30 flex flex-col justify-center gap-3 border-t border-hq-danger/30 bg-hq-bg/95 px-3"
  >
    <div class="flex flex-col gap-1">
      <span class="truncate text-sm font-medium text-hq-text">{{ task.title }}</span>
      <p class="font-mono text-[10px] leading-snug tabular-nums text-hq-text-dim">{{ meta }}</p>
    </div>

    <p class="text-sm text-hq-text">{{ t("settle.question") }}</p>

    <template v-if="step === 'ask'">
      <div class="flex flex-col gap-2">
        <Button
          variant="ghost"
          class="h-9 rounded-sm border border-hq-accent/70 bg-hq-accent/10 text-[13px] font-normal text-hq-accent hover:bg-hq-accent/20 hover:text-hq-accent active:scale-[0.98]"
          @click="keep"
        >{{ t("settle.keep") }}</Button>
        <Button
          variant="ghost"
          class="h-9 rounded-sm border border-hq-border text-[13px] font-normal text-hq-text-muted hover:border-hq-border-hover hover:bg-hq-surface-hover hover:text-hq-text active:scale-[0.98]"
          @click="step = 'shelve'"
        >{{ t("settle.shelve") }}</Button>
        <Button
          v-if="frozen > 0"
          variant="ghost"
          class="h-9 rounded-sm border border-hq-danger/40 text-[13px] font-normal text-hq-danger hover:bg-hq-danger/10 hover:text-hq-danger active:scale-[0.98]"
          @click="step = 'abandon'"
        >{{ t("settle.abandon") }}</Button>
        <p v-else class="text-[10px] leading-snug text-hq-text-dim">{{ t("settle.noAbandon") }}</p>
      </div>
    </template>

    <template v-else-if="step === 'shelve'">
      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-2">
          <span class="shrink-0 text-[11px] text-hq-text-muted">{{ t("settle.revisit") }}</span>
          <input
            v-model="revisit"
            type="date"
            :min="dateValue(Date.now())"
            class="h-8 w-full rounded-sm border border-hq-border bg-hq-surface px-2 font-mono text-[12px] tabular-nums text-hq-text color-scheme:dark focus:border-hq-accent focus:outline-none"
          />
        </div>
        <p class="text-[11px] leading-snug text-hq-text-dim">{{ t("settle.shelveHint") }}</p>
        <div class="flex gap-2">
          <Button
            variant="ghost"
            class="h-9 flex-1 rounded-sm border border-hq-border text-[13px] font-normal text-hq-text-muted hover:border-hq-border-hover hover:text-hq-text active:scale-[0.98]"
            @click="step = 'ask'"
          >{{ t("settle.cancel") }}</Button>
          <Button
            variant="ghost"
            class="h-9 flex-1 rounded-sm border border-hq-accent/70 bg-hq-accent/10 text-[13px] font-normal text-hq-accent hover:bg-hq-accent/20 hover:text-hq-accent active:scale-[0.98] disabled:opacity-40 disabled:hover:bg-hq-accent/10"
            :disabled="!canShelve"
            @click="shelve"
          >{{ t("settle.confirmShelve") }}</Button>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="flex flex-col gap-2">
        <p class="text-[11px] leading-snug text-hq-danger/90">
          {{ t("settle.abandonHint", { n: frozen }) }}
        </p>
        <div class="flex gap-2">
          <Button
            variant="ghost"
            class="h-9 flex-1 rounded-sm border border-hq-border text-[13px] font-normal text-hq-text-muted hover:border-hq-border-hover hover:text-hq-text active:scale-[0.98]"
            @click="step = 'ask'"
          >{{ t("settle.cancel") }}</Button>
          <Button
            variant="ghost"
            class="h-9 flex-1 rounded-sm border border-hq-danger/60 bg-hq-danger/10 text-[13px] font-normal text-hq-danger hover:bg-hq-danger/20 hover:text-hq-danger active:scale-[0.98]"
            @click="abandon"
          >{{ t("settle.confirmAbandon") }}</Button>
        </div>
      </div>
    </template>

    <p v-if="more > 0" class="font-mono text-[10px] tabular-nums text-hq-text-dim">
      {{ t("settle.more", { n: more }) }}
    </p>
  </div>
</template>
