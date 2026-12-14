<script setup lang="ts">
import { computed, onMounted, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import { ChevronLeft, Minus, Settings, X } from "@lucide/vue";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { prefs, setCollapsed } from "@/lib/prefs";
import { openTasks } from "@/lib/tasks";
import { applyCollapsed, hideWindow } from "@/lib/window";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();

const collapsed = computed(() => prefs.value.collapsed);
const isSetting = computed(() => route.name === "Setting");
const count = computed(() => openTasks.value.length);

function toggleCollapse() {
  setCollapsed(!collapsed.value);
}

function close() {
  void hideWindow();
}

watch(collapsed, (value) => void applyCollapsed(value));
onMounted(() => void applyCollapsed(collapsed.value));
</script>

<template>
  <TooltipProvider :delay-duration="300">
    <div class="hq-shell flex h-full flex-col overflow-hidden border border-hq-border bg-hq-bg">
      <header
        data-tauri-drag-region
        class="flex h-10 shrink-0 items-center gap-1 border-b border-hq-border pr-2 pl-3.5 select-none"
      >
        <Button
          v-if="isSetting"
          variant="ghost"
          size="icon-xs"
          class="size-6 text-hq-text-muted hover:text-hq-text"
          :aria-label="t('app.back')"
          @click="router.push('/')"
        >
          <ChevronLeft />
        </Button>

        <span
          data-tauri-drag-region
          class="flex-1 font-mono text-[11px] font-medium tracking-[0.12em] text-hq-text"
        >
          {{ t("app.name") }}
        </span>

        <span
          v-if="!isSetting"
          class="shrink-0 text-[11px] tabular-nums text-hq-text-muted"
        >{{ t("app.unfinished", { n: count }) }}</span>

        <div class="flex shrink-0 items-center">
          <Tooltip v-if="!isSetting">
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="icon-xs"
                class="size-6 text-hq-text-muted hover:text-hq-text"
                :aria-label="t('app.setting')"
                @click="router.push('/setting')"
              >
                <Settings />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">{{ t("app.setting") }}</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="icon-xs"
                class="size-6 text-hq-text-muted hover:text-hq-text"
                :aria-label="collapsed ? t('app.expand') : t('app.collapse')"
                @click="toggleCollapse"
              >
                <Minus />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              {{ collapsed ? t("app.expand") : t("app.collapse") }}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="icon-xs"
                class="size-6 text-hq-text-muted hover:text-hq-danger"
                :aria-label="t('app.close')"
                @click="close"
              >
                <X />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">{{ t("app.close") }}</TooltipContent>
          </Tooltip>
        </div>
      </header>

      <main v-if="!collapsed" class="flex min-h-0 flex-1 flex-col">
        <RouterView />
      </main>
    </div>
  </TooltipProvider>
</template>

<style scoped>
.hq-shell {
  border-radius: var(--radius-lg);
}
</style>
