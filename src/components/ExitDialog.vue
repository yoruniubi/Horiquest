<script setup lang="ts">
import { onBeforeUnmount, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { Button } from "@/components/ui/button";
import { cancelExit, confirmExit } from "@/lib/window";

const { t } = useI18n();

function onKey(event: KeyboardEvent) {
  if (event.key === "Escape") cancelExit();
}

onMounted(() => window.addEventListener("keydown", onKey));
onBeforeUnmount(() => window.removeEventListener("keydown", onKey));
</script>

<template>
  <div
    data-panel="exit"
    class="absolute inset-0 z-40 flex flex-col justify-center gap-3 bg-hq-bg/95 px-4"
  >
    <div class="flex flex-col gap-1">
      <p class="text-sm font-medium text-hq-text">{{ t("exit.title") }}</p>
      <p class="text-[11px] leading-snug text-hq-text-muted">{{ t("exit.hint") }}</p>
    </div>

    <div class="flex gap-2">
      <Button
        variant="ghost"
        autofocus
        class="h-9 flex-1 rounded-btn border border-hq-border text-[13px] font-normal text-hq-text-muted hover:border-hq-border-hover hover:bg-hq-surface-hover hover:text-hq-text active:scale-[0.98]"
        @click="cancelExit"
      >{{ t("exit.cancel") }}</Button>
      <Button
        variant="ghost"
        class="h-9 flex-1 rounded-btn border border-hq-border-hover bg-hq-surface-hover text-[13px] font-normal text-hq-text hover:bg-hq-surface-active hover:text-hq-text active:scale-[0.98]"
        @click="confirmExit"
      >{{ t("exit.confirm") }}</Button>
    </div>
  </div>
</template>
