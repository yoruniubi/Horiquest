import { ref, watch } from "vue";
import type { ThemeMode } from "../theme";
import type { Tone } from "./persona";

export type Sound = "all" | "sfx" | "off";
import { getItem, setItem } from "./storage";

const STORAGE_KEY = "horiquest:prefs:v1";

export interface Prefs {
  collapsed: boolean;
  theme: ThemeMode;
  /** 关掉就什么都不弹：压力面板、插话、到点检查 */
  remind: boolean;
  ddlCheckTime: string;
  lastCheckDate: string;
  tone: Tone;
  sound: Sound;
}

const DEFAULTS: Prefs = {
  collapsed: false,
  theme: "system",
  remind: true,
  ddlCheckTime: "22:00",
  lastCheckDate: "",
  tone: "full",
  sound: "off",
};

const THEMES: ThemeMode[] = ["system", "dark", "light"];
const TONES: Tone[] = ["full", "mild", "off"];
const SOUNDS: Sound[] = ["all", "sfx", "off"];

function loadPrefs(): Prefs {
  try {
    const raw = getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw) as Partial<Prefs>;
    return {
      collapsed: typeof parsed.collapsed === "boolean" ? parsed.collapsed : DEFAULTS.collapsed,
      theme: THEMES.includes(parsed.theme as ThemeMode) ? (parsed.theme as ThemeMode) : DEFAULTS.theme,
      remind: typeof parsed.remind === "boolean" ? parsed.remind : DEFAULTS.remind,
      ddlCheckTime:
        typeof parsed.ddlCheckTime === "string" ? parsed.ddlCheckTime : DEFAULTS.ddlCheckTime,
      lastCheckDate:
        typeof parsed.lastCheckDate === "string" ? parsed.lastCheckDate : DEFAULTS.lastCheckDate,
      tone: TONES.includes(parsed.tone as Tone) ? (parsed.tone as Tone) : DEFAULTS.tone,
      sound: SOUNDS.includes(parsed.sound as Sound) ? (parsed.sound as Sound) : DEFAULTS.sound,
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

export function setTheme(theme: ThemeMode) {
  prefs.value.theme = theme;
}

export function setTone(tone: Tone) {
  prefs.value.tone = tone;
}

export function setSound(sound: Sound) {
  prefs.value.sound = sound;
}

export function setRemind(remind: boolean) {
  prefs.value.remind = remind;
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
