<script setup lang="ts" generic="T extends string | number">
defineProps<{
  modelValue: T;
  options: { value: T; label: string }[];
}>();

const emit = defineEmits<{ "update:modelValue": [value: T] }>();
</script>

<template>
  <div class="flex gap-1">
    <button
      v-for="item in options"
      :key="item.value"
      type="button"
      class="h-8 flex-1 cursor-pointer rounded-md text-[13px] transition-colors duration-120 ease-out active:scale-[0.98]"
      :class="
        modelValue === item.value
          ? 'bg-hq-surface-hover text-hq-text shadow-[inset_0_-2px_0_var(--hq-accent)]'
          : 'bg-hq-surface text-hq-text-muted hover:text-hq-text'
      "
      @click="emit('update:modelValue', item.value)"
    >{{ item.label }}</button>
  </div>
</template>
