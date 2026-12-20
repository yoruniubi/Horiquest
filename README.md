<div align="center">
  <img src="public/logo.png" width="96" alt="Horiquest" />

# Horiquest

**拥有个人性格的 todo 任务 HUD 管理器 —— 钉在屏幕角落，做完了夸你一句，逾期了就损你。**

[English](README.en.md) · [简体中文](README.md)

![Tauri](https://img.shields.io/badge/Tauri-2-8fbacb?labelColor=15181c&logo=tauri&logoColor=white)
![Vue](https://img.shields.io/badge/Vue-3-8fbacb?labelColor=15181c&logo=vuedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-8fbacb?labelColor=15181c&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-8fbacb?labelColor=15181c&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-8fbacb?labelColor=15181c&logo=tailwindcss&logoColor=white)

</div>

## 这是什么

多数 todo 应用要么操作繁琐，要么提醒力度不足；任务一多，清单便容易失控。而为了寥寥数件事引入一整套项目管理工具，代价未免过高。

Horiquest 由此而生：**一个拥有个人性格的 todo 任务 HUD 管理器**。它固定在桌面角落，始终停留在视野之内，而不是那种关闭之后便可置之不理的任务管理器。它有自己的性格，如雌小鬼，大姐姐，对于你及时完成的任务，进行肯定；若逾期则会进行挖苦，激发你的斗志，上述的语音倘若觉得吵，也可以选择关掉，自定义感拉满。


## 界面速览

| 任务列表 | 逾期提醒 | 结算 |
| --- | --- | --- |
| <img src="docs/screenshots/list.png" width="270" alt="任务列表：按类型分三组，标题下一行小字报到期与停滞，今天做完的那条淡化，底部结算按钮"> | <img src="docs/screenshots/pressure.png" width="270" alt="逾期提醒：欠下天数、逾期项数、最长逾期、最高拖延倍数"> | <img src="docs/screenshots/settle.png" width="270" alt="结算：行尾的 ⋯ 打开质询，继续 / 作废 / 放弃"> |

| 完成 | 结清 | 人格插话 |
| --- | --- | --- |
| <img src="docs/screenshots/clear.png" width="270" alt="完成：CLEAR 与欠账 −N 天，列表区被底色遮罩盖住"> | <img src="docs/screenshots/settled.png" width="270" alt="结清：清掉最后一笔未结清逾期，横幅换成强调色的结清"> | <img src="docs/screenshots/aside.png" width="270" alt="人格插话：没有欠账时弹的小对话框，台词、涉及的任务与「知道了」"> |

| 总账 | 无欠账 | 提醒设置 |
| --- | --- | --- |
| <img src="docs/screenshots/ledger.png" width="270" alt="总账：当前欠账、近 7 天增减、近 30 天欠账曲线"> | <img src="docs/screenshots/clean.png" width="270" alt="无欠账：总账显示连续无欠账天数与最高纪录"> | <img src="docs/screenshots/remind.png" width="270" alt="提醒设置：提醒开关、每天几点、语气、声音"> |

## 设计信条

- **零数值** —— 没有 XP、金币、等级、进度条、成就。页面上的数字只有两个：欠账，和欠账归零后累加的清账天数。两者都没有打卡入口，只能靠还债变好看。
- **零锁屏** —— 不限制你查资料、听歌、开其他应用。
- **删除要签字** —— 没有随手可点的删除键，任务消失只有一条路：回答「这条还成立吗」，选择作废或放弃。
- **放弃不减债** —— 放弃只是把欠账定格在当下那天，数字不会因此变好看。
- **粉只跟人格** —— 灰蓝管任务状态，暗红管逾期，粉只标「角色在场」：标题栏那张脸、台词前的小表情、台词区的对话框。选「闭嘴」，整页就没有粉色。
- **人格不是皮肤** —— 雌小鬼和大姐姐不是同一句话换语气：一个挑衅、激将，一个问一句「卡住了吗」。同一件事，两套督促方式，连什么时候开口都不一样。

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
| 放弃之后欠账定格，永久计入总账 | 认账的出口必须留下代价；确实不该做的事另有「作废」这条不记账的路，两者不能混为一谈 | Kahneman & Tversky 1979；Ariely & Wertenbroch 2002 |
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
| 置顶窗口 | 无边框、透明、320×420；拖到离屏幕边 24px 内自动吸附并记住位置，重开回到原处。折叠成 40px：贴上方是横条，贴左右两侧是竖条（文字竖排直立）；折叠态保持半透明，不遮挡桌面 |
| 任务列表 | 一行一任务，行高 56px，发丝级分隔线；按类型分三组（具体的事 / 备考 / 习惯），组名是一行 10px 小字加一根发丝线，今天做完的那条淡化留在组尾；到期与停滞并成标题下的一行小字，行尾的 `⋯` 随时可以问它「这条还成立吗」 |
| DDL 四档 | `剩 N 天`（灰）→ `≤3 天`（琥珀）→ `今天截止`（琥珀）→ `已逾期 N 天`（暗红） |
| 三种任务 | 新建时选类型。**具体的事**：一个 DDL，做完消失。**备考**：考试日 + 每天几点，每天那个点到期，考试日就是最后一场，过了就不再重复、退回成一条普通任务——没做完照样计息。**习惯**：只有每天几点，没有终点。后两类做完今天这场只是淡化，第二天零点自己回来，漏掉的天照常计息，与普通任务一起进压力面板、总账和连续无欠账天数。习惯行尾报 `今天 21:00` / `明天 21:00`，备考报 `距考试 N 天` / `今天考试`，逾期都报 `已逾期 N 天` |
| 完成结算 | 120ms 高亮 → 小方块粒子 → `CLEAR` 与 `欠账 −N 天` → 行移除、列表上移。清掉最后一笔欠账时升级为强调色的 `结清`，副行 `欠账清零`（总账里还有已放弃的旧账时改为 `已放弃的 N 天仍在`），粒子加倍。横幅期间列表区盖一层底色遮罩，清空后立刻出现的 `ALL CLEAR` 不会和横幅抢眼 |
| 结算三出口 | 行尾 `⋯` 打开质询「这条还成立吗」。继续（停滞计时归零，欠账照算）/ 作废（本来就不该建，直接删掉，不记欠账也不进总账）/ 放弃（欠账定格，永久计入总账，不可撤销）。尚未逾期的任务没有「放弃」这一项。停滞满 7 天的会被底部 `结算 N` 逐条追问 |
| 提醒语气 | 一个角色，两套督促方式。**压力面板**（有欠账才弹）：启动时与每日到点检查（默认 22:00），一天只弹一次、点过「知道了」当天不再来，按最长逾期天数分 1 / 3 / 7 / 14 天四档，雌小鬼每档六句、大姐姐每档三句，洗牌取句、一轮内不重复，台词只损人、不报数。**点「完成」时**：提前完成一组五句、按时完成一组五句、还掉欠账一组傲娇话（大姐姐各三句），比 `CLEAR` 晚 250ms 接话，一共停 2.25 秒。**另外两个时刻弹一张小对话框**：有任务今天截止、有任务停滞 ≥3 天——台词加涉及的那几件事，点「知道了」关掉，标题栏照常可点，一天也只弹一次；雌小鬼那套是挑衅，大姐姐那套是问一句「卡住了吗」。三处台词前都挂着她的表情，颜色是粉的（分工见设计信条）：雌小鬼——挑眉坏笑 / 眯眼撇嘴 / 八字眉 / × 眼，完成时眨眼坏笑；大姐姐——弯眼微笑 / 关切 / 闭眼 / 叹气，完成时爱心；欠得越久脸越垮，结清与空状态用同一张奖励脸。标题栏常驻当前人格那张脸——是有人在开口，不是系统在报数。设置里可切「雌小鬼 / 大姐姐 / 闭嘴」，默认雌小鬼；只换措辞与表情，不动任何数字。设置里的「提醒」页签只有两件事：要不要提醒、每天几点（默认 22:00），加上语气和声音就是全部。|
| 声音 | 默认关，设置里三档：`音效 + 语音 / 仅音效 / 关`。**音效**：点「完成」是一声合成的木章（240ms），清掉最后一笔欠账换成盖章 + 上行两音（1.2s）。**语音**：五个触发时刻——逾期提醒一句、提前一天以上完成一句、当天完成一句（各两条轮着播），有任务今天截止一句、有任务停滞 ≥3 天一句。随语气走（雌小鬼 / 大姐姐），共 16 条，`public/audios/`，日语克隆音色，洗牌取句、一轮内不重复。**人声跟着窗口焦点走**——窗口有焦点（你正看着它）才开口；没焦点（在开会、在别的窗口里）就只出文字，把那句话留到你切回 HUD 时再说，超过半小时作废。人声同一时刻只播一条，缺文件就安静跳过 |
| DDL 提醒 | 启动时 + 每日可配置时刻检查。面板直接摆数据：欠下总天数、逾期项数、最长逾期、最高拖延倍数，逐条列出 `逾期 / 计划 / 拖了几倍 / 停滞几天`。不自动消失 |
| 标题栏剩余 | 常驻一行 `剩 N 件`，只报还剩几件事。还剩零件事时换成强调色的 `ALL CLEAR` |
| 总账 | 设置页顶部：当前欠账、近 7 天增减（减债用强调色）、30 天欠账曲线（一天一点）、累计放弃件数与定格天数、连续无欠账天数与最高纪录 |
| DDL 必填 | 没有期限的事不构成债：具体的事必须选 DDL，备考必须选考试日，习惯每天那个点就是它的期限 |
| 本地持久化 | 一个纯文本 `store.json`，放在系统配置目录，手工可改。无账号、无网络请求 |
| 国际化 | 简体中文 / English，运行时切换 |
| 深色 / 浅色 | 设置里三档：跟随系统、深色、浅色。深色是近黑底，浅色取账纸白底墨字。默认跟随系统，系统换肤立即跟着换 |
| 系统托盘 | 窗口常驻托盘：左键切换显示，菜单提供显示/隐藏与退出。`✕` 和托盘菜单的「退出」都先弹确认框，确认后落盘再退，Alt+F4 收进托盘。Linux 下 AppIndicator 不派发点击事件，只能走菜单 |

加一套人格只需要在 `src/lib/persona.ts` 里加一条配置（表情 + 语音）、在 `src/i18n/locales/` 里加一段台词，任务与提醒逻辑不用改。

## 刻意不做

优先级、分类、标签、子任务、搜索、排序、统计、成就、账号、云同步、锁屏、番茄钟、白噪音。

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

## 开源许可

MIT 协议

字体随包自托管，不走 CDN：正文用 [Inter](https://github.com/rsms/inter)，数字与标题栏用 [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono)，均为 SIL OFL 1.1，许可证见 `public/fonts/LICENSE.txt`。中文回退到系统 UI 字体（Windows 微软雅黑 UI / macOS 苹方），因为打包一套完整中文字体会比应用本体还大。

## 友链
linux do社区：https://linux.do