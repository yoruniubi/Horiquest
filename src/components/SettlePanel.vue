<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { Button } from "@/components/ui/button";
import { debtOf } from "@/lib/debt";
import { closeSettle } from "@/lib/settle";
import { abandonTask, cancelTask, idleDays, keepTask, type Task } from "@/lib/tasks";

const props = defineProps<{ task: Task; now: number; more: number }>();
const emit = defineEmits<{ settled: [] }>();

const { t } = useI18n();

const step = ref<"ask" | "abandon" | "discard">("ask");

// 换一条任务就退回第一问，别把上一条的步骤带过来
watch(
  () => props.task.id,
  () => {
    step.value = "ask";
  },
);

const idle = computed(() => idleDays(props.task, props.now));
const debt = computed(() => debtOf(props.task, props.now));
const frozen = computed(() => debt.value?.overdueDays ?? 0);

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

function abandon() {
  abandonTask(props.task.id);
  done();
}

function discard() {
  cancelTask(props.task.id);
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
      <p class="text-[10px] leading-snug tabular-nums text-hq-text-dim">{{ meta }}</p>
    </div>

    <p class="text-sm text-hq-text">{{ t("settle.question") }}</p>

    <template v-if="step === 'ask'">
      <div class="flex flex-col gap-2">
        <Button
          variant="ghost"
          class="h-9 rounded-btn border border-hq-accent/70 bg-hq-accent/10 text-[13px] font-normal text-hq-accent hover:bg-hq-accent/20 hover:text-hq-accent active:scale-[0.98]"
          @click="keep"
        >{{ t("settle.keep") }}</Button>
        <Button
          variant="ghost"
          class="h-9 rounded-btn border border-hq-border text-[13px] font-normal text-hq-text-muted hover:border-hq-border-hover hover:bg-hq-surface-hover hover:text-hq-text active:scale-[0.98]"
          @click="step = 'discard'"
        >{{ t("settle.discard") }}</Button>
        <Button
          v-if="frozen > 0"
          variant="ghost"
          class="h-9 rounded-btn border border-hq-danger/40 text-[13px] font-normal text-hq-danger hover:bg-hq-danger/10 hover:text-hq-danger active:scale-[0.98]"
          @click="step = 'abandon'"
        >{{ t("settle.abandon") }}</Button>
        <p v-else class="text-[11px] leading-snug text-hq-text-dim">{{ t("settle.noAbandon") }}</p>
      </div>
    </template>

    <template v-else-if="step === 'discard'">
      <div class="flex flex-col gap-2">
        <p class="text-[11px] leading-snug text-hq-text-muted">{{ t("settle.discardHint") }}</p>
        <div class="flex gap-2">
          <Button
            variant="ghost"
            class="h-9 flex-1 rounded-btn border border-hq-border text-[13px] font-normal text-hq-text-muted hover:border-hq-border-hover hover:text-hq-text active:scale-[0.98]"
            @click="step = 'ask'"
          >{{ t("settle.cancel") }}</Button>
          <Button
            variant="ghost"
            class="h-9 flex-1 rounded-btn border border-hq-border-hover bg-hq-surface-hover text-[13px] font-normal text-hq-text hover:bg-hq-surface-active hover:text-hq-text active:scale-[0.98]"
            @click="discard"
          >{{ t("settle.confirmDiscard") }}</Button>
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
            class="h-9 flex-1 rounded-btn border border-hq-border text-[13px] font-normal text-hq-text-muted hover:border-hq-border-hover hover:text-hq-text active:scale-[0.98]"
            @click="step = 'ask'"
          >{{ t("settle.cancel") }}</Button>
          <Button
            variant="ghost"
            class="h-9 flex-1 rounded-btn border border-hq-danger/60 bg-hq-danger/10 text-[13px] font-normal text-hq-danger hover:bg-hq-danger/20 hover:text-hq-danger active:scale-[0.98]"
            @click="abandon"
          >{{ t("settle.confirmAbandon") }}</Button>
        </div>
      </div>
    </template>

    <p v-if="more > 0" class="text-[10px] tabular-nums text-hq-text-dim">
      {{ t("settle.more", { n: more }) }}
    </p>
  </div>
</template>
