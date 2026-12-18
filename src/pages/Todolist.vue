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
import { addTask, completeTask, dateInputToDueAt, daysUntil, openTasks } from "@/lib/tasks";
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
const settleTask = computed(() => openTasks.value.find((task) => task.id === settleId.value) ?? null);

function onCreated(title: string, due: string) {
  const dueAt = dateInputToDueAt(due);
  if (dueAt === null) return;
  addTask(title, dueAt);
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
        <div v-for="task in openTasks" :key="task.id" :data-task-id="task.id">
          <TaskRow
            :task="task"
            :now="now"
            :highlight="highlightId === task.id || pulseTaskId === task.id"
            @complete="onComplete"
            @settle="onSettle"
          />
        </div>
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
