import { invoke, isTauri } from "@tauri-apps/api/core";
import { LogicalPosition, LogicalSize } from "@tauri-apps/api/dpi";
import { currentMonitor, getCurrentWindow } from "@tauri-apps/api/window";
import { ref } from "vue";
import { setCollapsed } from "./prefs";
import { flushNow, getItem, setItem } from "./storage";

export const WINDOW = {
  width: 320,
  expandedHeight: 420,
  collapsedHeight: 40,
  minWidth: 280,
  minHeight: 200,
} as const;

export type Edge = "left" | "right" | "top" | "bottom";

const STORE_KEY = "horiquest:window:v1";
const EDGE_SNAP = 24;
const MOVE_IDLE = 220;
const GLIDE_MS = 170;
const GLIDE_STEP = 16;
const STRIP = WINDOW.collapsedHeight;

/** 贴着的屏幕边。折叠/展开都朝这条边的反方向长开，所以不会跑出屏幕。 */
export const anchor = ref<Edge | null>(null);

const inTauri = isTauri();

let collapsedNow = false;
let idle: ReturnType<typeof setTimeout> | undefined;
let gliding = false;

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Area {
  x: number;
  y: number;
  w: number;
  h: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
const win = () => getCurrentWindow();
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const isSide = (edge: Edge | null) => edge === "left" || edge === "right";

function size(collapsed: boolean, vertical: boolean) {
  if (vertical) return { w: STRIP, h: WINDOW.expandedHeight };
  return { w: WINDOW.width, h: collapsed ? STRIP : WINDOW.expandedHeight };
}

/** 显示器工作区（扣掉任务栏），逻辑像素。拿不到就返回 null，一切几何操作让路。 */
async function workArea(): Promise<Area | null> {
  const sf = await win().scaleFactor();
  const monitor = await currentMonitor();
  const area = monitor?.workArea;
  if (!area) return null;
  return {
    x: area.position.x / sf,
    y: area.position.y / sf,
    w: area.size.width / sf,
    h: area.size.height / sf,
  };
}

async function currentBox(collapsed: boolean): Promise<Box> {
  const sf = await win().scaleFactor();
  const pos = await win().outerPosition();
  const { w, h } = size(collapsed, collapsed && isSide(anchor.value));
  return { x: pos.x / sf, y: pos.y / sf, w, h };
}

function clampBox(box: Box, area: Area): Box {
  return {
    ...box,
    x: clamp(box.x, area.x, area.x + area.w - box.w),
    y: clamp(box.y, area.y, area.y + area.h - box.h),
  };
}

function glue(box: Box, edge: Edge, area: Area): Box {
  const next = clampBox(box, area);
  if (edge === "left") next.x = area.x;
  else if (edge === "right") next.x = area.x + area.w - next.w;
  else if (edge === "top") next.y = area.y;
  else next.y = area.y + area.h - next.h;
  return next;
}

function nearestEdge(box: Box, area: Area): Edge | null {
  const dist: Record<Edge, number> = {
    left: box.x - area.x,
    right: area.x + area.w - (box.x + box.w),
    top: box.y - area.y,
    bottom: area.y + area.h - (box.y + box.h),
  };
  const edge = (["left", "right", "top", "bottom"] as Edge[]).reduce((a, b) =>
    dist[a] <= dist[b] ? a : b,
  );
  return dist[edge] <= EDGE_SNAP ? edge : null;
}

/** 折叠后的落点：竖条只贴左右两侧，横条守着原来的边（没贴边就原地缩）。 */
function collapsePlan(cur: Box, area: Area) {
  if (isSide(anchor.value)) {
    const edge: Edge = cur.x + cur.w / 2 < area.x + area.w / 2 ? "left" : "right";
    const { w, h } = size(true, true);
    return {
      anchor: edge,
      box: { x: edge === "left" ? area.x : area.x + area.w - w, y: cur.y, w, h },
    };
  }
  const { w, h } = size(true, false);
  const box = { x: cur.x, y: cur.y, w, h };
  // 贴上方/下方就守住那条边，没贴边就原地缩
  return { anchor: anchor.value, box: anchor.value ? glue(box, anchor.value, area) : box };
}

/** 展开后的落点：朝贴边的反方向长开。 */
function expandPlan(cur: Box, area: Area) {
  const { w, h } = size(false, false);
  const box = { x: cur.x, y: cur.y, w, h };
  return { anchor: anchor.value, box: anchor.value ? glue(box, anchor.value, area) : box };
}

/** 逐帧挪过去，直接跳位置看着像瞬移。 */
async function glide(from: Box, to: Box) {
  const w = win();
  const moved = from.x !== to.x || from.y !== to.y;
  const resized = from.w !== to.w || from.h !== to.h;
  if (!moved && !resized) return;

  gliding = true;
  try {
    const steps = Math.max(1, Math.round(GLIDE_MS / GLIDE_STEP));
    for (let i = 1; i <= steps; i += 1) {
      const t = easeOut(i / steps);
      const x = Math.round(from.x + (to.x - from.x) * t);
      const y = Math.round(from.y + (to.y - from.y) * t);
      if (resized) {
        await w.setSize(
          new LogicalSize(
            Math.round(from.w + (to.w - from.w) * t),
            Math.round(from.h + (to.h - from.h) * t),
          ),
        );
      }
      if (moved) await w.setPosition(new LogicalPosition(x, y));
      if (i < steps) await new Promise((done) => setTimeout(done, GLIDE_STEP));
    }
  } finally {
    gliding = false;
  }
  setItem(STORE_KEY, JSON.stringify({ x: Math.round(to.x), y: Math.round(to.y) }));
}

/** 松手后判定吸附并落位。 */
async function settle(collapsed: boolean) {
  const area = await workArea();
  if (!area) return;
  const cur = await currentBox(collapsed);
  if (collapsed) {
    const plan = collapsePlan(cur, area);
    anchor.value = plan.anchor;
    await glide(cur, clampBox(plan.box, area));
    return;
  }
  const edge = nearestEdge(cur, area);
  anchor.value = edge;
  await glide(cur, edge ? glue(cur, edge, area) : clampBox(cur, area));
}

function onMove() {
  // 拖动过程会连发几十次 move，停手才判定吸附
  if (idle !== undefined) clearTimeout(idle);
  idle = setTimeout(() => {
    if (!gliding) void settle(collapsedNow);
  }, MOVE_IDLE);
}

function readSaved() {
  try {
    const raw = getItem(STORE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<{ x: number; y: number }>;
    if (typeof parsed.x !== "number" || typeof parsed.y !== "number") return null;
    return { x: parsed.x, y: parsed.y };
  } catch {
    return null;
  }
}

/** 启动时调用：回到上次的位置（没记录就停右上角），并开始监听拖动。 */
export async function initWindow() {
  if (!inTauri) return;
  const w = win();
  const area = await workArea();
  if (!area) return;

  const { w: vw, h: vh } = size(false, false);
  const saved = readSaved();
  const box = clampBox(
    { x: saved ? saved.x : area.x + area.w - vw, y: saved ? saved.y : area.y, w: vw, h: vh },
    area,
  );
  await w.setPosition(new LogicalPosition(Math.round(box.x), Math.round(box.y)));
  // 位置刚设下去，马上读 outerPosition 可能还是旧值，这里直接用算好的框判吸附
  anchor.value = nearestEdge(box, area);
  await w.onMoved(onMove);
}

export async function applyCollapsed(collapsed: boolean) {
  collapsedNow = collapsed;
  if (!inTauri) return;
  const w = win();
  // 折叠态要能缩到 40px，比 minWidth/minHeight 都小，先放宽约束再改尺寸
  await w.setMinSize(
    new LogicalSize(collapsed ? STRIP : WINDOW.minWidth, collapsed ? STRIP : WINDOW.minHeight),
  );

  const area = await workArea();
  if (!area) return;
  const cur = await currentBox(!collapsed);
  const plan = collapsed ? collapsePlan(cur, area) : expandPlan(cur, area);
  anchor.value = plan.anchor;
  await glide(cur, clampBox(plan.box, area));
}

/** 退出前先问一句。窗口的 ✕ 和托盘菜单的退出都走这里。 */
export const exitAsk = ref(false);

export function askExit() {
  // 折叠成 40px 时没地方放对话框，先展开
  setCollapsed(false);
  exitAsk.value = true;
}

export function cancelExit() {
  exitAsk.value = false;
}

export async function confirmExit() {
  exitAsk.value = false;
  await quitApp();
}

export async function hideWindow() {
  if (!inTauri) return;
  await getCurrentWindow().hide();
}

export async function quitApp() {
  // 先落盘再退：store 是 200ms 防抖写的，直接 exit 可能丢掉最后一次改动
  await flushNow();
  if (inTauri) await invoke("quit_app");
}
