<script setup lang="ts">
import type { Face } from "@/lib/persona";

defineProps<{ name: Face }>();
</script>

<template>
  <svg
    class="size-4 shrink-0 text-hq-persona"
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden="true"
  >
    <!-- 雌小鬼 -->
    <template v-if="name === 'smug'">
      <path
        d="M2.8 4.3h3.6M9.4 5.4h3.6"
        stroke="currentColor"
        stroke-width="1.2"
        stroke-linecap="round"
      />
      <circle cx="5" cy="8.2" r="1.3" fill="currentColor" />
      <circle cx="11" cy="8.2" r="1.3" fill="currentColor" />
      <path
        d="M5.7 11.3c1.3 1 3.2.9 4.5-.3"
        stroke="currentColor"
        stroke-width="1.2"
        stroke-linecap="round"
      />
    </template>

    <template v-else-if="name === 'squint'">
      <path
        d="M3 8h3.4M9.6 8h3.4"
        stroke="currentColor"
        stroke-width="1.2"
        stroke-linecap="round"
      />
      <path
        d="M5.9 11.6c1.4-.8 2.8-.8 4.2 0"
        stroke="currentColor"
        stroke-width="1.2"
        stroke-linecap="round"
      />
    </template>

    <template v-else-if="name === 'pout'">
      <path
        d="M2.6 5.2l3.6 1.2M13.4 5.2l-3.6 1.2"
        stroke="currentColor"
        stroke-width="1.2"
        stroke-linecap="round"
      />
      <circle cx="5" cy="8.4" r="1.25" fill="currentColor" />
      <circle cx="11" cy="8.4" r="1.25" fill="currentColor" />
      <path
        d="M5.9 12.1c1.4-1 2.8-1 4.2 0"
        stroke="currentColor"
        stroke-width="1.2"
        stroke-linecap="round"
      />
    </template>

    <template v-else-if="name === 'dead'">
      <path
        d="M3.5 6.8l3 3M6.5 6.8l-3 3M9.5 6.8l3 3M12.5 6.8l-3 3"
        stroke="currentColor"
        stroke-width="1.2"
        stroke-linecap="round"
      />
      <path d="M6.3 11.7h3.4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" />
    </template>

    <template v-else-if="name === 'wink'">
      <path d="M9.4 5.2h3.6" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" />
      <path
        d="M3.1 8.6c.7-1.2 2.4-1.2 3.1 0"
        stroke="currentColor"
        stroke-width="1.2"
        stroke-linecap="round"
      />
      <circle cx="11" cy="8.2" r="1.3" fill="currentColor" />
      <path
        d="M5.7 11.4c1.3 1 3.2.9 4.5-.3"
        stroke="currentColor"
        stroke-width="1.2"
        stroke-linecap="round"
      />
    </template>

    <!-- 大姐姐 -->
    <template v-else-if="name === 'soft'">
      <path
        d="M3.2 8.8c.7-1.5 2.7-1.5 3.4 0M9.4 8.8c.7-1.5 2.7-1.5 3.4 0"
        stroke="currentColor"
        stroke-width="1.2"
        stroke-linecap="round"
      />
      <path
        d="M5.9 11.6c1.1.9 3.1.9 4.2 0"
        stroke="currentColor"
        stroke-width="1.2"
        stroke-linecap="round"
      />
    </template>

    <template v-else-if="name === 'care'">
      <path
        d="M3.2 6c1.2-.9 2.4-.7 3.4.3M12.8 6c-1.2-.9-2.4-.7-3.4.3"
        stroke="currentColor"
        stroke-width="1.2"
        stroke-linecap="round"
      />
      <circle cx="5" cy="8.8" r="1.25" fill="currentColor" />
      <circle cx="11" cy="8.8" r="1.25" fill="currentColor" />
      <path
        d="M6.6 11.9c.9.6 1.9.6 2.8 0"
        stroke="currentColor"
        stroke-width="1.2"
        stroke-linecap="round"
      />
    </template>

    <template v-else-if="name === 'calm'">
      <path
        d="M3.2 8.4h3.4M9.4 8.4h3.4"
        stroke="currentColor"
        stroke-width="1.2"
        stroke-linecap="round"
      />
      <path
        d="M6.3 11.9c1.1.4 2.3.4 3.4 0"
        stroke="currentColor"
        stroke-width="1.2"
        stroke-linecap="round"
      />
    </template>

    <template v-else-if="name === 'sigh'">
      <path
        d="M3.2 8.2c.9.9 2.5.9 3.4 0M9.4 8.2c.9.9 2.5.9 3.4 0"
        stroke="currentColor"
        stroke-width="1.2"
        stroke-linecap="round"
      />
      <path
        d="M6.5 12c.9-.6 2.1-.6 3 0"
        stroke="currentColor"
        stroke-width="1.2"
        stroke-linecap="round"
      />
    </template>

    <template v-else>
      <path
        d="M3.2 8.8c.7-1.5 2.7-1.5 3.4 0M9.4 8.8c.7-1.5 2.7-1.5 3.4 0"
        stroke="currentColor"
        stroke-width="1.2"
        stroke-linecap="round"
      />
      <path
        d="M6.2 11.7c1 .8 2.6.8 3.6 0"
        stroke="currentColor"
        stroke-width="1.2"
        stroke-linecap="round"
      />
      <path
        d="M13 3.6c-1.5-1-2.1-1.9-1.4-2.6.6-.5 1.3-.2 1.4.4.1-.6.8-.9 1.4-.4.7.7.1 1.6-1.4 2.6z"
        fill="currentColor"
      />
    </template>
  </svg>
</template>
