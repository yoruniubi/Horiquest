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
  /** 今天这一场已经做完：整行淡化，按钮换成勾 */
  done?: boolean;
}>();

const emit = defineEmits<{
  complete: [id: string];
  settle: [id: string];
}>();

const { t } = useI18n();

const due = computed(() => formatDue(t, props.task, props.now));
const idle = computed(() => idleDays(props.task, props.now));
// 习惯天天到期，不该被当成「搁着不动」
const stale = computed(() => props.task.repeat === null && idle.value >= STALE_DAYS);
</script>

<template>
  <div
    class="group relative flex h-14 items-center gap-2.5 pr-2.5 pl-3.5 transition-colors duration-120 ease-out hover:bg-hq-surface-hover"
    :class="[highlight && 'hq-pulse', done && 'opacity-40']"
    :data-status="task.status"
  >
    <div class="flex min-w-0 flex-1 flex-col justify-center gap-0.5">
      <span class="truncate text-sm font-medium text-hq-text">{{ task.title }}</span>
      <!-- 到期信息放第二行：320px 宽里，右侧那点地方连十一个字都装不下 -->
      <span v-if="stale || due" class="truncate text-[10px] tabular-nums">
        <span v-if="stale" class="text-hq-danger/70">{{ t("dialog.idleDays", { n: idle }) }}</span>
        <span v-if="stale && due" class="text-hq-text-dim"> · </span>
        <span v-if="due" :class="toneClass[due.tone]">{{ due.text }}</span>
      </span>
    </div>

    <span
      v-if="done"
      class="h-7 shrink-0 px-2 text-xs leading-7 text-hq-accent"
    >✓</span>
    <Button
      v-else
      variant="ghost"
      class="h-7 shrink-0 px-2 text-xs font-normal text-hq-text-muted transition-colors duration-120 ease-out hover:bg-hq-surface-active hover:text-hq-text active:scale-95"
      @click="emit('complete', task.id)"
    >{{ t("hud.complete") }}</Button>

    <Button
      variant="ghost"
      class="size-7 shrink-0 rounded-btn p-0 text-[13px] leading-none font-normal text-hq-text-dim transition-colors duration-120 ease-out hover:bg-hq-surface-active hover:text-hq-text active:scale-95"
      @click="emit('settle', task.id)"
    >⋯</Button>
  </div>
</template>

<style scoped>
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
  .hq-pulse {
    animation: none;
  }
}
</style>
