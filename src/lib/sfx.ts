import { prefs } from "./prefs";
import { rotate, voiceOf, type Cue, type Tone } from "./persona";

const base = import.meta.env.BASE_URL;
const SFX_GAIN = 0.45;
const SETTLE_GAIN = 0.8;

const cache = new Map<string, HTMLAudioElement>();
const PENDING_TTL = 30 * 60 * 1000;
let voice: HTMLAudioElement | undefined;
let pending: { run: () => void; at: number } | null = null;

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

// 窗口没焦点就不出声：你大概在开会或别的窗口里，那句话留着，等你回到窗口再说
function speak(run: () => void) {
  if (document.hasFocus()) {
    pending = null;
    run();
    return;
  }
  pending = { run, at: Date.now() };
}

window.addEventListener("focus", () => {
  const queued = pending;
  pending = null;
  if (queued && Date.now() - queued.at < PENDING_TTL) queued.run();
});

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
  const tone = prefs.value.tone;
  speak(() => say(tone, "overdue"));
}

export function playAside(cue: "near" | "idle") {
  if (prefs.value.sound !== "all") return;
  const tone = prefs.value.tone;
  speak(() => say(tone, cue));
}

export function playDone(cue: "early" | "done", settled: boolean) {
  const { sound, tone } = prefs.value;
  if (sound === "off") return;
  if (settled) start(load(`${base}sounds/settle.wav`), SETTLE_GAIN);
  else start(load(`${base}sounds/stamp.wav`), SFX_GAIN);
  if (sound === "all") speak(() => say(tone, cue));
}
