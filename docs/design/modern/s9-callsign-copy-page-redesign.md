# S9 · 呼号抄收训练页面重设计方案

> **性质**：**设计提案 + 设计板落地**。描述 `/callsign-copy` 在 S9 CONSOLE 视觉语言下的重新设计；方案已落成页面级板
> `pg_callsign_copy`（[`s9/src/pages/pg_callsign_copy.js`](s9/src/pages/pg_callsign_copy.js) +
> [`s9/style/page-specific.css`](s9/style/page-specific.css) 的 `.s9-copy-*` 段 +
> [`s9/src/runtime/actions.js`](s9/src/runtime/actions.js) 的 `copy-*` 动作），**产品页未改**
> （`crates/app/src/pages/callsign_copy.rs` 仍是「一张训练卡 + 一个折叠速查」的结构，像素风同样未改）。
> **功能基线**：`crates/app/src/pages/callsign_copy.rs`、`crates/core/src/phonetic.rs`、`crates/core/src/morse.rs`
> 的**现行全部功能**——① 字母解释法 / 摩尔斯两种音源；② 随机中国呼号（B + 字母 + 分区数字 + 2–3 位后缀）；
> ③ 摩尔斯 5–40 WPM（默认 15，仅 CW 模式出现）；④ 输入抄写、规范化核对、正确 / 错误回执；
> ⑤ 已练 / 正确 / 连对三个内存计数；⑥ 26 字母 + 10 数字的拼读速查；⑦ 产品签名 `PageSignature::Index`；
> ⑧ 路由外壳追加的「自测 0 题」「相关 0 条」（两条都未登记，因此不渲染）。逐项对照见 §1.1。
> **视觉基线**：[`s9-console-design-spec.md`](s9-console-design-spec.md) 的 `§3`、`§4`、`§5`、`§6`、`§7` 与 `docs/design/modern/s9/` 的运行中源码；
> 取值以源码为准（规范 `§1.3`）。本文的 `s9-copy-*` 类名与 S9 的 `--*` token **不进入产品代码**（规范 `§1.1`）。
> **设计板位置**：`/callsign-copy` 原先由路由骨架板承接；本次原位提升为页面级板并登进 `PROMOTED_PAGE_BOARDS`，
> 签名按产品补齐 `PG_SIG_OVERRIDES['/callsign-copy'] = 'index'`，数据契约由 `OVR-/callsign-copy` 精确覆盖。
> 落板时页面级 **186** / 骨架 **0**（以运行时 `S9.PAGE_LEVEL_COUNT` / `S9.SKELETON_COUNT` 为准，见
> [`s9-console-page-coverage.md`](s9-console-page-coverage.md) `§1`、`§6`）；`pg_callsign_copy` 仍在 198 张板之列。
> **不适用范围**：`crates/app/` 的现代风 / 像素风规范（`docs/ui/*.md`）。本文只描述 S9 设计；产品如何按 token 重写、
> 像素风是否同步，由后续产品决策。

---

## 0. 结论速览

把「一张训练卡 + 一个折叠速查」改成一座**抄收台（COPY DESK）**：

1. **先选音源与速度，再进入听抄**。旧页把两种音源做成一枚裸 `button` 的 `variant` 切换（仓库里「刻意的例外」），
   WPM 只在切到摩尔斯后突然出现；新设计把「音源 + 速度 + 范围」收成一条 01 参数条，两个模式按钮带 `aria-pressed`，
   速度框由统一的 `F.btn` / `F.input` 生成，步进 5–40 且注明「仅摩尔斯模式生效」。
2. **播放与判定变成四拍**。旧页是一枚全宽播放键、一个输入框、一枚核对键和答后出现的下一题键；新设计把
   `听音 → 抄写 → 核对 → 下一题` 写成同一台面上的状态带、六个字符槽位、动作行和判定带，每一步当前处在哪个状态一眼可见。
3. **核对后给字符级对照**。旧页答对只写「正确」，答错只写「答案是 BG1ABC」；新设计在核对后展开
   六个字符槽位、拼读串 `Bravo Golf One Alfa Bravo Charlie` 与点划带 `-... --. .---- .- -... -.-.`，
   并把「你抄的 / 正确答案」并排写出。这是**教学反馈提案**：产品当前不展示拼读串与点划带，落地前需确认（§6.2）。
4. **计数从一行小字变成侧栏读数**。旧页「正确 / 总数」「连续 / 题」挤在卡片顶部同一行；新设计把
   「已练 / 正确 / 连对」做成三格读数，零值有抑制色，刷新清零的口径直接写在侧栏脚注。
5. **速查从折叠区变成可见台账**。旧页把 26 字母藏进 `<details>`，听错一个字母要先展开再滚动；新设计把
   26 字母与 10 个数字读法放到台面下方的连续速查区，桌面自适应多列、窄屏单列，不横向滚动。
6. **页尾的「无」被说明**。旧页直接结束在速查；新页写明自测 0 题、相关 0 条、溯源 0 块，并给出未登记原因，
   避免被人误读成加载失败。
7. **能力一条不多**。仍是两种音源、随机呼号、速度、输入核对、三个内存计数、静态速查与 0 块页尾；
   不新增查询呼号归属、不做竞赛交换 / 序号、不写存档、不发请求、不写 URL、不加第二个题库（§2）。
8. **状态与无障碍写全**。四态用灯色 + 文字 + `data-tone` 三通道；输入框有 `Field` 标签与 `aria-invalid`；
   音源按钮有 `aria-pressed`；播放键有可访问名；语音包缺失 / Web Audio 被拒只给文字回执，不伪造播放成功（§4）。

一句话：**从「全宽播放键 + 一行小字计数 + 折叠字母表」变成「参数条 → 抄收台与侧栏读数 → 可见速查 → 四态与契约」——听什么、抄到哪里、错在哪个字符，都能就地核对。**

> **口径说明**：本文不写浏览器像素实测，布局结论来自现行源码与 S9 token 的静态核对；设计板为交互原型，
> 呼号固定为样本 `BG1ABC`，点「下一题」只复位，不伪随机。产品每次随机生成，计数只在内存（§6.1）。

---

## 1. 设计目标与现状诊断

### 1.1 现有功能盘点（唯一基线）

先固定「有什么」，后文所有版式都只能重排这些内容，不能凭空增加能力。

| 模块 | 现行实现 | 数据 / 状态 |
| --- | --- | --- |
| 页面身份 | `PageHeader`：标题「呼号抄收训练」、副标题「听字母解释法 / 摩尔斯电码拼读，抄收呼号 · 判定式核对」 | `shell.callsign-copy-training`、`morse.listen-to-phonetic-spelling` |
| 音源切换 | 两个裸 `button`，靠 `Variant::Default` / `Variant::Outline` 表示选中 | `cw: RwSignal<bool>`，`false` = 语音拼读，`true` = 摩尔斯；源码注释标明这是「刻意的例外」 |
| 速度 | 仅 CW 模式显示 `NumberField`，5–40 WPM，默认 15 | `wpm: RwSignal<u32>`；解析失败不改值 |
| 播放 |一枚全宽 `Button` + 音量图标；语音走 `speak_en(spelled)`，CW 走 `play_morse(to_morse(call), wpm)` | `speech.rs` / `morse_audio.rs`；无播放成功回执 |
| 呼号 | `gen_callsign(random)`：B + `A–I` + `0–9` + 2–3 位 `A–Z` | 每次 `next()` 重生成；不落盘 |
| 输入抄写 | `Input` + `font-mono uppercase`，占位「输入抄收到的呼号，如 BG1ABC」 | `input: RwSignal<String>`；回车在未判定时等同核对 |
| 规范化 | 去空白、连字符、斜杠并转大写后整串比较 | `normalize()`；不含前缀 /  suffixes 解析 |
| 判定 | 未判定时显「核对」；判定后显「正确」或「答案是 XXX」+「下一题」 | `feedback: Option<bool>`；判定后核对键消失 |
| 计数 | 顶部一行「正确 N / 总数 M」「连续 K 题」 | `total` / `correct` / `streak` 三个 `RwSignal`，刷新清零 |
| 速查 | `<details>` 折叠的「字母解释法速查」，26 条 `letter / word / pronunciation`，2/3 列栅格 + 数字读法脚注 | `PHONETIC` 编译期常量；数字读法 0 Zero … 9 Niner |
| 页尾 | 路由外壳 `TopicQuiz` / `RelatedTopics` 均因未登记而不渲染 | 自测 0 · 相关 0 · 无 ProvenanceNote |
| i18n | 标题 / 副标题 / 按钮 / 占位 / 反馈走 `t()` / `tf()`；拼读单词与读音来自 core 英文常量 | 不挂知识库词典，不翻译代表单词 |
| 加载 / 空 / 错误 | **都没有**：呼号恒非空，计数从 0 起；语音合成失败静默，Web Audio 失败无可见回执 | 不请求题库、不读存档、不写 URL |

> **基线口径**：本页是「本地听抄判定练习」。它**没有**呼号归属查询、DXCC / 分区、通联日志、竞赛交换、
> 存档 / 统计持久化、搜索、筛选、分享、导出、第二个题库。不要把这些能力搬进来。

### 1.2 旧页面的结构问题（源码口径）

| # | 问题 | 证据 | 影响 |
| --- | --- | --- | --- |
| P1 | **音源切换靠临时改按钮变体** | 两个裸 `button` 的 `class=move || button_class(...)`，注释自称例外 | 语义上既不是 `role="tab"` 也没有 `aria-pressed`；读屏与 e2e 只能靠文案猜当前模式 |
| P2 | **速度控件突然出现** | `{move || cw.get().then(|| view! { …NumberField… })}` | 从语音切到 CW 时卡片高度变化，速度的作用范围也没写清 |
| P3 | **一整张卡只有一条纵向动线** | 顶部计数 → 模式 → 全宽播放 → 输入 → 核对 / 下一题 | 听音、抄写、核对、计数挤在一个列里，切模式或换题都要在同一列里往返 |
| P4 | **判定反馈太薄** | 正确只写 `learning.correct`；错误只写 `tf("common.the-answer-is", &[call])` | 看不到错在哪个字符，也看不到刚才听到的拼读串 / 点划对应关系 |
| P5 | **计数抢在一行小字里** | `text-xs text-muted-foreground` 一行两个区间；连对后面还跟着「题」 | 三个数字都是练习的核心回报，却比播放键和输入框低一个层级 |
| P6 | **速查被折叠** | `<details>` + `<summary>`，26 条在展开后才出现 | 听错字母想回查要先展开、再找字母；练习与速查不在同一视野 |
| P7 | **`下一题`的层级随判定翻转** | 未判定不渲染；判定后与答案文本同排 | 主行动出现得晚，且没有从次操作升为主操作的过渡 |
| P8 | **页尾「无」没有解释** | 页面本体不含自测 / 相关；路由外壳查表未命中 | 读者不知道是「未登记」还是「加载失败」 |
| P9 | **音效失败不可见** | `speak_en` 与 `play_morse` 都没有错误回执 | 语音包缺失时按钮点了没声音，用户无法区分「听不清」和「没播放」 |

### 1.3 与相邻页面的分工（不能混）

| 页面 | 负责 | 本页不负责 |
| --- | --- | --- |
| `/callsign-copy` | 两种音源听抄随机呼号、判定式核对、三个内存计数、拼读速查 | — |
| `/phonetic` | 26 字母 ↔ ITU 代表单词的速查、点卡朗读、听单词选字母 4 选 1 | 不做呼号输入 / 抄收评分（拼读数据复用 `PHONETIC`） |
| `/morse` | Koch 训练、CW 呼号竞赛模拟、点划码表、发报练习 | 不画训练进度、不做 10 个 QSO 的交换与序号 |
| `/callsign` | 呼号结构、台站类别、分区、呼号查询与 DX 判读 | 不解析呼号归属、不做在线查询 |

---

## 2. 结构与呈现

### 2.1 版面顺序

```
HEAD   页头：SCOPE + 2 音源 / 5–40 WPM / 6 字符样本 + SIG · INDEX
01     音源与参数条：模式按钮（aria-pressed）· WPM 步进 · 本地随机口径
02     抄收台（左）+ 计数 / 展开区（右）
       ├ 状态带 → 六个字符槽位 → 播放/重播/核对/下一题 → 输入 → 判定带
       └ 已练 / 正确 / 连对 + 核对后展开的拼读串与点划带
03     拼读速查：26 字母 + 10 数字，连续台账
AFTER  自测 0 · 相关 0 · 溯源 0（写明未登记）
STATES 四态矩阵 + 音效降级脚注
DATA   数据契约 / 可得状态 / 空态 / 写入边界
FAMILY toolTrain 族级参考
```

桌面用 `minmax(0, 1fr) 320px` 的双栏把抄收台与侧栏并置；窄屏用 `minmax(0, 1fr)` 单列接力，
字符槽位从自适应列改为 3 列；状态矩阵与页尾三格在窄屏各降为单列。数据契约表放在自带 `tabindex="0"` 的滚动容器里，
表格本身可横滑，页面不横滑。

### 2.2 01 音源与参数条

| 元素 | 呈现 | 行为 / 状态 |
| --- | --- | --- |
| 模式按钮组 | 「字母解释法」「摩尔斯电码」两枚 `F.btn`，选中实心、未选中线框 | `data-on` + `aria-pressed` 三通道；切换只改音源，输入与判定保留 |
| 速度 | `F.btn −` + `F.input`（number，5–40）+ `F.btn +`，右侧「WPM · 仅摩尔斯模式生效」 | 步进钳在 5–40，与产品 `wpm.set(v.clamp(5, 40))` 同口径 |
| 范围注 | 一行说明呼号由本地随机生成：B + 字母 + 分区数字 + 2–3 位后缀 | 设计板写明固定样本，不伪随机 |

### 2.3 02 抄收台

| 区块 | 呈现 | 口径 |
| --- | --- | --- |
| 状态带 | 灯点 + 状态名 + 说明行 | 待播放 / 已播放 / 核对正确 / 核对错误；`role="status"` + `aria-live="polite"` |
| 字符槽位 | 六个等宽格：`01` 序号 / 大号字符 / 读音小字 | 未核对显示问号、读音隐藏；核对后展开字符与读音，避免提前泄题 |
| 动作行 | 播放（唯一实心）/ 重播 / 核对 / 下一题 | 下一题在判定前禁用；判定后升为实心，核对键禁用，防止重复计数 |
| 输入 | `F.field` 标签「呼号输入」+ 提示「忽略空格、连字符与斜杠；字母自动按大写核对」 | `id="copy-input"` 与标签配对；错后写 `aria-invalid="true"` |
| 判定带 | 判定词 + 「你抄的 X」+「正确答案 Y」/「抄收与目标一致」 | 颜色不单独承载语义，文字与 `data-tone` 同时在场 |
| 侧栏计数 | 已练 / 正确 / 连对三格，零值抑制色 | 只在内存，刷新清零；不接 `morse-runner`，不写 localStorage |

### 2.4 03 拼读速查

26 个字母按 `PHONETIC` 原顺序排成自适应连续台账，每格是「字母 / 代表单词 / 音节读音」；
数字行是 `0 Zero … 9 Niner`。这一块只做静态查阅，不新增点卡朗读按钮：朗读属于 `/phonetic`，
本页的播放动作只针对当前呼号（§1.3）。

### 2.5 页尾 0 块

`/callsign-copy` 不在 `topic_quiz::TOPIC_TOPS`，也不在 `related::RELATED`；路由外壳不追加题卡与内链。
新板把这三格留作位置说明，并写明原因，不伪造自测题数、相关链接或溯源卡。

---

## 3. 状态与交互契约

| 状态 | 视觉 | 文字 | ARIA / 数据 |
| --- | --- | --- | --- |
| 待播放 | 灰灯、字符槽位问号 | 「待播放 · 先点播放，再抄写」 | `data-tone="idle"`、`data-reveal="0"` |
| 已播放 | 蓝灯、播放次数进状态说明 | 「已播放 · 等待抄写」 | `data-tone="played"`，播放键可重复触发 |
| 核对正确 | 绿灯、槽位与展开区显示、计数加一 | 「核对正确 · 抄收与目标一致」 | `data-tone="right"`，下一题启用并升实心 |
| 核对错误 | 红灯、正确答案展开、连对归零 | 「核对错误 · 你抄的 X · 正确答案 Y」 | `data-tone="wrong"`、输入 `aria-invalid="true"` |
| 音效降级 | 灯不前进，仍给文本回执 | 语音合成无英文语音包 / Web Audio 被拒 | 不伪造播放成功；`S9.toast` 只作文字回执 |

| 动作 | 触发 | 结果 |
| --- | --- | --- |
| `copy-jump` | 页头「进入抄收台」 | 滚到 `#copy-drill` 并聚焦，不写 URL |
| `copy-mode` | 两枚模式按钮 | 切 `data-copy-mode`，同步 `data-on` / `aria-pressed` 与播放键文案 |
| `copy-wpm-step` | `−` / `+` | 读 `#copy-wpm`，钳在 5–40，更新 WPM 脚注 |
| `copy-play` | 播放 / 重播 | 语音模式朗读拼读串；CW 模式按 WPM 播放呼号点划，并闪一下触发键 |
| `copy-check` | 核对 | 规范化比较，展开对照，更新四个区与三个计数；判定后禁用 |
| `copy-next` | 下一题 | 复位输入 / 槽位 / 状态 / 判定，保留计数；提示产品会随机换呼号 |

键盘路径：页头跳到抄收台 → 选择音源 → 调整速度 → 播放 → Tab 到输入框抄写 → Tab 到核对 → Tab 到下一题。
输入框回车在产品里等同核对；设计板用显式按钮表达同一动作，不伪造键盘事件。

---

## 4. 视觉取值

| 项 | 取值 | 来源 |
| --- | --- | --- |
| 色彩 | 页面底 `--bg`、卡面 `--surface`、内凹 `--surface-2`、仪器屏 `--screen-bg` | 规范 `§3.1`；状态只用 `--green` / `--red` / `--blue` token，不写字面色 |
| 行动 | 播放与判定后的下一题是唯一实心行动色 `--accent`；重播 / 核对用线框 | 规范 `§3.1`「一屏只有一个实心行动色」 |
| 圆角 | 卡 `--r4` / `--r5`，槽位与读数格 `--r3`，小格 `--r2` | 规范 `§3.2`，不写裸 `px` |
| 字体 | 呼号 / 点划 / 序号 / 计数用 `--font-mono` + `tabular-nums`；正文 15px / 1.55 | 规范 `§3.2` |
| 间距 | 区块间距 14px，卡内 14px，槽位与读数格 8px | 与 `pg_phonetic`、`pg_rst` 同族节奏 |
| 层级 | 状态灯 6px、焦点虚线 2px `--blue`；容器只有一层 `border` | 规范 `§3.3`、`§6`，不叠 inset 线 |
| 动效 | 悬停 / 状态换色走 `--dur-fast`；槽位展开用文字替换，不做高度动画 | 规范 `§3.4`；循环动画不进本页 |

---

## 5. 数据契约与边界

### 5.1 契约面板登记的项

`S9.routeDataContract('/callsign-copy', 'toolTrain')` 由 `OVR-/callsign-copy` 精确覆盖，登记：

| 契约项 | 来源 / 判定 |
| --- | --- |
| 呼号 | `callsign_copy.rs::gen_callsign`，B + 字母 + 分区数字 + 2–3 位后缀；设计板固定样本 `BG1ABC` |
| 音源 | `speech.rs::speak_en`（Web Speech API `en-US`）与 `morse_audio.rs::play_morse`（Web Audio） |
| 速度 | `wpm` 5–40，默认 15，只在摩尔斯模式生效 |
| 核对 | `normalize()` 去空白 / `-` / `/`、转大写后整串相等 |
| 计数 | `total` / `correct` / `streak` 只在内存，刷新清零 |
| 速查 | `PHONETIC` 26 条 + `read_char` 10 个数字，编译期常量 |
| 页尾 | `topic_quiz::TOPIC_TOPS` 与 `related::RELATED` 均未登记，0 块 |

可得状态：**本地交互 · 编译期静态表 + 浏览器语音 / Web Audio；计数只在内存，刷新清零**。
空态策略：**没有加载态；计数从 0 起；未核对时槽位显示问号；音效失败只留文字回执**。
写入边界：**不写 URL、不读 storage、不发请求**。

### 5.2 需要产品确认的两处提案

1. **核对后展开拼读串与点划带**。产品现在只回「正确 / 答案是 XXX」。新板把读音与码带作为教学反馈展开；
   若要落地，需在 `callsign_copy.rs` 的判定分支增加对应视图，并保留 i18n 词条走 `t()` / `tf()`。
2. **音源按钮的语义**。产品现在是裸 `button` + `variant` 切换（源码注明为刻意的例外）；
   新板用统一按钮工厂 + `data-on` / `aria-pressed`。若落地，需要同步修改 e2e 里按文案定位的契约（§8）。

除这两处外，新板不改变任何数据口径：随机规则、5–40 限速、规范化比较、内存计数、静态速查与产品一致。
`morse-runner` 是 `/morse` 的竞赛统计存储，本页不读也不写（§1.3）。

---

## 6. 落板实现

| 文件 | 改动 |
| --- | --- |
| [`s9/src/pages/pg_callsign_copy.js`](s9/src/pages/pg_callsign_copy.js) | 路由骨架板原位提升为页面级板；页头 / 01–03 / 页尾 / 四态 / 契约 / 族级依次落位；复用 `PHONETIC_ALPHABET` 与 `COPY_DIGIT_WORDS` |
| [`s9/style/page-specific.css`](s9/style/page-specific.css) | 追加 `.s9-copy-*` 段；两档栅格、槽位、读数、状态灯与窄屏单列 |
| [`s9/src/runtime/actions.js`](s9/src/runtime/actions.js) | 追加 `copy-jump` / `copy-mode` / `copy-wpm-step` / `copy-play` / `copy-check` / `copy-next` |
| [`s9/src/core.js`](s9/src/core.js) | `OVR-/callsign-copy` 精确契约替换骨架摘要 |
| [`s9/src/constants.js`](s9/src/constants.js) | `PROMOTED_PAGE_BOARDS` 加 `pg_callsign_copy`；`PG_SIG_OVERRIDES['/callsign-copy'] = 'index'` |
| [`s9-console-page-coverage.md`](s9-console-page-coverage.md) | `/callsign-copy` 改为页面级板；快照计数 186 / 0；补上 `index` 签名与契约说明 |
| [`docs/README.md`](../../README.md) | 设计文档索引加一行 |

设计板可通过 `http://127.0.0.1:8090/docs/design/modern/s9-console-design.html#/pg_callsign_copy` 打开（需本地静态服务）。
自检命令：

```bash
node --check docs/design/modern/s9/src/pages/pg_callsign_copy.js
node --check docs/design/modern/s9/src/runtime/actions.js
node --check docs/design/modern/s9/src/core.js
node --check docs/design/modern/s9/src/constants.js
cargo make readme-check
cargo make check-structure
```

产品代码、e2e 用例、i18n 词条与 `public/data/i18n/{en,es}.json` 生成物均未改动，因此不需要 `cargo make i18n-pack`；
如后续决定把 §5.2 的两处提案落到产品页，再按仓库规则补三语词条、跑门禁与 `new_features.spec.ts`。

---

## 7. 验收清单

- [x] 功能基线逐项落板：两种音源、随机呼号口径、5–40 WPM、判定核对、三个内存计数、26 + 10 速查、页尾 0 块。
- [x] 未核对不泄题：字符槽位是问号，读音隐藏，展开区只有占位文案。
- [x] 四态三通道：灯色 + 状态文字 + `data-tone`；核对错误时输入带 `aria-invalid="true"`。
- [x] 音源按钮有 `aria-pressed`，输入有 `Field` 标签，播放 / 重播 / 核对 / 下一题有可访问名。
- [x] 下一题判定前禁用，判定后启用；核对后禁用，防止一次抄写重复计数。
- [x] 数据契约登记来源 / 可得状态 / 空态 / 写入边界；没有业务读数靠路径哈希生成。
- [x] 页尾三格写明 0 题 / 0 条 / 无溯源的原因，不伪造内容。
- [x] `/callsign-copy` 精确落板 `pg_callsign_copy`，签名 `index`，级别页面级，覆盖矩阵与运行时计数同步。
- [ ] 产品在采纳 §5.2 提案后，补 e2e 断言与三语文案，并重跑 `new_features.spec.ts`。
