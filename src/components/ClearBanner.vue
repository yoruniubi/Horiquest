<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

const props = defineProps<{ count: number }>();
const emit = defineEmits<{ done: [] }>();

const { t } = useI18n();

const visible = ref(false);
let hideTimer: ReturnType<typeof setTimeout> | undefined;

const label = computed(() =>
  props.count > 1 ? t("clear.combo", { n: props.count }) : t("clear.banner"),
);

watch(
  () => props.count,
  (count) => {
    if (count <= 0) return;
    visible.value = true;
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      visible.value = false;
      emit("done");
    }, 600);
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
    <span class="hq-clear font-mono text-xl font-medium text-hq-accent">{{ label }}</span>
  </div>
</template>

<style scoped>
.hq-clear {
  letter-spacing: 0.26em;
  text-shadow: 0 0 18px var(--hq-accent);
  animation: hq-clear 600ms ease-out both;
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
