import { ref, watch } from "vue";
import { getItem, setItem } from "./storage";

const STORAGE_KEY = "horiquest:prefs:v1";

export interface Prefs {
  collapsed: boolean;
  ddlCheckTime: string;
  lastCheckDate: string;
}

const DEFAULTS: Prefs = {
  collapsed: false,
  ddlCheckTime: "22:00",
  lastCheckDate: "",
};

function loadPrefs(): Prefs {
  try {
    const raw = getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw) as Partial<Prefs>;
    return {
      collapsed: typeof parsed.collapsed === "boolean" ? parsed.collapsed : DEFAULTS.collapsed,
      ddlCheckTime:
        typeof parsed.ddlCheckTime === "string" ? parsed.ddlCheckTime : DEFAULTS.ddlCheckTime,
      lastCheckDate:
        typeof parsed.lastCheckDate === "string" ? parsed.lastCheckDate : DEFAULTS.lastCheckDate,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

export const prefs = ref<Prefs>({ ...DEFAULTS });

watch(prefs, (value) => setItem(STORAGE_KEY, JSON.stringify(value)), { deep: true });

export function initPrefs() {
  prefs.value = loadPrefs();
}

export function setCollapsed(collapsed: boolean) {
  prefs.value.collapsed = collapsed;
}

export function setDdlCheckTime(time: string) {
  prefs.value.ddlCheckTime = time;
}

export function setLastCheckDate(date: string) {
  prefs.value.lastCheckDate = date;
}

export function todayKey(now = Date.now()): string {
  const d = new Date(now);
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function isCheckTimeReached(time: string, now = Date.now()): boolean {
  if (!/^\d{2}:\d{2}$/.test(time)) return false;
  const [h, min] = time.split(":").map(Number);
  const d = new Date(now);
  return d.getHours() > h || (d.getHours() === h && d.getMinutes() >= min);
}
