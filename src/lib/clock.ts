import { ref } from "vue";

/** 全应用唯一的时间源，每分钟推进一次，好让跨午夜时的排序与欠账跟着变。 */
export const now = ref(Date.now());

/** 立刻校正一次时间，用于刚结算完这种需要马上重算的时刻。 */
export function tick() {
  now.value = Date.now();
}

export function startClock() {
  setInterval(tick, 60_000);
}