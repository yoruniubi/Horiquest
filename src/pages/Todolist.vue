<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import { useI18n } from "vue-i18n";
import AsideDialog from "@/components/AsideDialog.vue";
import ClearBanner from "@/components/ClearBanner.vue";
import CreateTaskDialog from "@/components/CreateTaskDialog.vue";
import FaceGlyph from "@/components/FaceGlyph.vue";
import ParticleBurst from "@/components/ParticleBurst.vue";
import PressurePanel from "@/components/PressurePanel.vue";
import SettlePanel from "@/components/SettlePanel.vue";
import TaskRow from "@/components/TaskRow.vue";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { asideOpen } from "@/lib/aside";
import { now, tick } from "@/lib/clock";
import { pulseTask, pulseTaskId } from "@/lib/highlight";
import { openOwed, owedNow, recordToday } from "@/lib/ledger";
import { prefs } from "@/lib/prefs";
import { closePressure, pressureOpen } from "@/lib/pressure";
import { closeSettle, openSettle, openWorstSettle, settleId, staleTasks } from "@/lib/settle";
import {
  addTask,
  completeTask,
  dateInputToDueAt,
  daysUntil,
  doneToday,
  kindOf,
  openTasks,
  repeatDueAt,
  visibleTasks,
  type Task,
  type TaskKind,
} from "@/lib/tasks";
import { rewardFace } from "@/lib/persona";

const { t } = useI18n();

const createOpen = ref(false);
const face = computed(() => rewardFace(prefs.value.tone));
const pressureTasks = computed(() => openTasks.value);

const highlightId = ref("");
const burst = ref<{ x: number; y: number; width: number; height: number } | null>(null);
const hasBurst = ref(false);
const clearSeq = ref(0);
const paid = ref(0);
const early = ref(false);
const settled = ref(false);
const settledFrozen = ref(0);

const isEmpty = computed(() => openTasks.value.length === 0);
const stale = computed(() => staleTasks(openTasks.value, now.value));
const settleTask = computed(
  () => visibleTasks.value.find((task) => task.id === settleId.value) ?? null,
);

type Row = { key: string; kind: TaskKind; count: number } | { key: string; task: Task };

const KIND_ORDER: TaskKind[] = ["once", "exam", "habit"];
const KIND_LABEL: Record<TaskKind, string> = {
  once: "hud.kindOnce",
  exam: "hud.kindExam",
  habit: "hud.kindHabit",
};

// 标题一长，行内的标签就没地方站，所以类型改成整组分开
const rows = computed<Row[]>(() => {
  const buckets: Record<TaskKind, Task[]> = { once: [], exam: [], habit: [] };
  for (const task of visibleTasks.value) buckets[kindOf(task)].push(task);
  const out: Row[] = [];
  for (const kind of KIND_ORDER) {
    if (!buckets[kind].length) continue;
    out.push({ key: `g:${kind}`, kind, count: buckets[kind].length });
    for (const task of buckets[kind]) out.push({ key: task.id, task });
  }
  return out;
});

function onCreated(draft: {
  title: string;
  due: string;
  time: string | null;
  until: string | null;
}) {
  const untilAt = draft.until ? dateInputToDueAt(draft.until) : null;
  // 每天坚持的到期时刻由那个点算；备考的最后一场不能晚过考试日
  const dueAt = draft.time
    ? Math.min(repeatDueAt(draft.time, now.value), untilAt ?? Number.POSITIVE_INFINITY)
    : dateInputToDueAt(draft.due);
  if (dueAt === null) return;
  addTask(draft.title, dueAt, draft.time, untilAt);
  recordToday();
}

function onComplete(id: string) {
  const row = document.querySelector<HTMLElement>(`[data-task-id="${id}"]`);
  const rect = row?.getBoundingClientRect();
  const task = openTasks.value.find((item) => item.id === id);
  const owed = task && task.dueAt !== null ? Math.max(0, -daysUntil(task.dueAt)) : 0;
  const ahead = task && task.dueAt !== null && daysUntil(task.dueAt, now.value) > 0;
  const before = openOwed();

  highlightId.value = id;
  setTimeout(() => {
    if (rect) {
      burst.value = { x: rect.left, y: rect.top, width: rect.width, height: rect.height };
      hasBurst.value = true;
    }

    completeTask(id);
    if (highlightId.value === id) highlightId.value = "";

    paid.value = owed;
    early.value = Boolean(ahead);
    settled.value = before > 0 && openOwed() === 0;
    settledFrozen.value = owedNow();
    clearSeq.value += 1;
    recordToday();
  }, 120);
}

function onBurstDone() {
  hasBurst.value = false;
  burst.value = null;
}

function onClearDone() {
  clearSeq.value = 0;
}

function onGoStart(id: string) {
  closePressure();
  pulseTask(id);
}

function onSettle(id: string) {
  closePressure();
  openSettle(id);
}

function onSettleWorst() {
  closePressure();
  openWorstSettle();
}

function onSettled() {
  tick();
  recordToday();
}

onBeforeUnmount(() => {
  closeSettle();
});
</script>

<template>
  <div class="relative flex min-h-0 flex-1 flex-col">
    <div v-if="isEmpty" class="flex min-h-0 flex-1 flex-col items-center justify-center gap-2.5 px-6">
      <FaceGlyph v-if="face" :name="face" class="mb-0.5 size-6" />
      <span class="hq-empty-title font-medium text-lg text-hq-accent">{{ t("hud.emptyTitle") }}</span>
      <p class="text-xs text-hq-text-muted">{{ t("hud.emptyDesc") }}</p>
    </div>

    <ScrollArea v-else class="min-h-0 flex-1">
      <TransitionGroup
        tag="div"
        name="hq-list"
        class="flex flex-col divide-y divide-hq-border/60"
      >
        <template v-for="row in rows" :key="row.key">
          <div
            v-if="'kind' in row"
            class="flex h-7 items-center gap-2 pr-3.5 pl-3.5 text-[10px] tracking-wide text-hq-text-dim"
          >
            <span>{{ t(KIND_LABEL[row.kind]) }}</span>
            <span class="tabular-nums">{{ row.count }}</span>
            <span class="h-px flex-1 bg-hq-border/60" />
          </div>
          <div v-else :data-task-id="row.task.id">
            <TaskRow
              :task="row.task"
              :now="now"
              :done="doneToday(row.task, now)"
              :highlight="highlightId === row.task.id || pulseTaskId === row.task.id"
              @complete="onComplete"
              @settle="onSettle"
            />
          </div>
        </template>
      </TransitionGroup>
    </ScrollArea>

    <div class="flex shrink-0 items-center gap-1.5 border-t border-hq-border p-2">
      <Button
        variant="ghost"
        class="h-9 flex-1 justify-start px-2.5 text-[13px] font-normal text-hq-text-muted transition-colors duration-120 ease-out hover:bg-hq-surface-hover hover:text-hq-text active:scale-[0.99]"
        @click="createOpen = true"
      >{{ t("hud.add") }}</Button>
      <Button
        v-if="stale.length"
        variant="ghost"
        class="h-9 shrink-0 rounded-btn border border-hq-danger/40 px-2 text-[11px] font-normal tabular-nums text-hq-danger transition-colors duration-120 ease-out hover:bg-hq-danger/10 hover:text-hq-danger active:scale-[0.98]"
        @click="onSettleWorst"
      >{{ t("hud.settle", { n: stale.length }) }}</Button>
    </div>

    <ClearBanner
      :count="clearSeq"
      :paid="paid"
      :early="early"
      :settled="settled"
      :frozen="settledFrozen"
      @done="onClearDone"
    />

    <ParticleBurst
      v-if="hasBurst && burst"
      :x="burst.x"
      :y="burst.y"
      :width="burst.width"
      :height="burst.height"
      :strong="settled"
      @done="onBurstDone"
    />

    <Transition name="hq-pressure">
      <AsideDialog v-if="asideOpen" :tasks="pressureTasks" :now="now" />
    </Transition>

    <Transition name="hq-pressure">
      <PressurePanel
        v-if="pressureOpen"
        :tasks="pressureTasks"
        :now="now"
        @go-start="onGoStart"
      />
    </Transition>

    <Transition name="hq-pressure">
      <SettlePanel
        v-if="settleTask"
        :task="settleTask"
        :now="now"
        :more="Math.max(0, stale.length - 1)"
        @settled="onSettled"
      />
    </Transition>

    <CreateTaskDialog v-model:open="createOpen" @submit="onCreated" />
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

.hq-pressure-enter-active,
.hq-pressure-leave-active {
  transition: opacity 160ms ease-out, transform 160ms ease-out;
}

.hq-pressure-enter-from,
.hq-pressure-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

@media (prefers-reduced-motion: reduce) {
  .hq-list-move,
  .hq-list-leave-active,
  .hq-pressure-enter-active,
  .hq-pressure-leave-active {
    transition: none;
  }
}
</style>
