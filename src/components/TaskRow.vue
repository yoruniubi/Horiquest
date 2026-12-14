<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { Button } from "@/components/ui/button";
import { formatDue, toneClass } from "@/lib/ddl";
import type { Task } from "@/lib/tasks";

const props = defineProps<{
  task: Task;
  now: number;
  highlight?: boolean;
}>();

const emit = defineEmits<{
  start: [id: string];
  complete: [id: string];
}>();

const { t } = useI18n();

const due = computed(() => formatDue(t, props.task.dueAt, props.now));
const isActive = computed(() => props.task.status === "active");
</script>

<template>
  <div
    class="group relative mx-1.5 flex h-14 items-center gap-3 rounded-md pr-1.5 pl-2.5 transition-colors duration-120 ease-out hover:bg-hq-surface-hover"
    :class="[highlight && 'hq-pulse']"
    :data-status="task.status"
  >
    <span
      class="absolute top-3.5 bottom-3.5 left-0 w-0.75 rounded-full bg-hq-accent transition-opacity duration-150 ease-out"
      :class="isActive ? 'opacity-100' : 'opacity-0'"
    />

    <span
      class="w-3 shrink-0 text-center text-[13px] leading-none"
      :class="isActive ? 'hq-breathe text-hq-accent' : 'text-hq-text-dim'"
    >{{ isActive ? "●" : "○" }}</span>

    <div class="flex min-w-0 flex-1 flex-col justify-center gap-0.5">
      <span class="truncate text-sm text-hq-text">{{ task.title }}</span>
      <span class="flex items-center gap-2">
        <span
          v-if="isActive"
          class="text-[11px] text-hq-accent"
        >{{ t("hud.active") }}</span>
        <Button
          v-else
          variant="ghost"
          size="xs"
          class="h-5 px-1.5 text-[11px] text-hq-text-muted hover:bg-hq-surface-active hover:text-hq-text"
          @click="emit('start', task.id)"
        >{{ t("hud.start") }}</Button>
      </span>
    </div>

    <span
      v-if="due"
      class="shrink-0 text-xs tabular-nums"
      :class="toneClass[due.tone]"
    >{{ due.text }}</span>

    <Button
      variant="ghost"
      size="xs"
      class="h-6 shrink-0 px-2 text-[11px] text-hq-text-muted transition-colors duration-120 ease-out hover:bg-hq-surface-active hover:text-hq-text"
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
