# PIXEL PRESS · RST 信号报告页面设计（`/rst`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/rst` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/rst.js`](press/pages/rst.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/rst` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/rst` |
| 注册表标题 | RST 信号报告 |
| 页头标题 | RST 信号报告 |
| 分组 / 签名 | 知识与速查 / `index` |
| 现代风页面板 | `pg_rst`（key `reference`） |
| 数据来源 | ham_web_core::rst::{READABILITY, SIGNAL_STRENGTH, TONE, RST_EXAMPLES} · morse_audio::play_tone |
| 可得状态 | 编译期静态数据 · 本地可得 · 试听在浏览器内合成 |
| 空态策略 | 常量恒非空（R 5 / S 9 / T 9 / 示例 3）；不画空态 |
| 页面实现 | [`press/pages/rst.js`](press/pages/rst.js) · [`../modern/s9/src/pages/pg_rst.js`](../modern/s9/src/pages/pg_rst.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；试听是 700 Hz 纯音，听辨与测验成绩只在内存，刷新清零。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | R 可懂度 5 级 / S 信号强度 9 级 / T 音调 9 级 / 3 条常用报告 / 听辨练习 / RST 测验 | ham_web_core::rst::{READABILITY, SIGNAL_STRENGTH, TONE, RST_EXAMPLES} · morse_audio::play_tone | 编译期静态数据 · 本地可得 · 试听在浏览器内合成 |
| 空态策略 | 常量恒非空（R 5 / S 9 / T 9 / 示例 3）；不画空态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | REFERENCE / RST |
| 主张（h1） | RST 信号报告 |
| 副题 | 可懂度 R · 信号强度 S · 音调 T |
| 导语 / 边界说明 | 话音常用 RS，CW 用 RST；T 只描述音调，不用于话音。 R 5 级 · S 9 级 · T 9 级 · 3 条常用报告 · 2 项判读 |
| 标签行 | STATIC · 编译期 / SIG · INDEX |

本页由 5 个结构块组成，主要面板：报告结构 / REPORT ANATOMY、R · 可懂度 / READABILITY、S · 信号强度 / STRENGTH、T · 音调 / TONE、判读练习 / DRILLS。

**无标题面板**
- 正文：「通道 / CHANNELS」
- 条目行（5 条）：01 报告结构 / 02 R 可懂度 / 03 S 信号强度 / 04 T 音调 等 5 项
- 正文：「判读练习」

**报告结构 / REPORT ANATOMY** · 示例 599 · 3 条常用报告
- 正文：「CW · 示例读数 SAMPLE · 599」
- 条目行（3 条）：R · 可懂度 / S · 信号强度 / T · 音调
- 操作：试听 S9
- 注记：「700 Hz · 0.7 s · 音量 85% · 与 S9 行同一音量」
- 注记：「示例读数只说明读法，不是信号实测。」
- 条目行（4 条）：话音 / SSB · FM / CW / 等幅电报 / 报法 / 位数 / T 只用于 CW；话音报告不报 T。示例取自 core::rst::RST_EXAMPLES。

**R · 可懂度 / READABILITY** · 5 级 · 1–5
- 正文：「R1 无法辨别 R2 偶尔可辨个别字 R3 有相当困难才能辨别 R4 基本可辨，略有困难 R5 完全清晰可辨」
- 注记：「R 只描述“听懂多少”；S 与 T 各 9 级，R 只有 5 级。」

**并排面板（第 4 组）**

**S · 信号强度 / STRENGTH** · 9 级 · 可试听
- 正文：「S1 极微弱信号 S2 很弱信号 S3 弱信号 S4 较弱信号 S5 中等信号 S6 中等偏强 S7 较强信号 S8 很强信号 S9 极强信号」
- 注记：「点击播放对应强度 · 700 Hz 纯音 · 0.7 s · 音量 5% → 85%」

**T · 音调 / TONE** · 9 级 · 仅 CW
- 正文：「T1 极粗糙的交流声 T2 很粗糙的交流声 T3 粗糙、带交流声 T4 略带粗糙 T5 轻微滤波的交流声 T6 滤波音，略有波纹 T7 接近纯音，稍有波纹 T8 接近纯音 T9 纯净音调」
- 注记：「T 只出现在 CW 报告里；话音报 RS。」

**判读练习 / DRILLS** · 2 项 · 随机抽题 · 成绩只在内存
- 小标题：听信号判断 S 值
- 正文：「9 档 · 听音判读」
- 注记：「播放后凭响度判断信号强度；每轮随机 S1–S9。」
- 操作：播放信号
- 正文：「点击播放一段信号」
- 条目行（9 条）：S1 / S2 / S3 / S4 等 9 项
- 正文：「— 播放后凭响度判断信号强度 下一题 正确 0 错误 0 播放次数不限 · 刷新清零」
- 小标题：RST 测验
- 正文：「23 个代码 · 4 选 1」
- 注记：「这个信号报告的含义是？」
- 正文：「T5 T · 音调（CW） 从 1–9 中选择」
- 条目行（4 条）：完全清晰可辨 / 略带粗糙 / 极微弱信号 / 轻微滤波的交流声
- 正文：「— 选择一个含义后判分 下一题 正确 0 错误 0 判分后显示正确项 · 刷新清零」
- 注记：「听辨与测验互不影响：听辨随机播放一个 S 档，测验随机抽一个 R/S/T 代码；两者都不写 URL / 存储。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_rst`（[pg_rst.js](../modern/s9/src/pages/pg_rst.js)）；对应重设计文档 [`s9-rst-page-redesign.md`](../modern/s9-rst-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`05` 的依据保持。

> 现代风参考要点：把「三张数字卡 + 五张等权列表卡 + 两张通用练习卡」改造成一座三通道判读台（RST READOUT BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内为静态展示」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（R 5 / S 9 / T 9 / 示例 3）；不画空态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/rst` 条目为 `custom: true`，页面文件 [`press/pages/rst.js`](press/pages/rst.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
