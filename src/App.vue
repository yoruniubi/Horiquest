<script setup lang="ts">
import { computed, onMounted, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import { ChevronDown, ChevronLeft, Settings, X } from "@lucide/vue";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { prefs, setCollapsed } from "@/lib/prefs";
import { openTasks, overdueCount } from "@/lib/tasks";
import { applyCollapsed, hideWindow } from "@/lib/window";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();

const collapsed = computed(() => prefs.value.collapsed);
const isSetting = computed(() => route.name === "Setting");
const count = computed(() => openTasks.value.length);
const late = computed(() => overdueCount.value);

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
    <div
      class="hq-shell group/shell flex h-full flex-col overflow-hidden border transition-[background-color,border-color] duration-160 ease-out"
      :class="
        collapsed
          ? 'border-transparent bg-hq-bg/25 hover:border-hq-border/70 hover:bg-hq-bg/80'
          : 'border-hq-border bg-hq-bg'
      "
    >
      <header
        data-tauri-drag-region
        class="flex h-10 shrink-0 items-center gap-1 border-b pr-1.5 pl-3 transition-[border-color] duration-160 select-none"
        :class="collapsed ? 'border-transparent' : 'border-hq-border'"
      >
        <Button
          v-if="isSetting"
          variant="ghost"
          size="icon-xs"
          class="size-7 text-hq-text-muted hover:bg-hq-surface-hover hover:text-hq-text"
          :aria-label="t('app.back')"
          @click="router.push('/')"
        >
          <ChevronLeft />
        </Button>

        <span
          data-tauri-drag-region
          class="flex-1 font-mono text-[11px] font-semibold tracking-[0.16em] text-hq-text"
          :class="collapsed && 'text-shadow'"
        >
          {{ t("app.name") }}
        </span>

        <span
          v-if="!isSetting"
          class="flex shrink-0 items-center gap-1.5 pr-1 text-[11px] tabular-nums"
          :class="collapsed && 'text-shadow'"
        >
          <span v-if="late > 0" class="text-hq-danger">{{ t("app.overdue", { n: late }) }}</span>
          <span class="text-hq-text-muted">{{ t("app.unfinished", { n: count }) }}</span>
        </span>

        <div class="flex shrink-0 items-center">
          <Tooltip v-if="!isSetting">
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="icon-xs"
                class="size-7 text-hq-text-muted hover:bg-hq-surface-hover hover:text-hq-text"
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
                class="size-7 text-hq-text-muted hover:bg-hq-surface-hover hover:text-hq-text"
                :aria-label="collapsed ? t('app.expand') : t('app.collapse')"
                @click="toggleCollapse"
              >
                <ChevronDown
                  class="transition-transform duration-200 ease-out"
                  :class="collapsed ? 'rotate-180' : 'rotate-0'"
                />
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
                class="size-7 text-hq-text-muted hover:bg-hq-surface-hover hover:text-hq-danger"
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

      <main v-if="!collapsed" class="hq-unfold flex min-h-0 flex-1 flex-col">
        <RouterView />
      </main>
    </div>
  </TooltipProvider>
</template>

<style scoped>
.hq-shell {
  border-radius: var(--radius-lg);
}

/* 常态透明浮在桌面上，靠文字阴影保证可读 */
.text-shadow {
  text-shadow: 0 1px 3px rgb(0 0 0 / 0.9), 0 0 12px rgb(0 0 0 / 0.6);
}

.hq-unfold {
  transform-origin: top center;
  animation: hq-unfold 190ms cubic-bezier(0.2, 0.9, 0.3, 1) both;
}

@keyframes hq-unfold {
  from {
    opacity: 0;
    transform: translateY(-6px) scaleY(0.94);
  }
  to {
    opacity: 1;
    transform: translateY(0) scaleY(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .hq-unfold {
    animation: none;
  }
}
</style>