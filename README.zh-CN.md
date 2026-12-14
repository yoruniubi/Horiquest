<div align="center">
  <img src="public/logo.png" width="96" alt="Horiquest" />

# Horiquest

**一个常驻屏幕角落、拒绝把视线移开的任务 HUD。**

[English](README.md) · [简体中文](README.zh-CN.md)

</div>

---

## 这是什么

Horiquest 是钉在桌面角落的任务 HUD，而不是一个你可以顺手忽略的任务管理器。

它不会鼓励你，不会用积分、等级、连续天数奖励你，也不会让你悄悄删掉一个没做完的任务。压力来自平白的文字，奖励来自任务被销毁这个事实本身。

```
┌──────────────────────────────────┐
│ HORIQUEST            3 open [—][×]│
├──────────────────────────────────┤
│  ● 高数真题 第3章         剩 6 天 │
│  │ [进行中]              [完成]  │
│  ├───────────────────────────────│
│  ○ 英语阅读 2篇          剩 12 天 │
│    [开始]                [完成]  │
│  ├───────────────────────────────│
│  ○ 整理错题            已逾期 2 天│
│    [开始]                [完成]  │
├──────────────────────────────────┤
│ + 新任务                          │
└──────────────────────────────────┘
```

## 设计信条

- **零数值** —— 没有 XP、金币、等级、进度条、成就。
- **零锁屏** —— 不限制你查资料、听歌、开其他应用。
- **唯一状态机** —— `pending → active → done`，没有第四种状态。
- **无删除、无撤销** —— 任务只能被完成。这正是压迫感的来源。

允许多个任务同时处于 `active`，不强制单任务专注。

## 功能

| | |
|---|---|
| 置顶窗口 | 无边框、透明、320×420，可折叠为 40px 标题条 |
| 任务列表 | 一行一任务，圆角行块，无分隔线，行高 56px |
| DDL 四档 | `剩 N 天`（灰）→ `≤3 天`（琥珀）→ `今天截止`（琥珀）→ `已逾期 N 天`（暗红） |
| 完成结算 | 120ms 高亮 → 8–12 个小方块粒子 → `CLEAR` 横幅 → 行移除、列表上移 |
| 连击 | 3 秒内连续完成显示 `CLEAR ×2`、`CLEAR ×3`。不保存、不累计 |
| DDL 提醒 | 启动时检查 + 每日可配置时刻检查。最多 3 条最紧迫任务，不自动消失 |
| 本地持久化 | 全部存在设备 `localStorage`。无账号、无网络请求 |
| 国际化 | 简体中文 / English，运行时切换 |
| 系统托盘 | 窗口常驻托盘：左键切换显示，菜单提供显示/隐藏与退出。`✕` 是收进托盘，不是退出 |

## 刻意不做

优先级、分类、标签、子任务、搜索、排序、统计、成就、主题切换、账号、云同步、锁屏、番茄钟、白噪音。

## 技术栈

Tauri 2 · Vue 3 · TypeScript · Vite · Tailwind CSS v4 · shadcn-vue (reka-ui) · vue-router · vue-i18n

字体随包自托管，不走 CDN：正文用 [Inter](https://github.com/rsms/inter)，数字与标题栏用 [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono)，均为 SIL OFL 1.1，许可证见 `public/fonts/LICENSE.txt`。中文回退到系统 UI 字体（Windows 微软雅黑 UI / macOS 苹方），因为打包一套完整中文字体会比应用本体还大。

## 开始使用

```bash
npm install
npm run tauri dev      # 完整桌面应用
npm run dev            # 仅浏览器，窗口 API 自动降级为空操作
```

构建：

```bash
npm run tauri build
```

## 目录结构

```
src/
├── App.vue                      # 窗口外壳：标题栏、折叠、关闭
├── pages/
│   ├── Todolist.vue             # 主界面
│   └── Setting.vue              # 语言、DDL 检查时间
├── components/
│   ├── TaskRow.vue              # 单条任务行
│   ├── CreateTaskDialog.vue     # 新建任务
│   ├── PressureDialog.vue       # DDL 压迫弹窗
│   ├── ClearBanner.vue          # CLEAR / CLEAR ×N
│   ├── ParticleBurst.vue        # 完成粒子
│   └── ui/                      # shadcn-vue 组件
├── lib/
│   ├── tasks.ts                 # 状态机、DDL 计算、持久化
│   ├── ddl.ts                   # DDL 文案格式化
│   ├── prefs.ts                 # 界面偏好
│   ├── window.ts                # Tauri 窗口封装
│   └── highlight.ts             # 行脉冲高亮
├── i18n/                        # 语言包
├── router/                      # hash 路由
├── assets/fonts/                # 随包自托管的 Inter + JetBrains Mono
└── style.css                    # terminal-slate 主题变量
```

## 主题

`terminal-slate` —— 终端灰阶、冷静克制、低装饰性。所有颜色以 `--hq-*` CSS 变量定义在 `src/style.css`，组件内不写死任何色值。圆角基准 6px（`--hq-radius`），按 4/6/8/10px 映射到各档 Tailwind 圆角。

```css
--hq-bg: #101215;       --hq-accent: #7FA8B8;    /* 主题色：进行中、完成动画 */
--hq-surface: #171A1E;  --hq-warning: #C89A5B;   /* 琥珀：仅用于临近 DDL */
--hq-border: #2A2E33;   --hq-danger: #C4554D;    /* 暗红：仅用于逾期 */
--hq-text: #C9CDD2;     --hq-text-muted: #6B7076;
```

支持 `prefers-reduced-motion`：粒子降级为淡出，`CLEAR` 横幅去掉位移，但状态变化从不依赖动画才能被识别。

## 许可

MIT
