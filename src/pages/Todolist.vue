<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import ClearBanner from "@/components/ClearBanner.vue";
import CreateTaskDialog from "@/components/CreateTaskDialog.vue";
import ParticleBurst from "@/components/ParticleBurst.vue";
import PressureDialog from "@/components/PressureDialog.vue";
import TaskRow from "@/components/TaskRow.vue";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { pulseTask, pulseTaskId } from "@/lib/highlight";
import {
  isCheckTimeReached,
  prefs,
  setLastCheckDate,
  todayKey,
} from "@/lib/prefs";
import { addTask, completeTask, dateInputToDueAt, openTasks, startTask } from "@/lib/tasks";

const { t } = useI18n();

const now = ref(Date.now());
const createOpen = ref(false);
const pressureOpen = ref(false);
const pressureTasks = computed(() => openTasks.value);

const highlightId = ref("");
const burst = ref<{ x: number; y: number; width: number; height: number } | null>(null);
const hasBurst = ref(false);
const clearCount = ref(0);

let comboCount = 0;
let lastClearAt = 0;
let clockTimer: ReturnType<typeof setInterval> | undefined;
let checkTimer: ReturnType<typeof setInterval> | undefined;

const isEmpty = computed(() => openTasks.value.length === 0);

function showPressure() {
  if (openTasks.value.some((task) => task.dueAt !== null)) pressureOpen.value = true;
}

function runDailyCheck() {
  const { ddlCheckTime, lastCheckDate } = prefs.value;
  if (!ddlCheckTime) return;
  if (!isCheckTimeReached(ddlCheckTime, Date.now())) return;
  const today = todayKey();
  if (lastCheckDate === today) return;
  setLastCheckDate(today);
  showPressure();
}

function onCreated(title: string, due: string) {
  addTask(title, dateInputToDueAt(due));
}

function onStart(id: string) {
  startTask(id);
}

function onComplete(id: string) {
  const row = document.querySelector<HTMLElement>(`[data-task-id="${id}"]`);
  const rect = row?.getBoundingClientRect();

  // §6.2：先 120ms 高亮，再碎裂并移除
  highlightId.value = id;
  setTimeout(() => {
    if (rect) {
      burst.value = { x: rect.left, y: rect.top, width: rect.width, height: rect.height };
      hasBurst.value = true;
    }

    completeTask(id);
    if (highlightId.value === id) highlightId.value = "";

    const gap = Date.now() - lastClearAt;
    comboCount = gap < 3000 ? comboCount + 1 : 1;
    lastClearAt = Date.now();
    clearCount.value = comboCount;
  }, 120);
}

function onBurstDone() {
  hasBurst.value = false;
  burst.value = null;
}

function onClearDone() {
  clearCount.value = 0;
  comboCount = 0;
}

function onGoStart(id: string) {
  pulseTask(id);
}

onMounted(() => {
  showPressure();
  runDailyCheck();
  clockTimer = setInterval(() => (now.value = Date.now()), 60_000);
  checkTimer = setInterval(runDailyCheck, 60_000);
});

onBeforeUnmount(() => {
  clearInterval(clockTimer);
  clearInterval(checkTimer);
});
</script>

<template>
  <div class="relative flex min-h-0 flex-1 flex-col">
    <ScrollArea class="min-h-0 flex-1">
      <div v-if="isEmpty" class="flex h-full flex-col items-center justify-center gap-2.5 px-6">
        <span class="hq-empty-title font-mono text-lg text-hq-accent">{{ t("hud.emptyTitle") }}</span>
        <p class="text-xs text-hq-text-muted">{{ t("hud.emptyDesc") }}</p>
      </div>

      <TransitionGroup
        v-else
        tag="div"
        name="hq-list"
        class="flex flex-col divide-y divide-hq-border/60"
      >
        <div v-for="task in openTasks" :key="task.id" :data-task-id="task.id">
          <TaskRow
            :task="task"
            :now="now"
            :highlight="highlightId === task.id || pulseTaskId === task.id"
            @start="onStart"
            @complete="onComplete"
          />
        </div>
      </TransitionGroup>
    </ScrollArea>

    <div class="shrink-0 border-t border-hq-border p-2">
      <Button
        variant="ghost"
        class="h-9 w-full justify-start px-2.5 text-[13px] font-normal text-hq-text-muted transition-colors duration-120 ease-out hover:bg-hq-surface-hover hover:text-hq-text active:scale-[0.99]"
        @click="createOpen = true"
      >{{ t("hud.add") }}</Button>
    </div>

    <ClearBanner :count="clearCount" @done="onClearDone" />

    <ParticleBurst
      v-if="hasBurst && burst"
      :x="burst.x"
      :y="burst.y"
      :width="burst.width"
      :height="burst.height"
      @done="onBurstDone"
    />

    <CreateTaskDialog v-model:open="createOpen" @submit="onCreated" />
    <PressureDialog
      v-model:open="pressureOpen"
      :tasks="pressureTasks"
      :now="now"
      @go-start="onGoStart"
    />
  </div>
</template>

<style scoped>
.hq-empty-title {
  letter-spacing: 0.28em;
  text-indent: 0.28em;
}

.hq-list-move {
  transition: transform 200ms ease-out;
}

.hq-list-leave-active {
  transition: opacity 120ms linear;
}

.hq-list-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .hq-list-move,
  .hq-list-leave-active {
    transition: none;
  }
}
</style>
