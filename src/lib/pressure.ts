import { ref } from "vue";
import { summarizeDebt } from "./debt";
import { isCheckTimeReached, prefs, setLastCheckDate, todayKey } from "./prefs";
import { settleId } from "./settle";
import { getItem, setItem } from "./storage";
import { openTasks } from "./tasks";

// 存的就是拦过的那天，跨天自然失效
const STORE_KEY = "horiquest:pressure:v1";

export const pressureOpen = ref(false);

export function showPressure() {
  // 折叠着就是不想被打扰：此时不弹，展开时也不补弹
  if (prefs.value.collapsed) return;
  // 结算面板已经开着，别再盖一层
  if (settleId.value) return;
  // 只有真的欠着才弹：还有几天才到期的，不算债
  if (summarizeDebt(openTasks.value).overdueCount === 0) return;
  // 「一天一次」时点过「知道了」再重开也不再弹；「每次打开」就不记账
  if (prefs.value.pressureRepeat === "day") {
    const today = todayKey();
    if (getItem(STORE_KEY) === today) return;
    setItem(STORE_KEY, today);
  }
  pressureOpen.value = true;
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
