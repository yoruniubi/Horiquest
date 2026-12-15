<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import { ChevronDown, ChevronLeft, Minus, Settings, X } from "@lucide/vue";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { summarizeDebt } from "@/lib/debt";
import { cleanDays, recordToday } from "@/lib/ledger";
import { prefs, setCollapsed } from "@/lib/prefs";
import { closePressure, runDailyCheck, showPressure } from "@/lib/pressure";
import { closeSettle } from "@/lib/settle";
import { openTasks, pendingCount, releaseShelved } from "@/lib/tasks";
import { applyCollapsed, hideWindow, quitApp } from "@/lib/window";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();

const collapsed = computed(() => prefs.value.collapsed);
const isSetting = computed(() => route.name === "Setting");

const tick = ref(0);
const pending = computed(() => {
  void tick.value;
  return pendingCount.value;
});
const clean = computed(() => {
  void tick.value;
  return cleanDays();
});
const worstTitle = computed(() => {
  void tick.value;
  return summarizeDebt(openTasks.value).items[0]?.task.title ?? "";
});

function toggleCollapse() {
  setCollapsed(!collapsed.value);
}

function minimize() {
  void hideWindow();
}

function quit() {
  void quitApp();
}

// 折叠 = 暂时不想被打扰：把提醒收掉，展开时也不重弹
watch(collapsed, (value) => {
  void applyCollapsed(value);
  if (value) {
    closePressure();
    closeSettle();
  }
});

onMounted(() => {
  void applyCollapsed(collapsed.value);
  releaseShelved();
  recordToday();
  showPressure();
  runDailyCheck();
  setInterval(() => {
    releaseShelved();
    recordToday();
    tick.value += 1;
    runDailyCheck();
  }, 60_000);
});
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
        data-tauri-drag-region="deep"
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
          class="shrink-0 font-mono text-[11px] font-semibold tracking-[0.16em] text-hq-text"
          :class="collapsed && 'text-shadow'"
        >
          {{ t("app.name") }}
        </span>

        <span v-if="isSetting" class="flex-1" />

        <span
          v-else
          class="ml-1 flex min-w-0 flex-1 items-baseline gap-1.5 pr-1 text-[11px] tabular-nums"
          :class="collapsed && 'text-shadow'"
        >
          <span
            class="shrink-0 tabular-nums"
            :class="pending === 0 ? 'text-hq-accent' : 'text-hq-text'"
          >{{ pending > 0 ? t("app.left", { n: pending }) : t("hud.emptyTitle") }}</span>
          <span v-if="pending > 0 && worstTitle" class="truncate text-hq-text-muted">· {{ worstTitle }}</span>
          <span v-else-if="pending === 0 && clean > 1" class="truncate text-hq-text-muted">
            {{ t("app.clean", { n: clean }) }}
          </span>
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
                class="size-7 text-hq-text-muted hover:bg-hq-surface-hover hover:text-hq-text"
                :aria-label="t('app.minimize')"
                @click="minimize"
              >
                <Minus />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">{{ t("app.minimize") }}</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="icon-xs"
                class="size-7 text-hq-text-muted hover:bg-hq-surface-hover hover:text-hq-danger"
                :aria-label="t('app.quit')"
                @click="quit"
              >
                <X />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">{{ t("app.quit") }}</TooltipContent>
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