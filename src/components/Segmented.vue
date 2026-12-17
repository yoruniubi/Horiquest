<script setup lang="ts" generic="T extends string | number">
import { computed } from "vue";

const props = defineProps<{
  modelValue: T;
  options: { value: T; label: string }[];
  accent?: "accent" | "persona";
  dense?: boolean;
}>();

const emit = defineEmits<{ "update:modelValue": [value: T] }>();

// 类名必须是字面量，Tailwind 扫不到拼出来的变量名
const underline = computed(() =>
  props.accent === "persona"
    ? "shadow-[inset_0_-2px_0_var(--hq-persona)]"
    : "shadow-[inset_0_-2px_0_var(--hq-accent)]",
);
</script>

<template>
  <div class="flex gap-1">
    <button
      v-for="item in options"
      :key="item.value"
      type="button"
      class="h-8 flex-1 cursor-pointer rounded-md transition-colors duration-120 ease-out active:scale-[0.98]"
      :class="[
        dense ? 'text-[12px]' : 'text-[13px]',
        modelValue === item.value
          ? ['bg-hq-surface-hover text-hq-text', underline]
          : 'bg-hq-surface text-hq-text-muted hover:text-hq-text',
      ]"
      @click="emit('update:modelValue', item.value)"
    >{{ item.label }}</button>
  </div>
</template>
