# PIXEL PRESS · 许可与对应源码页面设计（`/license.html`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/license.html` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/license-html.js`](press/pages/license-html.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/license.html` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/license.html` |
| 注册表标题 | 许可与对应源码 |
| 页头标题 | 许可与对应源码 |
| 分组 / 签名 | 站点直链 / `read` |
| 现代风页面板 | `pg_license_html` |
| 数据来源 | crates/app/src/pages/license_notice.rs（3 张卡 / 6 个声明链接 / 7 条来源 / 返回首页）· data/i18n/zh/shell.json（24 个 shell.software-license-* / shell.github-repository / shell.home 词条）· postbuild 生成的静态应用壳别名 · docs/engineering/licensing.md（MIT / GPL 例外边界） |
| 可得状态 | 编译期静态文案 · 本地可得；无 API / 题库 / 日志 / 本地存储；不展示在线状态与调用量 |
| 空态策略 | 文案与链接均为编译期常量，页面不发请求、无加载 / 错误 / 空态；页尾自测 0、相关主题 0、ProvenanceNote 未挂载 |
| 页面实现 | [`press/pages/license-html.js`](press/pages/license-html.js) · [`../modern/s9/src/pages/pg_license_html.js`](../modern/s9/src/pages/pg_license_html.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求 / 不代理外链；原文整句逐字照录，编号 G1–G2、D01–D06、S1–S7 与 4 项读数都是呈现派生。NAVTEX 条目在产品页就是无链接的纯文本，本板不补外链；本页的「组件来源」是正文段落，不是路由外壳追加的 ProvenanceNote；设台申请 6 组 23 项清单属 /license，不属本页。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 2 个许可条款段落（MIT 基础 / GPL-3.0-only 例外）与版权行 / 6 个声明文件链接（2 许可全文 + 4 第三方声明） / 对应源码 2 段说明与 GitHub 仓库按钮 / 7 条组件来源（6 条带上游名 / 说明 / 仓库路径 + 1 条第三方附则） / 37 处可见文本（24 个词条 + 13 处字面串） / 返回首页按钮 1 个 | crates/app/src/pages/license_notice.rs（3 张卡 / 6 个声明链接 / 7 条来源 / 返回首页）· data/i18n/zh/shell.json（24 个 shell.software-license-* / shell.github-repository / shell.home 词条）· postbuild 生成的静态应用壳别名 · docs/engineering/licensing.md（MIT / GPL 例外边界） | 编译期静态文案 · 本地可得；无 API / 题库 / 日志 / 本地存储；不展示在线状态与调用量 |
| 空态策略 | 文案与链接均为编译期常量，页面不发请求、无加载 / 错误 / 空态；页尾自测 0、相关主题 0、ProvenanceNote 未挂载 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | STATIC NOTICE · /LICENSE.HTML |
| 主张（h1） | 许可与对应源码 |
| 副题 | 各组件的许可全文、来源与发布版本源码 |
| 导语 / 边界说明 | 本页是 postbuild 生成的静态许可文档：组件许可、许可全文、对应源码与组件来源。不展示在线状态、调用量或任何业务读数。 |
| 标签行 | 静态文档 / 2 许可条款 / 37 处原文 |
| 页头右栏仪器 | 图示 / 图形：「发布物许可边界：基础 MIT 与解码器 GPL-3.0-only 例外并列，非数量比例」 |

本页由 5 个结构块组成，主要面板：01 许可闸门 / LICENSE GATES、许可全文与声明 / LICENSE FILES、02 对应源码 / SOURCE HANDOFF、03 组件来源 / PROVENANCE。

**自由区块（无面板外壳）**
- 读数（4 项）：2 / 6 / 7 / 37

**01 许可闸门 / LICENSE GATES** · 2 条款并列 · 不能用 MIT 概括整个发布物
- 卡片（2 张）：基础许可 / BASE / 例外条款 / EXCEPTION
- 注记：「两段许可文字逐字照录；编号、色轨与「基础 / 例外」标签只服务扫读，不改变条款效力。」

**许可全文与声明 / LICENSE FILES** · 6 个链接 · 2 全文 + 4 第三方声明
- 卡片（6 张）：MIT 许可全文 / GNU GPL v3 许可全文 / lrpt-encoder 的 MIT 声明 / olivia-python 的 MIT 声明 等 6 项

**02 对应源码 / SOURCE HANDOFF** · 5 类材料 · 版本必须一致
- 卡片（2 张）：完整对应源码包含 Rust 源码、Cargo.lock、构建配置、Worker 胶水生成任务与所需静态资源。 / 部署方应提供与实际构建版本一致的提交或源码归档，不能以仓库最新版本替代发布版本。

**03 组件来源 / PROVENANCE** · 6 条带上游名与仓库路径 + 1 条附则
- 正文：「S1 DominoEX · fldigi」
- 标签：GPL
- 正文：「算法与 Varicode 表来自 fldigi（GNU GPL v3）；DominoEX Varicode 表版权为 © 2001–2003 Tomi Manninen OH2BNS，FEC 模式的 MFSK Varicode 为 IZ8BLY 所定义、交织器改编自 gMFSK…」
- 标签：GPL
- 正文：「MFSK 的卷积码 / Viterbi / 交织器与发收端逻辑转写自 fldigi（GNU GPL v3）；MFSK 的设计与 Varicode 为 IZ8BLY 所定义，交织器与 Viterbi 改编自 gMFSK（© 2001–2003 Tomi Manninen OH2B…」
- 标签：GPL
- 正文：「THOR 的卷积码 / Viterbi / 交织器与发收端逻辑转写自 fldigi（GNU GPL v3）；THOR 的设计为 © Nino Porcino IZ8BLY，Varicode 在 IZ8BLY MFSK Varicode 之上扩展二次字符集（© 2008 Dave…」
- 标签：GPL
- 正文：「链路与帧层部分来自 artlav/meteor_decoder（GNU GPL v3）；lrpt-encoder 来源及 MIT 声明见下方仓库路径。 crates/lrpt/reference/README.md S5 NAVTEX · AI5GW/CCIR476」
- 标签：GPL
- 正文：「原文无外链 CCIR 476（SITOR-B）码表转写自 AI5GW/CCIR476（GNU GPL v3）；来源声明见下方仓库路径。 crates/navtex/src/codec.rs S6 FT8 / FT4 · kgoba/ft8_lib · KISS FFT」
- 标签：MIT + BSD
- 正文：「FT8 / FT4 解码器的消息打包、CRC-14、LDPC 软译码、同步与 waterfall 转写自 kgoba/ft8_lib（MIT），测试录音同源；混合基 FFT 转写自 KISS FFT（BSD-3-Clause）。两份版权与许可声明见上方链接。 crates/ft…」
- 正文：「S7 THIRD PARTY / 附则 其他第三方源码、字体与示例数据保留各组件目录中的来源和许可证，不由站点默认 MIT 许可覆盖。 原文无单一路径」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_license_html`（[pg_license_html.js](../modern/s9/src/pages/pg_license_html.js)）；对应重设计文档 [`s9-license-notice-page-redesign.md`](../modern/s9-license-notice-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「左侧六行假章节 + 右侧三段概述」改成一张 许可卷宗（LICENSE DOSSIER）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：文案与链接均为编译期常量，页面不发请求、无加载 / 错误 / 空态；页尾自测 0、相关主题 0、ProvenanceNote 未挂载

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/license.html` 条目为 `custom: true`，页面文件 [`press/pages/license-html.js`](press/pages/license-html.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
