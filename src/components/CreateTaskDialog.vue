<script setup lang="ts">
import { computed, ref } from "vue";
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
import { Input } from "@/components/ui/input";
import Segmented from "@/components/Segmented.vue";

const props = defineProps<{ open: boolean }>();

const emit = defineEmits<{
  "update:open": [value: boolean];
  submit: [draft: { title: string; due: string; time: string | null; until: string | null }];
}>();

const { t } = useI18n();

const title = ref("");
const kind = ref("once");
const due = ref("");
const until = ref("");
const time = ref("21:00");
const invalid = ref(false);

const kindOptions = computed(() => [
  { value: "once", label: t("hud.kindOnce") },
  { value: "exam", label: t("hud.kindExam") },
  { value: "habit", label: t("hud.kindHabit") },
]);

const missing = computed(
  () => (kind.value === "once" && !due.value) || (kind.value === "exam" && !until.value),
);

const hint = computed(() => {
  if (invalid.value) return t(kind.value === "once" ? "hud.dueRequired" : "hud.untilRequired");
  if (kind.value === "once") return t("hud.dueHint");
  return t(kind.value === "exam" ? "hud.examHint" : "hud.habitHint");
});

const minDate = computed(() => {
  const d = new Date();
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
});

function reset() {
  title.value = "";
  kind.value = "once";
  due.value = "";
  until.value = "";
  invalid.value = false;
}

function close() {
  emit("update:open", false);
  reset();
}

function submit() {
  if (!title.value.trim()) return;
  if (missing.value) {
    invalid.value = true;
    return;
  }
  emit("submit", {
    title: title.value,
    due: kind.value === "once" ? due.value : "",
    time: kind.value === "once" ? null : time.value,
    until: kind.value === "exam" ? until.value : null,
  });
  close();
}
</script>

<template>
  <Dialog :open="open" @update:open="(v: boolean) => (v ? emit('update:open', v) : close())">
    <DialogContent
      class="w-[320px] max-w-[calc(100vw-2rem)] gap-3 rounded-lg border-border bg-hq-bg p-4 shadow-none"
      :show-close-button="false"
    >
      <DialogHeader class="gap-1">
        <DialogTitle class="text-sm font-semibold text-hq-text">
          {{ t("hud.createTitle") }}
        </DialogTitle>
        <DialogDescription class="text-[11px] text-hq-text-muted">
          {{ t("hud.createDesc") }}
        </DialogDescription>
      </DialogHeader>

      <form class="flex flex-col gap-3" @submit.prevent="submit">
        <Input
          v-model="title"
          :placeholder="t('hud.namePlaceholder')"
          class="h-9 rounded-btn border-border bg-hq-surface text-sm shadow-none placeholder:text-hq-text-dim dark:bg-hq-surface focus-visible:ring-1 focus-visible:ring-hq-accent"
          autofocus
        />

        <Segmented v-model="kind" :options="kindOptions" />

        <label v-if="kind === 'once'" class="flex items-center gap-2">
          <span class="w-13 shrink-0 text-[11px] text-hq-text-muted">{{ t("hud.dueLabel") }}</span>
          <Input
            v-model="due"
            type="date"
            :min="minDate"
            :aria-invalid="invalid || undefined"
            class="h-9 min-w-0 flex-1 rounded-btn border-border bg-hq-surface text-[13px] tabular-nums focus-visible:ring-1 focus-visible:ring-hq-accent"
            @input="invalid = false"
          />
        </label>

        <label v-if="kind === 'exam'" class="flex items-center gap-2">
          <span class="w-13 shrink-0 text-[11px] text-hq-text-muted">{{ t("hud.untilLabel") }}</span>
          <Input
            v-model="until"
            type="date"
            :min="minDate"
            :aria-invalid="invalid || undefined"
            class="h-9 min-w-0 flex-1 rounded-btn border-border bg-hq-surface text-[13px] tabular-nums focus-visible:ring-1 focus-visible:ring-hq-accent"
            @input="invalid = false"
          />
        </label>

        <label v-if="kind !== 'once'" class="flex items-center gap-2">
          <span class="w-13 shrink-0 text-[11px] text-hq-text-muted">{{ t("hud.timeLabel") }}</span>
          <Input
            v-model="time"
            type="time"
            class="h-9 min-w-0 flex-1 rounded-btn border-border bg-hq-surface text-[13px] tabular-nums focus-visible:ring-1 focus-visible:ring-hq-accent"
          />
        </label>

        <p class="text-[10px]" :class="invalid ? 'text-hq-danger' : 'text-hq-text-dim'">
          {{ hint }}
        </p>

        <DialogFooter class="flex-row justify-between gap-2 sm:justify-between">
          <Button
            type="submit"
            variant="outline"
            class="h-9 flex-1 rounded-btn border-hq-accent/70 bg-hq-accent/10 text-[13px] font-normal text-hq-accent hover:bg-hq-accent/20 hover:text-hq-accent active:scale-[0.98] disabled:border-hq-border disabled:bg-transparent disabled:text-hq-text-dim"
            :disabled="!title.trim() || missing"
          >{{ t("hud.submit") }}
          </Button>
          <Button
            type="button"
            variant="ghost"
            class="h-9 flex-1 rounded-btn border border-hq-border text-[13px] font-normal text-hq-text-muted hover:border-hq-border-hover hover:bg-hq-surface-hover hover:text-hq-text active:scale-[0.98]"
            @click="close"
          >{{ t("hud.cancel") }}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
