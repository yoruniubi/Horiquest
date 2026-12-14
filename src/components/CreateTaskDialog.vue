<script setup lang="ts">
import { ref, watch } from "vue";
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

watch(
  () => props.open,
  (open) => {
    if (!open) {
      title.value = "";
      due.value = "";
    }
  },
);

function submit() {
  if (!title.value.trim()) return;
  emit("submit", title.value, due.value);
  emit("update:open", false);
}
</script>

<template>
  <Dialog :open="open" @update:open="(v: boolean) => emit('update:open', v)">
    <DialogContent
      class="w-[320px] max-w-[calc(100vw-2rem)] gap-3 rounded-lg border-border bg-hq-bg p-4 shadow-none"
      :show-close-button="false"
    >
      <DialogHeader class="gap-0.5">
        <DialogTitle class="text-sm font-medium text-hq-text">{{ t("hud.createTitle") }}</DialogTitle>
        <DialogDescription class="text-[11px] text-hq-text-muted">
          {{ t("hud.createDesc") }}
        </DialogDescription>
      </DialogHeader>

      <form class="flex flex-col gap-2" @submit.prevent="submit">
        <Input
          v-model="title"
          :placeholder="t('hud.namePlaceholder')"
          class="h-8 rounded-md border-border bg-hq-surface text-sm shadow-none placeholder:text-hq-text-dim dark:bg-hq-surface focus-visible:ring-1 focus-visible:ring-hq-accent"
          autofocus
        />

        <label class="flex items-center gap-2">
          <span class="shrink-0 text-[11px] text-hq-text-muted">{{ t("hud.dueLabel") }}</span>
          <Input
            v-model="due"
            type="date"
            class="h-8 w-full rounded-md border-border bg-hq-surface text-xs tabular-nums color-scheme:dark focus-visible:ring-1 focus-visible:ring-hq-accent"
          />
        </label>
        <p class="text-[10px] text-hq-text-dim">{{ t("hud.dueHint") }}</p>

        <DialogFooter class="mt-1 flex-row justify-between gap-2 sm:justify-between">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            class="h-7 flex-1 rounded-md text-xs text-hq-text-muted hover:text-hq-text"
            @click="emit('update:open', false)"
          >{{ t("hud.cancel") }}</Button>
          <Button
            type="submit"
            variant="outline"
            size="sm"
            class="h-7 flex-1 rounded-md text-xs"
            :disabled="!title.trim()"
          >{{ t("hud.submit") }}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
