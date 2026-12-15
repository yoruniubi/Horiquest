import { ref } from "vue";
import { isCheckTimeReached, prefs, setLastCheckDate, todayKey } from "./prefs";
import { settleId } from "./settle";
import { openTasks } from "./tasks";

export const pressureOpen = ref(false);

export function showPressure() {
  // 折叠着就是不想被打扰：此时不弹，展开时也不补弹
  if (prefs.value.collapsed) return;
  // 结算面板已经开着，别再盖一层
  if (settleId.value) return;
  if (openTasks.value.some((task) => task.dueAt !== null)) pressureOpen.value = true;
}

export function closePressure() {
  pressureOpen.value = false;
}

export function runDailyCheck() {
  const { ddlCheckTime, lastCheckDate } = prefs.value;
  if (!ddlCheckTime) return;
  if (!isCheckTimeReached(ddlCheckTime, Date.now())) return;
  const today = todayKey();
  if (lastCheckDate === today) return;
  setLastCheckDate(today);
  showPressure();
}
