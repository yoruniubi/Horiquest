<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { prefs } from "@/lib/prefs";
import { playDone } from "@/lib/sfx";
import { lineKey, rewardFace, rotate } from "@/lib/persona";
import { useI18n } from "vue-i18n";
import FaceGlyph from "./FaceGlyph.vue";

const props = defineProps<{
  count: number;
  paid: number;
  early?: boolean;
  settled?: boolean;
  frozen?: number;
}>();
const emit = defineEmits<{ done: [] }>();

const { t } = useI18n();

const visible = ref(false);
// 完成后的那张脸跟着语气走；闭嘴就没有脸
const face = computed(() => rewardFace(prefs.value.tone));
const line = ref("");
const life = ref(700);
// 横幅 700ms 就闪完了，那句话要留够能读完的时间
const LINE_MS = 2000;
// 台词等 CLEAR 先落地再接话，看起来才像有人回嘴
const LINE_DELAY = 250;
let hideTimer: ReturnType<typeof setTimeout> | undefined;

watch(
  () => props.count,
  (count) => {
    if (count <= 0) return;
    visible.value = true;
    const tone = prefs.value.tone;
    const event = props.early ? "early" : props.paid > 0 ? "doneDebt" : "done";
    const key = lineKey(tone, event);
    line.value = key ? rotate(`${tone}:${event}`, t(key).split("§")) : "";
    playDone(props.early ? "early" : "done", Boolean(props.settled));
    life.value = line.value ? LINE_MS + LINE_DELAY : props.settled ? 950 : 700;
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      visible.value = false;
      emit("done");
    }, life.value);
  },
  { immediate: true },
);

onBeforeUnmount(() => clearTimeout(hideTimer));
</script>

<template>
  <div
    v-if="visible"
    class="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-1.5"
  >
    <div
      class="hq-scrim pointer-events-auto absolute inset-0 bg-hq-bg"
      :style="{ '--hq-scrim-ms': `${life}ms` }"
    />
    <span
      class="hq-clear relative flex flex-col items-center gap-1.5"
      :class="settled && 'hq-settled'"
      :style="{ '--hq-ms': settled ? '950ms' : '700ms' }"
    >
      <FaceGlyph v-if="settled && face" :name="face" class="hq-clear relative size-5" />
      <span
        class="font-mono font-medium text-hq-accent"
        :class="settled ? 'text-2xl' : 'text-xl'"
      >{{ settled ? t("clear.settled") : t("clear.banner") }}</span>
      <span v-if="settled" class="text-[11px] tabular-nums tracking-normal text-hq-accent/80">
        {{ frozen ? t("clear.settledFrozen", { n: frozen }) : t("clear.settledDesc") }}
      </span>
      <span v-else-if="paid > 0" class="text-[11px] tabular-nums text-hq-danger">
        {{ t("clear.paid", { n: paid }) }}
      </span>
    </span>
    <span
      v-if="line"
      class="hq-taunt relative flex max-w-66 items-start gap-2 text-left"
      :style="{ '--hq-line-ms': `${LINE_MS}ms` }"
    >
      <FaceGlyph v-if="face" :name="face" class="mt-px" />
      <span class="text-[12px] leading-[1.45] text-hq-text">{{ line }}</span>
    </span>
  </div>
</template>

<style scoped>
/* 列表刚清空，「ALL CLEAR」会立刻顶上来；盖上这层，字才落得干净 */
.hq-scrim {
  animation: hq-scrim var(--hq-scrim-ms, 700ms) ease-out both;
}

@keyframes hq-scrim {
  0% {
    opacity: 0;
  }
  12% {
    opacity: 1;
  }
  82% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}

.hq-clear {
  letter-spacing: 0.26em;
  text-indent: 0.26em;
  text-shadow: 0 0 18px var(--hq-accent);
  animation: hq-clear var(--hq-ms, 700ms) ease-out both;
}

.hq-settled {
  letter-spacing: 0.34em;
  text-indent: 0.34em;
  text-shadow:
    0 0 26px var(--hq-accent),
    0 0 64px var(--hq-accent);
}

@keyframes hq-clear {
  0% {
    opacity: 0;
    transform: translateY(4px);
  }
  25% {
    opacity: 1;
    transform: translateY(0);
  }
  75% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}

.hq-taunt {
  animation: hq-taunt var(--hq-line-ms, 2000ms) ease-out 250ms both;
}

@keyframes hq-taunt {
  0% {
    opacity: 0;
    transform: translateY(3px);
  }
  8% {
    opacity: 1;
    transform: translateY(0);
  }
  85% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hq-clear,
  .hq-scrim,
  .hq-taunt {
    animation: none;
    opacity: 1;
  }
}
</style>
