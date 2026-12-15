<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { Button } from "@/components/ui/button";
import { formatDue, toneClass } from "@/lib/ddl";
import { STALE_DAYS } from "@/lib/settle";
import { idleDays, type Task } from "@/lib/tasks";

const props = defineProps<{
  task: Task;
  now: number;
  highlight?: boolean;
}>();

const emit = defineEmits<{
  start: [id: string];
  complete: [id: string];
  settle: [id: string];
}>();

const { t } = useI18n();

const due = computed(() => formatDue(t, props.task.dueAt, props.now));
const isActive = computed(() => props.task.status === "active");
const idle = computed(() => idleDays(props.task, props.now));
const stale = computed(() => idle.value >= STALE_DAYS);
</script>

<template>
  <div
    class="group relative flex h-14 items-center gap-2.5 pr-2.5 pl-3.5 transition-colors duration-120 ease-out hover:bg-hq-surface-hover"
    :class="[highlight && 'hq-pulse']"
    :data-status="task.status"
  >
    <span
      class="absolute inset-y-0 left-0 w-0.75 origin-top bg-hq-accent transition-transform duration-150 ease-out"
      :class="isActive ? 'scale-y-100' : 'scale-y-0'"
    />

    <span
      class="w-3 shrink-0 text-center font-mono text-[13px] leading-none"
      :class="isActive ? 'hq-breathe text-hq-accent' : 'text-hq-text-dim'"
    >{{ isActive ? "●" : "○" }}</span>

    <div class="flex min-w-0 flex-1 flex-col justify-center gap-1">
      <span class="truncate text-sm font-medium text-hq-text">{{ task.title }}</span>
      <span class="flex items-center gap-1.5">
        <span v-if="isActive" class="text-[11px] text-hq-accent">{{ t("hud.active") }}</span>
        <Button
          v-else
          variant="ghost"
          class="h-6 px-1.5 text-[11px] font-normal text-hq-text-muted transition-colors duration-120 ease-out hover:bg-hq-surface-active hover:text-hq-text"
          @click="emit('start', task.id)"
        >{{ t("hud.start") }}</Button>
        <button
          v-if="stale"
          type="button"
          class="cursor-pointer font-mono text-[10px] tabular-nums text-hq-danger/70 transition-colors duration-120 ease-out hover:text-hq-danger"
          @click="emit('settle', task.id)"
        >{{ t("dialog.idleDays", { n: idle }) }}</button>
      </span>
    </div>

    <span
      v-if="due"
      class="shrink-0 font-mono text-[11px] tabular-nums"
      :class="toneClass[due.tone]"
    >{{ due.text }}</span>

    <Button
      variant="ghost"
      class="h-7 shrink-0 px-2 text-xs font-normal text-hq-text-muted transition-colors duration-120 ease-out hover:bg-hq-surface-active hover:text-hq-text active:scale-95"
      @click="emit('complete', task.id)"
    >{{ t("hud.complete") }}</Button>
  </div>
</template>

<style scoped>
.hq-breathe {
  animation: hq-breathe 2000ms ease-in-out infinite;
}

@keyframes hq-breathe {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.35;
  }
}

.hq-pulse {
  animation: hq-pulse 900ms ease-out 3;
}

@keyframes hq-pulse {
  0%,
  100% {
    background-color: transparent;
  }
  50% {
    background-color: var(--hq-surface-active);
  }
}

@media (prefers-reduced-motion: reduce) {
  .hq-breathe,
  .hq-pulse {
    animation: none;
  }
}
</style>
