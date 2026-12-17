<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { Button } from "@/components/ui/button";
import { aside, closeAside } from "@/lib/aside";
import { rotate } from "@/lib/persona";
import { playAside } from "@/lib/sfx";
import { idleDays, type Task } from "@/lib/tasks";
import FaceGlyph from "./FaceGlyph.vue";

const props = defineProps<{
  tasks: Task[];
  now: number;
}>();

const { t } = useI18n();

const SHOWN = 3;

const text = ref("");
const line = aside.value;

onMounted(() => {
  if (!line) return;
  text.value = rotate(line.bag, t(line.key, { n: line.n }).split("§"));
  if (line.event === "near" || line.event === "idle") playAside(line.event);
});

const items = computed(() => {
  if (!line) return [];
  const byId = new Map(props.tasks.map((task) => [task.id, task]));
  // 顺序由 pick() 定：停滞那档把停得最久的摆在第一行，台词里的天数说的就是它
  return line.ids
    .map((id) => byId.get(id))
    .filter((task): task is Task => task !== undefined)
    .slice(0, SHOWN);
});
const hidden = computed(() => Math.max(0, (line?.ids.length ?? 0) - SHOWN));

function note(task: Task): string {
  if (line?.event === "near") return t("ddl.dueToday");
  return t("dialog.idleDays", { n: idleDays(task, props.now) });
}
</script>

<template>
  <!-- 只盖住任务区，标题栏始终可点：这不是模态框 -->
  <div
    data-panel="aside"
    class="absolute inset-0 z-30 flex flex-col justify-center gap-3 border-t border-hq-persona/30 bg-hq-bg/95 px-3"
  >
    <div v-if="text" class="flex items-start gap-2">
      <FaceGlyph v-if="line?.face" :name="line.face" class="mt-px" />
      <p class="text-[13px] leading-[1.4] text-hq-text">{{ text }}</p>
    </div>

    <div v-if="items.length" class="flex flex-col gap-1.5 border-y border-hq-border py-2">
      <div
        v-for="task in items"
        :key="task.id"
        class="flex items-baseline justify-between gap-2"
      >
        <span class="truncate text-[13px] text-hq-text">{{ task.title }}</span>
        <span
          class="shrink-0 text-[11px] tabular-nums"
          :class="line?.event === 'near' ? 'text-hq-warning' : 'text-hq-text-muted'"
        >{{ note(task) }}</span>
      </div>
      <p v-if="hidden > 0" class="text-[10px] text-hq-text-dim">
        {{ t("dialog.moreItems", { n: hidden }) }}
      </p>
    </div>

    <Button
      variant="ghost"
      autofocus
      class="h-9 rounded-btn border border-hq-border text-[13px] font-normal text-hq-text-muted hover:border-hq-border-hover hover:bg-hq-surface-hover hover:text-hq-text active:scale-[0.98]"
      @click="closeAside"
    >{{ t("dialog.acknowledge") }}</Button>
  </div>
</template>
