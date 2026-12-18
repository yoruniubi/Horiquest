export type Tone = "full" | "mild" | "off";

export type TauntTier = "d1" | "d3" | "d7" | "d14";

/** 雌小鬼一套、大姐姐一套；同一档位各有一张脸。 */
export type Face =
  | "smug"
  | "squint"
  | "pout"
  | "dead"
  | "wink"
  | "soft"
  | "care"
  | "calm"
  | "sigh"
  | "heart";

export type Family = "mesugaki" | "oneesan";

/** 触发点：逾期归压力面板，另外两个只是路过的一句话。 */
export type Event = "overdue" | "early" | "done" | "doneDebt" | "near" | "idle";

/** 有预录语音的触发点：插话只给今天截止与停滞，启动那句不开口。 */
export type Cue = "overdue" | "early" | "done" | "near" | "idle";

interface Persona {
  faces: Record<TauntTier, Face>;
  reward: Face;
  voice: Record<Cue, string[]>;
}

/** 加人格只加一条：脸和语音在这里，台词在 i18n 的 persona.<family> 下。 */
const PERSONA: Record<Family, Persona> = {
  mesugaki: {
    faces: { d1: "smug", d3: "squint", d7: "pout", d14: "dead" },
    reward: "wink",
    voice: {
      overdue: ["full-overdue-1", "full-overdue-2"],
      early: ["full-early-1", "full-early-2"],
      done: ["full-done-1", "full-done-2"],
      near: ["full-near-1"],
      idle: ["full-idle-1"],
    },
  },
  oneesan: {
    faces: { d1: "soft", d3: "care", d7: "calm", d14: "sigh" },
    reward: "heart",
    voice: {
      overdue: ["mild-overdue-1", "mild-overdue-2"],
      early: ["mild-early-1", "mild-early-2"],
      done: ["mild-done-1", "mild-done-2"],
      near: ["mild-near-1"],
      idle: ["mild-idle-1"],
    },
  },
};

/** 闭嘴就没有角色在场，也就不该有表情、台词和语音。 */
export function familyOf(tone: Tone): Family | null {
  if (tone === "full") return "mesugaki";
  if (tone === "mild") return "oneesan";
  return null;
}

/** 欠得越久，脸上的表情越垮。 */
export function faceOf(tone: Tone, tier: TauntTier): Face | null {
  const family = familyOf(tone);
  return family ? PERSONA[family].faces[tier] : null;
}

/** 完成、结清、空状态的那张。 */
export function rewardFace(tone: Tone): Face | null {
  const family = familyOf(tone);
  return family ? PERSONA[family].reward : null;
}

export function voiceOf(tone: Tone, cue: Cue): string[] | null {
  const family = familyOf(tone);
  return family ? PERSONA[family].voice[cue] : null;
}

/** 台词 key；逾期按档位细分，其余事件一句。 */
export function lineKey(tone: Tone, event: Event, tier?: TauntTier): string | null {
  const family = familyOf(tone);
  if (!family) return null;
  return event === "overdue" && tier
    ? `persona.${family}.overdue.${tier}`
    : `persona.${family}.${event}`;
}

export function tierOf(days: number): TauntTier {
  if (days >= 14) return "d14";
  if (days >= 7) return "d7";
  if (days >= 3) return "d3";
  return "d1";
}

const bags = new Map<string, number[]>();
const lastUsed = new Map<string, number>();

/** 洗牌袋：一轮之内不重复，取完再洗，且新的一轮不从上一句开始。 */
export function rotate(key: string, lines: string[]): string {
  if (lines.length <= 1) return lines[0] ?? "";
  let bag = bags.get(key);
  if (!bag || bag.length === 0) {
    bag = lines.map((_, index) => index);
    for (let i = bag.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    const previous = lastUsed.get(key);
    if (previous !== undefined && bag[bag.length - 1] === previous) {
      [bag[bag.length - 1], bag[0]] = [bag[0], bag[bag.length - 1]];
    }
    bags.set(key, bag);
  }
  const index = bag.pop() as number;
  lastUsed.set(key, index);
  return lines[index];
}
