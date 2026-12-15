<div align="center">
  <img src="public/logo.png" width="96" alt="Horiquest" />

# Horiquest

**一个常驻屏幕角落、拒绝把视线移开的任务 HUD。**

[English](README.md) · [简体中文](README.zh-CN.md)

![Tauri](https://img.shields.io/badge/Tauri-2-8fbacb?labelColor=15181c&logo=tauri&logoColor=white)
![Vue](https://img.shields.io/badge/Vue-3-8fbacb?labelColor=15181c&logo=vuedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-8fbacb?labelColor=15181c&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-8fbacb?labelColor=15181c&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-8fbacb?labelColor=15181c&logo=tailwindcss&logoColor=white)

[![release](https://img.shields.io/github/v/release/yoruniubi/Horiquest?label=release&labelColor=15181c&color=8fbacb)](https://github.com/yoruniubi/Horiquest/releases)
[![downloads](https://img.shields.io/github/downloads/yoruniubi/Horiquest/total?label=downloads&labelColor=15181c&color=8fbacb)](https://github.com/yoruniubi/Horiquest/releases)
[![license](https://img.shields.io/github/license/yoruniubi/Horiquest?label=license&labelColor=15181c&color=8fbacb)](LICENSE)

</div>

---

## 这是什么

多数 todo 应用要么操作繁琐，要么提醒力度不足；任务一多，清单便容易失控。而为了寥寥数件事引入一整套项目管理工具，代价未免过高。

Horiquest 由此而生：一个固定在桌面角落的任务 HUD。它始终停留在视野之内，而不是那种关闭之后便可置之不理的任务管理器。

它不会替你打气，没有积分、等级、徽章，也不允许你悄悄删掉一个没做完的任务。停摆超过七天的任务，它会来问一句「这条还成立吗」，而你必须回答：继续、挂账（写明回看日期）或放弃（欠账定格在当下，此后永久留在总账里）。压力来自平白的文字与一份无法回避的账目。你能拿到的只有两样：任务被销毁的那一下，以及欠账清零后逐日累加的清账天数——后者没有打卡键，唯一提高它的办法是不欠债。

## 界面速览

| 任务列表 | 逾期提醒 | 总账 |
| --- | --- | --- |
| <img src="docs/screenshots/list.png" width="270" alt="任务列表：DDL 四档、停滞天数、底部结算按钮"> | <img src="docs/screenshots/pressure.png" width="270" alt="逾期提醒：欠下天数、逾期项数、最长逾期、最高拖延倍数"> | <img src="docs/screenshots/ledger.png" width="270" alt="总账：当前欠账、近 7 天增减、欠账曲线、累计放弃与挂账"> |

| 结清 | 无欠账 |
| --- | --- |
| <img src="docs/screenshots/settled.png" width="270" alt="结清：清掉最后一笔未结清逾期，横幅换成强调色的结清"> | <img src="docs/screenshots/clean.png" width="270" alt="无欠账：总账显示连续无欠账天数与最高纪录"> |


## 设计信条

- **零数值** —— 没有 XP、金币、等级、进度条、成就。页面上的数字只有两个：欠账，和欠账归零后累加的清账天数。两者都没有打卡入口，只能靠还债变好看。
- **零锁屏** —— 不限制你查资料、听歌、开其他应用。
- **无删除** —— 任务没有删除键，只有三个签字出口：继续、挂账、放弃。
- **放弃不减债** —— 放弃只是把欠账定格在当下那天，数字不会因此变好看。

任务只有两种状态：未完成与已完成。没有「进行中」，也不强制单任务专注；停滞满 7 天即进入质询。

## 为什么这样设计

HoriQuest 不是一个提醒器，而是一个把未完成的事从脑子里挪出去的装置。Zeigarnik（1927）发现，被打断的任务在记忆中的激活水平高于已完成的任务；Masicampo 与 Baumeister（2011）找到了泄压阀——**为一个未完成的目标写下具体计划，侵入性思维与可测量的认知损耗就消失了，哪怕目标本身仍未完成。** 大脑要的不是「做完」，是「已经安排好了」。

这一条解释了这个应用为什么这么做，也解释了它为什么拒绝做很多事。

| 设计决策 | 机制 | 依据 |
| --- | --- | --- |
| 常驻角落，从不抢焦点 | 外周显示是在不要求注意转移的前提下承载信息，目标是「知晓」，不是「通知」 | Matthews 等 2004；Pousman & Stasko 2006 |
| 从不阻断任何东西 | 数字自控工具绝大多数靠阻断或移除干扰源工作，只作用于冲动系统，练不出反思性的自我调节 | Lyngs 等 2019 |
| 没有积分、等级、徽章 | 点数与排行榜能提升产出，但不提升内在动机；对本身有趣的任务，预期性的有形奖励会削弱动机。清账天数不是奖励，它只记录欠账归零了多久，且无法打卡刷高 | Mekler 等 2017；Deci 等 1999 |
| 每条任务必须带截止时间 | 目标本身是参照点，低于参照点就处在损失域，而损失比等量收益更重 | Heath 等 1999；Kahneman & Tversky 1979 |
| 停滞七天必须结算 | 长期不动的任务只占着注意力，不产生任何行动 | Zeigarnik 1927；Ariely & Wertenbroch 2002 |
| 挂账必须写明回看日期 | 卸载效应来自「写下具体计划」，不来自「把任务藏起来」 | Masicampo & Baumeister 2011 |
| 放弃之后欠账定格，永久计入总账 | 退出必须留下代价，否则放弃就是伪装成仪式的删除 | Kahneman & Tversky 1979；Ariely & Wertenbroch 2002 |
| 标题栏报剩余件数 | 注意会指向「已积累」与「剩余」中较小的那一侧，框架就该跟着小的那侧走 | Koo & Fishbach 2012 |
| 归零时标题栏只留 `ALL CLEAR` | 同一位置报「还剩多少」，把归零读成进展而不是空白 | Koo & Fishbach 2012 |

<details>
<summary>参考文献</summary>

1. ZEIGARNIK B. Über das Behalten von erledigten und unerledigten Handlungen[J]. Psychologische Forschung, 1927, 9(1): 1-85.
2. MASICAMPO E J, BAUMEISTER R F. Consider it done! Plan making can eliminate the cognitive effects of unfulfilled goals[J]. Journal of Personality and Social Psychology, 2011, 101(4): 667-683.
3. MATTHEWS T, DEY A K, MANKOFF J, et al. A toolkit for managing user attention in peripheral displays[C]//UIST '04. New York: ACM, 2004: 247-256.
4. POUSMAN Z, STASKO J. A taxonomy of ambient information systems: four patterns of design[C]//AVI '06. New York: ACM, 2006: 67-74.
5. LYNGS U, LUKOFF K, SLOVAK P, et al. Self-control in cyberspace: applying dual systems theory to a review of digital self-control tools[C]//CHI '19. New York: ACM, 2019.
6. MEKLER E D, BRÜHLMANN F, TUCH A N, et al. Towards understanding the effects of individual gamification elements on intrinsic motivation and performance[J]. Computers in Human Behavior, 2017, 71: 525-534.
7. DECI L, KOESTNER R, RYAN R M. A meta-analytic review of experiments examining the effects of extrinsic rewards on intrinsic motivation[J]. Psychological Bulletin, 1999, 125(6): 627-668.
8. HEATH C, LARRICK R P, WU G. Goals as reference points[J]. Cognitive Psychology, 1999, 38(1): 79-109.
9. KAHNEMAN D, TVERSKY A. Prospect theory: an analysis of decision under risk[J]. Econometrica, 1979, 47(2): 263-291.
10. KOO M, FISHBACH A. The small-area hypothesis: effects of progress monitoring on goal adherence[J]. Journal of Consumer Research, 2012, 39(3): 493-509.
11. ARIELY D, WERTENBROCH K. Procrastination, deadlines, and performance: self-control by precommitment[J]. Psychological Science, 2002, 13(3): 219-224.

</details>

## 功能

| | |
|---|---|
| 置顶窗口 | 无边框、透明、320×420，可折叠为 40px 标题条；折叠态保持半透明，不遮挡桌面 |
| 任务列表 | 一行一任务，行高 56px，发丝级分隔线；停滞满 7 天的任务把停滞天数摆在标题下面，点它直接进结算 |
| DDL 四档 | `剩 N 天`（灰）→ `≤3 天`（琥珀）→ `今天截止`（琥珀）→ `已逾期 N 天`（暗红） |
| 完成结算 | 120ms 高亮 → 小方块粒子 → `CLEAR` 与 `欠账 −N 天` → 行移除、列表上移。清掉最后一笔欠账时升级为强调色的 `结清 · 欠账清零`，粒子加倍 |
| 结算三出口 | 停滞满 7 天的任务逐条质询「这条还成立吗」。继续（停滞计时归零）/ 挂账（写明回看日，债务暂停但仍在册，到期自动回到列表）/ 放弃（欠账定格，永久计入总账，不可撤销）。尚未逾期的任务只给前两个出口 |
| DDL 提醒 | 启动时 + 每日可配置时刻检查。面板直接摆数据：欠下总天数、逾期项数、最长逾期、最高拖延倍数，逐条列出 `逾期 / 计划 / 拖了几倍 / 停滞几天`。不自动消失 |
| 标题栏剩余 | 常驻一行 `剩 N 件 · <最紧那条>`，只报还剩几件事、最紧的是哪一件。还剩零件事时换成强调色的 `ALL CLEAR` |
| 总账 | 设置页顶部：当前欠账、近 7 天增减（减债用强调色）、30 天欠账曲线（一天一点）、累计放弃件数与定格天数、挂账件数、连续无欠账天数与最高纪录 |
| DDL 必填 | 没有期限的事不构成债，创建任务时必须选日期 |
| 本地持久化 | 一个纯文本 `store.json`，放在系统配置目录，手工可改。无账号、无网络请求 |
| 国际化 | 简体中文 / English，运行时切换 |
| 系统托盘 | 窗口常驻托盘：左键切换显示，菜单提供显示/隐藏与退出。`−` 收进托盘，`✕` 直接退出（退出前先把数据落盘），Alt+F4 收进托盘。Linux 下 AppIndicator 不派发点击事件，只能走菜单 |

## 刻意不做

优先级、分类、标签、子任务、搜索、排序、统计、成就、主题切换、账号、云同步、锁屏、番茄钟、白噪音。

## 快速开发

```bash
npm install
npm run tauri dev      
npm run dev            
```

构建：

```bash
npm run tauri build
```

发布由 CI 完成：推送 `v*.*.*` 标签会触发 `.github/workflows/release.yml`，构建 Windows（msi + nsis）、macOS（通用 dmg）、Linux（deb + AppImage）并挂到草稿 Release。手动 `workflow_dispatch` 只构建不发布。

## 开源许可

MIT 协议

字体随包自托管，不走 CDN：正文用 [Inter](https://github.com/rsms/inter)，数字与标题栏用 [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono)，均为 SIL OFL 1.1，许可证见 `public/fonts/LICENSE.txt`。中文回退到系统 UI 字体（Windows 微软雅黑 UI / macOS 苹方），因为打包一套完整中文字体会比应用本体还大。

## 友链
linux do社区：https://linux.do