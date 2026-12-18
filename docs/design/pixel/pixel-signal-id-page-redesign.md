# PIXEL PRESS · 信号听辨向导页面设计（`/signal-id`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/signal-id` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/signal-id.js`](press/pages/signal-id.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/signal-id` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/signal-id` |
| 注册表标题 | 信号听辨 |
| 页头标题 | 信号听辨向导 |
| 分组 / 签名 | 工具与实时 / `lab` |
| 现代风页面板 | `pg_signal_id`（key `toolCalc`） |
| 数据来源 | crates/core/src/signal_id.rs（PROFILES 19 条 · Sound 6 / Rhythm 5 / Bandwidth 4 · SignalQuery / narrow / profile / overlaps）· crates/app/src/pages/signal_id.rs（3 组 ChipGroup / 候选列表 / 空态）· data/i18n/{zh,en,es}/{signal,shell}.json · crates/core/src/registry.rs |
| 可得状态 | 编译期静态特征表 · 本机即时收窄；无后端、无加载 |
| 空态策略 | 默认返回全部 19 条；条件互相矛盾时返回 0 条，页面显示固定空态句，不猜「最接近」 |
| 页面实现 | [`press/pages/signal-id.js`](press/pages/signal-id.js) · [`../modern/s9/src/pages/pg_signal_id.js`](../modern/s9/src/pages/pg_signal_id.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；筛选只在组件信号里，刷新即回到「不限」。听感 / 节奏 / 带宽 / 候选刻度是呈现派生，PROFILES 与页面文案不改写；本页不播放音频、不运行解码器，协议与能否解码交给各模式页。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 19 条模式特征（key / sounds / rhythms / bandwidth_hz / page） / 3 组单选条件：听感 6 + 不限 / 节奏 5 + 不限 / 带宽 4 + 不限 / 匹配规则：听感 ∈、节奏 ∈、带宽区间闭区间有交集 / 候选列表（按 PROFILES 顺序，无排序 / 分页） / 19 个页面入口（17 个唯一路径） / 页尾 0 块（自测 / 相关主题 / 溯源均未登记） | crates/core/src/signal_id.rs（PROFILES 19 条 · Sound 6 / Rhythm 5 / Bandwidth 4 · SignalQuery / narrow / profile / overlaps）· crates/app/src/pages/signal_id.rs（3 组 ChipGroup / 候选列表 / 空态）· data/i18n/{zh,en,es}/{signal,shell}.json · crates/core/src/registry.rs | 编译期静态特征表 · 本机即时收窄；无后端、无加载 |
| 空态策略 | 默认返回全部 19 条；条件互相矛盾时返回 0 条，页面显示固定空态句，不猜「最接近」 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | TOOLS / SIGNAL ID · 听辨向导 |
| 主张（h1） | 信号听辨向导 |
| 副题 | 按听感特征收窄到具体模式，再交给对应解码器 |
| 导语 / 边界说明 | 本页只做排除法：三组条件各自可「不限」，结果按特征表逐项取交集。同一组特征下并存多个模式是正常的，页面不给唯一答案；协议细节与能否解码交给各模式页。 |
| 标签行 | STATIC · 编译期 / SIG · LAB |
| 页头读数 | 19 种模式· 3 组条件· 19 个页面入口 |
| 页头右栏仪器 | 正文：「听感图例 / SOUND KEY6 种 人声 稳定音 双音 多音 噪声 扫频」；注记：「听感示意 · 非实测频谱」；注记：「19 种模式全部来自编译期特征表；本页没有频率、增益、阈值或音频播放。」 |

本页由 3 个结构块组成，主要面板：01 收窄台 / NARROW、02 候选池 / CANDIDATES、03 读法 / FIELD NOTES。

**01 收窄台 / NARROW** · 3 组条件 · 各自可「不限」· 听感 → 节奏 → 带宽
- 小标题：听感 / SOUND
- 正文：「有没有音高？几个音在动？ 6 种形态」
- 条目行（7 条）：不限 / 像人说话 / 一个有音高的稳定音 / 两个音来回切换 等 7 项
- 小标题：节奏 / RHYTHM
- 正文：「声音是连续的，还是一阵一阵？ 5 种节奏」
- 条目行（6 条）：不限 / 连续不断 / 人工键入，长短不齐 / 周期性突发 等 6 项
- 小标题：带宽 / BANDWIDTH
- 正文：「在频谱上占多宽？不确定就不限。 4 档带宽」
- 条目行（5 条）：不限 / 小于 250 Hz / 250 Hz – 1 kHz / 1 kHz – 3 kHz 等 5 项
- 正文：「当前收窄 / NARROWED TO 听感不限 节奏不限 带宽不限 只选你确定的那一项；不确定就用「不限」，不要猜。」
- 注记：「三组条件各自单选，「不限」是默认值；选择即刷新候选，没有「查询」按钮。听感 / 节奏 / 带宽的顺序按现场最容易判断的先后排列。」

**02 候选池 / CANDIDATES** · 按特征表取交集 · 顺序从窄带到宽带 / 图像
- 读数（2 项）：19 / 19 条特征刻度 · 顺序 = 窄 → 宽 —
- 条目行（19 条）：CW 等幅电报 CW / RTTY RTTY / PSK31 PSK31 / FT8 FT8 等 19 项
- 注记：「候选按 PROFILES 顺序并列，不排序、不分页、不给唯一答案；每张卡都指向对应的模式页或解码器。带宽四格按闭区间交集点亮，边界点算重叠。」

**03 读法 / FIELD NOTES** · 排除法 · 不是识别器
- 正文：「01听感 → 02节奏 → 03带宽 按现场最容易判断的先后」
- 条目行（3 条）：先选最确定的一项 / 并存是正常的 / 空结果不是故障
- 正文：「本页只到「可能是谁」；能不能解，交给每个模式页与对应解码器。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_signal_id`（[pg_signal_id.js](../modern/s9/src/pages/pg_signal_id.js)）；对应重设计文档 [`s9-signal-id-page-redesign.md`](../modern/s9-signal-id-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「三行文字胶囊 + 19 张通用卡」改成一座听辨台（SIGNAL IDENTIFICATION DESK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：默认返回全部 19 条；条件互相矛盾时返回 0 条，页面显示固定空态句，不猜「最接近」

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/signal-id` 条目为 `custom: true`，页面文件 [`press/pages/signal-id.js`](press/pages/signal-id.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
