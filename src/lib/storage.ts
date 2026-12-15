import { invoke, isTauri } from "@tauri-apps/api/core";

const PREFIX = "horiquest";
const FLUSH_DELAY = 200;
const RETRY_DELAY = 2000;

const inTauri = isTauri();

let memory: Record<string, string> = {};
let timer: ReturnType<typeof setTimeout> | undefined;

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

/** 挂载前调用一次：把 JSON 文件读进内存。 */
export async function hydrate() {
  if (!inTauri) {
    memory = readLegacy();
    return;
  }

  const raw = await invoke<string>("read_store").catch(() => "");
  if (raw) {
    try {
      const parsed: unknown = JSON.parse(raw);
      memory = parsed !== null && typeof parsed === "object" ? (parsed as Record<string, string>) : {};
    } catch {
      memory = {};
    }
    return;
  }

  // 首次以文件方式启动：把旧版本留在 localStorage 里的数据搬过去，避免升级即丢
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