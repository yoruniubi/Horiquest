import { invoke, isTauri } from "@tauri-apps/api/core";

const PREFIX = "horiquest";
const FLUSH_DELAY = 200;
const RETRY_DELAY = 2000;

const inTauri = isTauri();

let memory: Record<string, string> = {};
let timer: ReturnType<typeof setTimeout> | undefined;
// 读不到旧数据时置 false：本次运行不落盘，避免拿空内存覆盖掉真正的 store.json
let writable = true;

function readLegacy(): Record<string, string> {
  const out: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i);
    if (!key || !key.startsWith(PREFIX)) continue;
    const value = localStorage.getItem(key);
    if (value !== null) out[key] = value;
  }
  return out;
}

function schedule(delay = FLUSH_DELAY) {
  if (timer !== undefined) return;
  timer = setTimeout(() => void flush(), delay);
}

async function flush() {
  timer = undefined;
  if (!writable) return;
  const entries = Object.entries(memory);

  if (!inTauri) {
    for (const [key, value] of entries) localStorage.setItem(key, value);
    return;
  }

  try {
    await invoke("write_store", { data: JSON.stringify(memory) });
  } catch {
    schedule(RETRY_DELAY);
  }
}

async function readStore(): Promise<string | null | undefined> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return (await invoke<string | null>("read_store")) ?? null;
    } catch {
      if (attempt < 2) await new Promise((done) => setTimeout(done, 200 * (attempt + 1)));
    }
  }
  return undefined;
}

/** 挂载前调用一次：把 JSON 文件读进内存。 */
export async function hydrate() {
  if (!inTauri) {
    memory = readLegacy();
    return;
  }

  const raw = await readStore();
  if (raw === undefined) {
    // 读一直失败：宁可这一轮不保存，也不能把空对象写回去
    writable = false;
    return;
  }

  if (raw !== null) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (parsed === null || typeof parsed !== "object") throw new Error("bad store shape");
      memory = parsed as Record<string, string>;
    } catch {
      // 文件在但读不懂（被手工改坏 / 空文件）：转只读，留给用户自己修
      writable = false;
    }
    return;
  }

  // 文件不存在：把旧版本留在 localStorage 里的数据搬过去，避免升级即丢
  const legacy = readLegacy();
  if (Object.keys(legacy).length > 0) {
    memory = legacy;
    await flush();
  }
}

/** 退出前调用：把还没落盘的改动立刻写下去。 */
export async function flushNow() {
  if (timer === undefined) return;
  clearTimeout(timer);
  await flush();
}

export function getItem(key: string): string | null {
  return key in memory ? memory[key] : null;
}

export function setItem(key: string, value: string) {
  if (memory[key] === value) return;
  memory[key] = value;
  schedule();
}

export async function storePath(): Promise<string> {
  if (!inTauri) return "localStorage";
  return invoke<string>("store_path").catch(() => "");
}

if (inTauri) {
  window.addEventListener("beforeunload", () => {
    if (timer !== undefined) void flush();
  });
}