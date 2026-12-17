<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import { listen } from "@tauri-apps/api/event";
import { ChevronDown, ChevronLeft, Minus, Settings, X } from "@lucide/vue";
import ExitDialog from "@/components/ExitDialog.vue";
import FaceGlyph from "@/components/FaceGlyph.vue";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { checkAside, closeAside } from "@/lib/aside";
import { now } from "@/lib/clock";
import { recordToday } from "@/lib/ledger";
import { prefs, setCollapsed, todayKey } from "@/lib/prefs";
import { closePressure, runDailyCheck, showPressure } from "@/lib/pressure";
import { closeSettle } from "@/lib/settle";
import { pendingCount } from "@/lib/tasks";
import { faceOf } from "@/lib/persona";
import {
  anchor,
  applyCollapsed,
  askExit,
  exitAsk,
  hideWindow,
  initWindow,
} from "@/lib/window";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();

const collapsed = computed(() => prefs.value.collapsed);
const isSetting = computed(() => route.name === "Setting");

// 贴在左右两侧时折叠成竖条，其余情况是横条
const vertical = computed(
  () => collapsed.value && (anchor.value === "left" || anchor.value === "right"),
);
const chevron = computed(() => {
  if (!collapsed.value) return "rotate-0";
  if (!vertical.value) return "rotate-180";
  return anchor.value === "left" ? "-rotate-90" : "rotate-90";
});

// 粉只跟人格走：大姐姐那套压低饱和度；闭嘴时不给值，整页就不该有粉色
const persona = computed(() => faceOf(prefs.value.tone, "d1"));
const personaColor = computed(() =>
  prefs.value.tone === "mild" ? "var(--hq-pink-soft)" : "var(--hq-pink)",
);

const tick = ref(0);
const pending = computed(() => {
  void tick.value;
  return pendingCount.value;
});

function toggleCollapse() {
  setCollapsed(!collapsed.value);
}

function minimize() {
  void hideWindow();
}

// 折叠 = 暂时不想被打扰：把提醒收掉，展开时也不重弹
watch(collapsed, (value) => {
  void applyCollapsed(value);
  if (value) {
    closeAside();
    closePressure();
    closeSettle();
  }
});

onMounted(async () => {
  await initWindow();
  await applyCollapsed(collapsed.value);
  // 托盘菜单的「退出」也走同一个确认框
  void listen("exit-requested", askExit);
  recordToday();
  showPressure();
  runDailyCheck();
  checkAside();
  // 跨过午夜后，今天截止与停滞天数都会变，重新看要不要开口
  watch(
    () => todayKey(now.value),
    () => checkAside(),
  );
  setInterval(() => {
    recordToday();
    tick.value += 1;
    runDailyCheck();
  }, 60_000);
});
</script>

<template>
  <TooltipProvider :delay-duration="300">
    <div
      class="hq-shell group/shell relative flex h-full flex-col overflow-hidden border transition-[background-color,border-color] duration-160 ease-out"
      :style="{ '--hq-persona': personaColor }"
      :class="
        collapsed
          ? 'border-transparent bg-hq-bg/25 hover:border-hq-border/70 hover:bg-hq-bg/80'
          : 'border-hq-border bg-hq-bg'
      "
    >
      <header
        data-tauri-drag-region="deep"
        class="flex shrink-0 transition-[border-color] duration-160 select-none"
        :class="[
          vertical ? 'h-full w-10 flex-col items-center py-1.5' : 'h-10 items-center gap-1 pr-1.5 pl-3',
          vertical ? 'border-l' : 'border-b',
          collapsed ? 'border-transparent' : 'border-hq-border',
        ]"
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
          :class="[collapsed && 'text-shadow', vertical && 'hq-vertical']"
        >
          {{ t("app.name") }}
        </span>

        <FaceGlyph v-if="persona" :name="persona" :class="vertical ? 'my-1' : 'ml-1.5'" />

        <span v-if="isSetting" class="flex-1" />

        <span
          v-else
          class="flex min-w-0 flex-1 justify-center text-[11px] tabular-nums"
          :class="[
            vertical ? 'items-center' : 'ml-1 items-baseline gap-1.5 pr-1',
            collapsed && 'text-shadow',
          ]"
        >
          <span
            class="shrink-0 tabular-nums"
            :class="[pending === 0 ? 'text-hq-accent' : 'text-hq-text', vertical && 'hq-vertical']"
          >{{ pending > 0 ? t("app.left", { n: pending }) : t("hud.emptyTitle") }}</span>
        </span>

        <div class="flex shrink-0 items-center" :class="vertical && 'flex-col'">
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
                <ChevronDown class="transition-transform duration-200 ease-out" :class="chevron" />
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
                @click="askExit"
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

      <ExitDialog v-if="exitAsk" />
    </div>
  </TooltipProvider>
</template>

<style scoped>
.hq-shell {
  border-radius: var(--radius-lg);
}

/* 折叠状态浮在桌面上，光晕颜色由主题决定：深色底用黑晕，浅色底用白晕 */
.text-shadow {
  text-shadow: var(--hq-text-shadow);
}

/* 竖条里的文字竖排直立，不用歪头看 */
.hq-vertical {
  writing-mode: vertical-rl;
  text-orientation: upright;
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