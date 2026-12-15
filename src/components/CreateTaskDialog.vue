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

const props = defineProps<{ open: boolean }>();

const emit = defineEmits<{
  "update:open": [value: boolean];
  submit: [title: string, due: string];
}>();

const { t } = useI18n();

const title = ref("");
const due = ref("");
const invalid = ref(false);

const minDate = computed(() => {
  const d = new Date();
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
});

function reset() {
  title.value = "";
  due.value = "";
  invalid.value = false;
}

function close() {
  emit("update:open", false);
  reset();
}

function submit() {
  if (!title.value.trim()) return;
  if (!due.value) {
    invalid.value = true;
    return;
  }
  emit("submit", title.value, due.value);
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

      <form class="flex flex-col gap-2" @submit.prevent="submit">
        <Input
          v-model="title"
          :placeholder="t('hud.namePlaceholder')"
          class="h-9 rounded-btn border-border bg-hq-surface text-sm shadow-none placeholder:text-hq-text-dim dark:bg-hq-surface focus-visible:ring-1 focus-visible:ring-hq-accent"
          autofocus
        />

        <label class="flex items-center gap-2">
          <span class="shrink-0 text-[11px] text-hq-text-muted">{{ t("hud.dueLabel") }}</span>
          <Input
            v-model="due"
            type="date"
            :min="minDate"
            :aria-invalid="invalid || undefined"
            class="h-9 w-full rounded-btn border-border bg-hq-surface text-[13px] tabular-nums color-scheme:dark focus-visible:ring-1 focus-visible:ring-hq-accent"
            @input="invalid = false"
          />
        </label>
        <p class="text-[10px]" :class="invalid ? 'text-hq-danger' : 'text-hq-text-dim'">
          {{ invalid ? t("hud.dueRequired") : t("hud.dueHint") }}
        </p>

        <DialogFooter class="mt-1 flex-row justify-between gap-2 sm:justify-between">
          <Button
            type="submit"
            variant="outline"
            class="h-9 flex-1 rounded-btn border-hq-accent/70 bg-hq-accent/10 text-[13px] font-normal text-hq-accent hover:bg-hq-accent/20 hover:text-hq-accent active:scale-[0.98] disabled:border-hq-border disabled:bg-transparent disabled:text-hq-text-dim"
            :disabled="!title.trim() || !due"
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
