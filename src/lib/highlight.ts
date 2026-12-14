import { ref } from "vue";

export const pulseTaskId = ref("");

let timer: ReturnType<typeof setTimeout> | undefined;

export function pulseTask(id: string, ms = 2700) {
  pulseTaskId.value = id;
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (pulseTaskId.value === id) pulseTaskId.value = "";
  }, ms);
}
