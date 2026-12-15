<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{ points: number[] }>();

const W = 100;
const H = 28;
const PAD = 3;

const scale = computed(() => Math.max(1, ...props.points));

const coords = computed(() => {
  const list = props.points;
  const last = Math.max(1, list.length - 1);
  return list.map((value, i) => {
    const x = (i / last) * W;
    const y = H - PAD - (value / scale.value) * (H - PAD * 2);
    return { x, y };
  });
});

const line = computed(() => coords.value.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" "));
const tail = computed(() => coords.value[coords.value.length - 1]);
</script>

<template>
  <svg
    v-if="points.length >= 2"
    class="block w-full text-hq-danger"
    :viewBox="`0 0 ${W} ${H}`"
    preserveAspectRatio="none"
    :style="{ height: `${H}px` }"
    aria-hidden="true"
  >
    <line
      x1="0"
      :y1="H - 0.5"
      :x2="W"
      :y2="H - 0.5"
      class="text-hq-border"
      stroke="currentColor"
      stroke-width="1"
      vector-effect="non-scaling-stroke"
    />
    <polyline
      :points="line"
      fill="none"
      stroke="currentColor"
      stroke-width="1"
      stroke-linejoin="round"
      stroke-linecap="round"
      vector-effect="non-scaling-stroke"
    />
    <line
      v-if="tail"
      :x1="tail.x"
      :y1="Math.max(0, tail.y - 3)"
      :x2="tail.x"
      :y2="Math.min(H, tail.y + 3)"
      stroke="currentColor"
      stroke-width="1"
      vector-effect="non-scaling-stroke"
    />
  </svg>
</template>
