import { prefs } from "./prefs";
import { rotate, type Tone } from "./taunt";

type Cue = "overdue" | "done";

const VOICES: Record<Exclude<Tone, "off">, Record<Cue, string[]>> = {
  full: {
    overdue: ["full-overdue-1", "full-overdue-2"],
    done: ["full-done-1", "full-done-2"],
  },
  mild: {
    overdue: ["mild-overdue-1", "mild-overdue-2"],
    done: ["mild-done-1", "mild-done-2"],
  },
};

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

function say(tone: Tone, cue: Cue) {
  if (tone === "off") return;
  const id = rotate(`voice:${tone}:${cue}`, VOICES[tone][cue]);
  voice?.pause();
  voice = load(`${base}audios/${id}.mp3`);
  start(voice, 1);
}

export function playOverdue() {
  if (prefs.value.sound !== "all") return;
  say(prefs.value.tone, "overdue");
}

export function playDone(settled: boolean) {
  const { sound, tone } = prefs.value;
  if (sound === "off") return;
  if (settled) start(load(`${base}sounds/settle.wav`), SETTLE_GAIN);
  else start(load(`${base}sounds/stamp.wav`), SFX_GAIN);
  if (sound === "all") say(tone, "done");
}
