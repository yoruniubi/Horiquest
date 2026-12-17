import { ref, watch } from "vue";
import type { ThemeMode } from "../theme";
import type { Tone } from "./persona";

export type Sound = "all" | "sfx" | "off";
/** 压力面板重复的频率：一天一次，还是每次打开都拦 */
export type Repeat = "day" | "launch";
/** 插话管哪几种时刻 */
export type AsideMode = "both" | "near" | "idle" | "off";
import { getItem, setItem } from "./storage";

const STORAGE_KEY = "horiquest:prefs:v1";

export interface Prefs {
  collapsed: boolean;
  theme: ThemeMode;
  ddlCheckTime: string;
  lastCheckDate: string;
  tone: Tone;
  sound: Sound;
  pressureRepeat: Repeat;
  asideMode: AsideMode;
  idleDays: number;
}

const DEFAULTS: Prefs = {
  collapsed: false,
  theme: "system",
  ddlCheckTime: "22:00",
  lastCheckDate: "",
  tone: "full",
  sound: "off",
  pressureRepeat: "day",
  asideMode: "both",
  idleDays: 3,
};

const THEMES: ThemeMode[] = ["system", "dark", "light"];
const TONES: Tone[] = ["full", "mild", "off"];
const SOUNDS: Sound[] = ["all", "sfx", "off"];
const REPEATS: Repeat[] = ["day", "launch"];
const ASIDE_MODES: AsideMode[] = ["both", "near", "idle", "off"];
export const IDLE_THRESHOLDS = [3, 7, 14];

function loadPrefs(): Prefs {
  try {
    const raw = getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw) as Partial<Prefs>;
    return {
      collapsed: typeof parsed.collapsed === "boolean" ? parsed.collapsed : DEFAULTS.collapsed,
      theme: THEMES.includes(parsed.theme as ThemeMode) ? (parsed.theme as ThemeMode) : DEFAULTS.theme,
      ddlCheckTime:
        typeof parsed.ddlCheckTime === "string" ? parsed.ddlCheckTime : DEFAULTS.ddlCheckTime,
      lastCheckDate:
        typeof parsed.lastCheckDate === "string" ? parsed.lastCheckDate : DEFAULTS.lastCheckDate,
      tone: TONES.includes(parsed.tone as Tone) ? (parsed.tone as Tone) : DEFAULTS.tone,
      sound: SOUNDS.includes(parsed.sound as Sound) ? (parsed.sound as Sound) : DEFAULTS.sound,
      pressureRepeat: REPEATS.includes(parsed.pressureRepeat as Repeat)
        ? (parsed.pressureRepeat as Repeat)
        : DEFAULTS.pressureRepeat,
      asideMode: ASIDE_MODES.includes(parsed.asideMode as AsideMode)
        ? (parsed.asideMode as AsideMode)
        : DEFAULTS.asideMode,
      idleDays: IDLE_THRESHOLDS.includes(parsed.idleDays as number)
        ? (parsed.idleDays as number)
        : DEFAULTS.idleDays,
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

export function setDdlCheckTime(time: string) {
  prefs.value.ddlCheckTime = time;
}

export function setPressureRepeat(repeat: Repeat) {
  prefs.value.pressureRepeat = repeat;
}

export function setAsideMode(mode: AsideMode) {
  prefs.value.asideMode = mode;
}

export function setIdleDays(days: number) {
  prefs.value.idleDays = days;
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
