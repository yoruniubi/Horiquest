<script setup lang="ts">
import { computed, onBeforeUnmount } from "vue";

const props = defineProps<{
  x: number;
  y: number;
  width: number;
  height: number;
  strong?: boolean;
}>();

const emit = defineEmits<{ done: [] }>();

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const shades = props.strong
  ? ["var(--hq-accent)", "var(--hq-accent)", "var(--hq-text)"]
  : ["var(--hq-accent)", "var(--hq-text)", "var(--hq-text-muted)"];
const count = (props.strong ? 12 : 8) + Math.floor(Math.random() * 5);

const particles = computed(() =>
  reduced
    ? []
    : Array.from({ length: count }, (_, i) => {
        const angle = ((30 + (Math.random() * 50 - 25)) * Math.PI) / 180;
        const distance = (props.strong ? 40 : 28) + Math.random() * (props.strong ? 72 : 52);
        return {
          left: `${props.x + Math.random() * (props.width - 6)}px`,
          top: `${props.y + Math.random() * (props.height - 6)}px`,
          size: `${2 + Math.random() * 3}px`,
          delay: `${Math.random() * 60}ms`,
          dx: `${Math.cos(angle) * distance}px`,
          dy: `${Math.sin(angle) * distance}px`,
          color: shades[i % shades.length],
        };
      }),
);

const timer = setTimeout(() => emit("done"), reduced ? 160 : 400);
onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <div class="pointer-events-none fixed inset-0 z-30 overflow-hidden">
    <span
      v-for="(p, i) in particles"
      :key="i"
      class="hq-particle absolute block"
      :style="{
        left: p.left,
        top: p.top,
        width: p.size,
        height: p.size,
        backgroundColor: p.color,
        animationDelay: p.delay,
        '--dx': p.dx,
        '--dy': p.dy,
      }"
    />
  </div>
</template>

<style scoped>
.hq-particle {
  animation: hq-particle 400ms cubic-bezier(0.2, 0.8, 0.4, 1) both;
}

@keyframes hq-particle {
  0% {
    opacity: 1;
    transform: translate(0, 0);
  }
  100% {
    opacity: 0;
    transform: translate(var(--dx), var(--dy));
  }
}
</style>
