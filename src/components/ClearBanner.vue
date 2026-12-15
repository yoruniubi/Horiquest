<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

const props = defineProps<{ count: number; paid: number; settled?: boolean; frozen?: number }>();
const emit = defineEmits<{ done: [] }>();

const { t } = useI18n();

const visible = ref(false);
let hideTimer: ReturnType<typeof setTimeout> | undefined;

watch(
  () => props.count,
  (count) => {
    if (count <= 0) return;
    visible.value = true;
    clearTimeout(hideTimer);
    hideTimer = setTimeout(
      () => {
        visible.value = false;
        emit("done");
      },
      props.settled ? 950 : 700,
    );
  },
  { immediate: true },
);

onBeforeUnmount(() => clearTimeout(hideTimer));
</script>

<template>
  <div
    v-if="visible"
    class="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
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
      <span v-if="settled" class="font-mono text-[11px] tracking-normal text-hq-accent/80">
        {{ frozen ? t("clear.settledFrozen", { n: frozen }) : t("clear.settledDesc") }}
      </span>
      <span v-else-if="paid > 0" class="font-mono text-[11px] tabular-nums text-hq-danger">
        {{ t("clear.paid", { n: paid }) }}
      </span>
    </span>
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

@media (prefers-reduced-motion: reduce) {
  .hq-clear {
    animation: none;
    opacity: 1;
  }
}
</style>
