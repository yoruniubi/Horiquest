<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from "vue";
import { prefs } from "@/lib/prefs";
import { rotate } from "@/lib/taunt";
import { useI18n } from "vue-i18n";

const props = defineProps<{ count: number; paid: number; settled?: boolean; frozen?: number }>();
const emit = defineEmits<{ done: [] }>();

const { t } = useI18n();

const visible = ref(false);
const line = ref("");
// 横幅 700ms 就闪完了，那句话要留够能读完的时间
const LINE_MS = 2000;
let hideTimer: ReturnType<typeof setTimeout> | undefined;

watch(
  () => props.count,
  (count) => {
    if (count <= 0) return;
    visible.value = true;
    const tone = prefs.value.tone;
    const key = props.paid > 0 ? "reverse" : "done";
    line.value =
      tone === "off" ? "" : rotate(key, t(`taunt.${tone}.${key}`).split("§"));
    clearTimeout(hideTimer);
    hideTimer = setTimeout(
      () => {
        visible.value = false;
        emit("done");
      },
      line.value ? LINE_MS : props.settled ? 950 : 700,
    );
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
    <span
      class="hq-clear flex flex-col items-center gap-1.5"
      :class="settled && 'hq-settled'"
      :style="{ '--hq-ms': settled ? '950ms' : '700ms' }"
    >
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
      class="hq-taunt text-[11px] text-hq-text-muted"
      :style="{ '--hq-line-ms': `${LINE_MS}ms` }"
    >{{ line }}</span>
  </div>
</template>

<style scoped>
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
  animation: hq-taunt var(--hq-line-ms, 2000ms) ease-out both;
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
  .hq-taunt {
    animation: none;
    opacity: 1;
  }
}
</style>
