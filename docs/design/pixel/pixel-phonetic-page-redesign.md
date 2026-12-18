# PIXEL PRESS · 字母解释法页面设计（`/phonetic`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/phonetic` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/phonetic.js`](press/pages/phonetic.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/phonetic` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/phonetic` |
| 注册表标题 | 字母解释法 |
| 页头标题 | 字母解释法 |
| 分组 / 签名 | 知识与速查 / `index` |
| 现代风页面板 | `pg_phonetic`（key `reference`） |
| 数据来源 | crates/core 速查表 · data/glossary/*.json · radio-law 常量 |
| 可得状态 | 静态数据 · 本地可得 |
| 空态策略 | 本页没有预置业务读数 |
| 页面实现 | [`press/pages/phonetic.js`](press/pages/phonetic.js) · [`../modern/s9/src/pages/pg_phonetic.js`](../modern/s9/src/pages/pg_phonetic.js) 的像素风重排 |

> 口径：速查表来自静态集合；不得把路径长度或字符哈希当条目数。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 速查条目 / 术语 / 公式 / 前缀表 / 法规条文锚点 | crates/core 速查表 · data/glossary/*.json · radio-law 常量 | 静态数据 · 本地可得 |
| 空态策略 | 本页没有预置业务读数 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | REFERENCE / PHONETIC |
| 主张（h1） | 字母解释法 |
| 副题 | ITU 语音字母表 · 话音通联拼读呼号 |
| 导语 / 边界说明 | 26 个字母各配一个固定单词；点击任意行朗读，听辨台用 4 选 1 验证。 ITU 字母表 · 26 条静态数据 26 个字母 · 26 个拼读词 · 听辨 4 选 1 |
| 标签行 | STATIC · 编译期 / SIG · INDEX |
| 页头右栏仪器 | 注记：「ITU 字母表 · 26 条静态数据」 |

本页由 2 个结构块组成，主要面板：字母表 / ALPHABET、听辨台 / LISTEN。

**无标题面板**
- 正文：「用法 / HOW TO SPELL 用固定单词代表每个字母，话音通联拼读呼号时使用，避免近音字母（如 B、D、E、P、T）听错。」
- 注记：「CALLSIGN / 示例」
- 正文：「BG4XXX → Bravo Golf Four X-ray X-ray X-ray」
- 注记：「读音按音节分段（AL · FAH）；数字仍直接读数字，本页只收 A–Z。点击字母行即可朗读。」

**并排面板（第 2 组）**

**字母表 / ALPHABET** · 26 个拼读词 · 点击任意行朗读
- 正文：「A – M 13 个」
- 条目行（13 条）：01 A Alfa AL · FAH / 02 B Bravo BRAH · VOH / 03 C Charlie CHAR · LEE / 04 D Delta DELL · TAH 等 13 项
- 正文：「N – Z 13 个」
- 条目行（13 条）：14 N November NO · VEM · BER / 15 O Oscar OSS · CAH / 16 P Papa PAH · PAH / 17 Q Quebec KEH · BECK 等 13 项

**听辨台 / LISTEN** · 26 个词 · 4 选 1
- 注记：「状态」
- 正文：「待播放」
- 注记：「点击下方播放一个拼读词」
- 操作：播放拼读单词点击后从 4 个字母中选出它代表的字母
- 正文：「正确 0 错误 0 本轮只在内存 · 刷新清零」
- 操作：K / B / Q / R
- 正文：「— 听不清可以重播；选择后立即判分。 下一题」
- 注记：「朗读依赖浏览器语音合成；无语音包时只有文字回执。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_phonetic`（[pg_phonetic.js](../modern/s9/src/pages/pg_phonetic.js)）；对应重设计文档 [`s9-phonetic-page-redesign.md`](../modern/s9-phonetic-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`02` 的依据保持。

> 现代风参考要点：把「26 张等权卡片 + 埋在下方的 4 选 1 测验」改成一座拼读台（PHONETIC BENCH）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：本页没有预置业务读数

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/phonetic` 条目为 `custom: true`，页面文件 [`press/pages/phonetic.js`](press/pages/phonetic.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
