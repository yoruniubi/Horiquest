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
import { daysUntil } from "@/lib/tasks";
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

const lines = computed(() => {
  const overdue: string[] = [];
  const upcoming: string[] = [];
  for (const task of props.tasks) {
    if (task.dueAt === null) continue;
    const days = daysUntil(task.dueAt, props.now);
    if (days < 0) overdue.push(t("dialog.overdue", { title: task.title, n: Math.abs(days) }));
    else if (days === 0) upcoming.push(t("dialog.dueToday", { title: task.title }));
    else upcoming.push(t("dialog.remaining", { title: task.title, n: days }));
  }
  return { overdue, upcoming };
});

const firstTaskId = computed(() => props.tasks[0]?.id ?? "");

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

      <div class="flex flex-col gap-1.5 text-xs leading-relaxed">
        <p v-for="line in lines.overdue" :key="line" class="text-hq-danger">{{ line }}</p>
        <p v-for="line in lines.upcoming" :key="line" class="text-hq-text-muted">{{ line }}</p>
      </div>

      <p class="mt-1 text-sm text-hq-text">{{ t("dialog.question") }}</p>

      <DialogFooter class="flex-row justify-between gap-2 sm:justify-between">
        <Button
          variant="ghost"
          size="sm"
          class="h-7 flex-1 rounded-md text-xs text-hq-text-muted hover:text-hq-text"
          @click="acknowledge"
        >{{ t("dialog.acknowledge") }}</Button>
        <Button
          variant="outline"
          size="sm"
          class="h-7 flex-1 rounded-md text-xs"
          @click="goStart"
        >{{ t("dialog.goStart") }}</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
