export type Tone = "full" | "mild" | "off";

export type TauntTier = "d1" | "d3" | "d7" | "d14";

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
    for (let i = bag.length - 1; i > 0; i--) {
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
