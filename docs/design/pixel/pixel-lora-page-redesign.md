# PIXEL PRESS · LoRa / Meshtastic / AREDN 页面设计（`/lora`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/lora` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/lora.js`](press/pages/lora.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/lora` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/lora` |
| 注册表标题 | LoRa / Meshtastic / AREDN |
| 页头标题 | LoRa / Meshtastic / AREDN |
| 分组 / 签名 | 知识与速查 / `read` |
| 现代风页面板 | `pg_lora`（key `modes`） |
| 数据来源 | ham_web_core::lora_knowledge::{LORA_CONCEPTS, LORA_PARAMS, LORA_COMPLIANCE, LORA_TIPS} |
| 可得状态 | 编译期静态数据 · 本地可得 |
| 空态策略 | 常量恒非空（编译期数组；页面不做加载 / 错误态） |
| 页面实现 | [`press/pages/lora.js`](press/pages/lora.js) · [`../modern/s9/src/pages/pg_lora.js`](../modern/s9/src/pages/pg_lora.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；概念、参数、合规差异与要点逐字照录 core。身份拆分、SF 阶梯、频段尺与三个小图是呈现派生，原文整句仍在各卡与各行里；本路由不在 topic_quiz::TOPIC_TOPS / related::RELATED 中，页尾不追加外壳块。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 6 条核心概念（LoRa / Meshtastic / AREDN / SF / BW / CR） / 4 条调制参数（参数 / 取值 / 取舍） / 4 条合规差异（频段 / 法律身份 / 执照与功率） / 5 条要点 / 页尾自测 / 相关主题：未登记，不出现 | ham_web_core::lora_knowledge::{LORA_CONCEPTS, LORA_PARAMS, LORA_COMPLIANCE, LORA_TIPS} | 编译期静态数据 · 本地可得 |
| 空态策略 | 常量恒非空（编译期数组；页面不做加载 / 错误态） | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | MODES / DATA NETWORKS |
| 主张（h1） | LoRa / Meshtastic / AREDN |
| 副题 | 低功耗广域 LoRa、离网网状网与业余高速数据网 |
| 导语 / 边界说明 | 只做三种数据网络技术的入门与国内合规口径：核心概念、LoRa 调制参数、频段与法律身份、操作要点；不展开设备选购、固件配置、组网参数或电台申报流程。本路由未登记自测与相关主题。 6 概念 · 4 参数 · 4 频段 · 5 要点 |
| 标签行 | STATIC · 编译期 / SIG · READ |
| 页头右栏仪器 | 正文：「三种数据网 / THREE DATA NETS03–01」；条目行（3 条）：AREDN / Meshtastic / LoRa；注记：「三者不是同一套协议栈：LoRa 是调制，Meshtastic 是网状网，AREDN 是骨干网；能不能发射，由频段与执照决定。」 |

本页由 4 个结构块组成，主要面板：身份三读 / THREE IDENTITIES、调制台 / MODULATION BENCH、频段与法律身份 / BAND & LICENSE、操作底线 / KEY POINTS。

**身份三读 / THREE IDENTITIES** · 3 技术 · 6 概念去重
- 正文：「01 调制 随频段」
- 小标题：LoRaLONG RANGE
- 正文：「Long Range，线性调频扩频（CSS）调制：把每个数据位展开成多个码片，以低速换远距离与低功耗，典型速率约 0.3–50 kbps。 CSS0.3–50 kbps低速换距离 02 组网 多为免执照 · 微功率」
- 小标题：MeshtasticMESH
- 正文：「基于 LoRa 的开源离网网状通信项目，用廉价 LoRa 模块组网，适合无基础设施的场景；多工作在免执照的 ISM / 微功率频段。 开源离网ISM / 微功率 03 骨干 业余执照」
- 小标题：AREDNAMATEUR RADIO EMERGENCY DATA NETWORK
- 正文：「Amateur Radio Emergency Data Network：在 2.4 / 5.8 GHz 用改固件的商用 Wi-Fi 设备搭高速数据网，用于应急通信骨干，需要业余执照。 2.4 / 5.8 GHz改固件 Wi-Fi应急骨干」
- 注记：「三条技术条目与说明逐字照录 core；角色（调制 / 组网 / 骨干）与身份标签是呈现派生；三个图标只表示形态（CSS / 网状 / 骨干），不是实测图。SF / BW / CR 三条概念不在此重复，移到下一块的三个旋钮，与取值、取舍同屏。」

**调制台 / MODULATION BENCH** · 3 旋钮 + SF 阶梯 · 4 参数
- 小标题：扩频因子 SF
- 正文：「SPREADING FACTOR 取值7–12」
- 图示 / 图形：「SF7 到 SF12 的扩频因子阶梯：码片数按 2 的 SF 次方增加，相对速率每级减半；SF11、SF12 建议开启低速率优化」
- 正文：「是什么 每个数据位被展开成 2^SF 个码片；SF 越大越抗噪、越慢，SF7 最快、SF12 传得最远。 取舍 每升一级，灵敏度提高约 2.5 dB、速率减半：SF 越大传得越远但越慢。」
- 小标题：带宽 BW
- 正文：「BANDWIDTH 取值62.5–500 kHz」
- 图示 / 图形：「带宽示意：越宽速率越高、灵敏度越低；越窄越抗噪但越慢」
- 正文：「是什么 调制带宽（kHz）；越宽速率越高、灵敏度越低。 取舍 越宽速率越高、灵敏度越低；越窄越抗噪但越慢。」
- 小标题：编码率 CR
- 正文：「CODING RATE 取值4/5、4/6、4/7、4/8」
- 图示 / 图形：「编码率示意：4/5 到 4/8，冗余比例越高，纠错能力越强、有效速率越低」
- 正文：「是什么 前向纠错的冗余比例，从 4/5 到 4/8；冗余越少越快、越容易被干扰破坏。 取舍 冗余越少越快、越容易被干扰破坏。」
- 正文：「低速优化 符号时间 > 16 ms 时建议开启（125 kHz 下即 SF11 / SF12） 符号时间太长时，晶振误差会让收发失同步；开启可纠正长时间符号的漂移。」
- 注记：「SF 阶梯的 2^SF 码片数与相对速率是呈现派生（原文只给「每升一级 +2.5 dB、速率减半」）；带宽梯度与编码率格子只表示方向；四行参数的取值与取舍逐字照录 core。」

**频段与法律身份 / BAND & LICENSE** · 4 频段 · 需执照 1 · 免执照 2 · 境外 1
- 图示 / 图形：「频段尺示意：430–440 MHz 业余业务需执照，内含 433.05–434.79 MHz ISM 免执照微功率；470–510 MHz 为 LoRa 民用计量微功率；868 / 915 MHz 为中国大陆不适用的欧美频段」
- 卡片（4 张）：430–440 / 433.05–434.79 / 470–510 / 868 / 915
- 注记：「频段、法律身份、执照与功率、用途逐字照录 core；频谱尺只示意相对位置与嵌套关系，不按 430→915 等比；430–440 内的 ISM 子段按 433.05–434.79 在 430–440 中的位置等比放置。同段并存的法律身份见要点 04。」

**操作底线 / KEY POINTS** · 5 条 · 原文顺序
- 卡片（5 张）：LoRa 以低速换远距离与低功耗，适合传感器、短报文、位置上报，不适合语音和视频。 / Meshtastic 走免执照的微功率频段：功率受限、通信不加密，别当高可用或保密链路用。 / AREDN 是业余高速数据骨干，需要执照，用于应急通信的站点互联。 / 同一段 430–440 MHz 里，业余台（次要业务、需执照、可大功率）与微功率设备（免执照、毫瓦级）并存，法律身份不能混用。 等 5 项
- 注记：「标签（用途 / 边界 / 定位 / 并存 / 时效）是呈现派生；5 条正文逐字照录 core，顺序不变。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_lora`（[pg_lora.js](../modern/s9/src/pages/pg_lora.js)）；对应重设计文档 [`s9-lora-page-redesign.md`](../modern/s9-lora-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「6 条概念 + 2 张横向表 + 5 条要点」改成一座数据网身份梯（DATA NET IDENTITY LADDER）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（编译期数组；页面不做加载 / 错误态）

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/lora` 条目为 `custom: true`，页面文件 [`press/pages/lora.js`](press/pages/lora.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
