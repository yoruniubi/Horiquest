import { prefs } from "./prefs";
import { rotate, voiceOf, type Cue, type Tone } from "./persona";

const base = import.meta.env.BASE_URL;
const SFX_GAIN = 0.45;
const SETTLE_GAIN = 0.8;

const cache = new Map<string, HTMLAudioElement>();
let voice: HTMLAudioElement | undefined;

function load(src: string) {
  let el = cache.get(src);
  if (!el) {
    el = new Audio(src);
    el.preload = "auto";
    cache.set(src, el);
  }
  el.currentTime = 0;
  return el;
}

function start(el: HTMLAudioElement, gain: number) {
  el.volume = gain;
  // 缺文件、被系统静音、被浏览器策略拦下：都安静地算了
  void el.play().catch(() => {});
}

function say(tone: Tone, cue: Cue): HTMLAudioElement | undefined {
  const lines = voiceOf(tone, cue);
  if (!lines) return;
  const id = rotate(`voice:${tone}:${cue}`, lines);
  voice?.pause();
  voice = load(`${base}audios/${id}.mp3`);
  start(voice, 1);
  return voice;
}

export function playOverdue() {
  if (prefs.value.sound !== "all") return;
  say(prefs.value.tone, "overdue");
}

export function playAside(cue: "near" | "idle") {
  if (prefs.value.sound !== "all") return;
  return say(prefs.value.tone, cue);
}

export function playDone(settled: boolean) {
  const { sound, tone } = prefs.value;
  if (sound === "off") return;
  if (settled) start(load(`${base}sounds/settle.wav`), SETTLE_GAIN);
  else start(load(`${base}sounds/stamp.wav`), SFX_GAIN);
  if (sound === "all") say(tone, "done");
}
