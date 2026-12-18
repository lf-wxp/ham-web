# PIXEL PRESS · 气象卫星接收页面设计（`/weather-sat`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/weather-sat` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/weather-sat.js`](press/pages/weather-sat.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/weather-sat` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/weather-sat` |
| 注册表标题 | 气象卫星接收 |
| 页头标题 | 气象卫星接收 |
| 分组 / 签名 | 知识与速查 / `lab` |
| 现代风页面板 | `pg_weather_sat`（key `modes`） |
| 数据来源 | ham_web_core::weather_sat::{WEATHER_SATS, WEATHER_CONCEPTS, WEATHER_TIPS, APT_GUIDE} · topic_quiz::TOPIC_TOPS · related::RELATED |
| 可得状态 | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（weather_sat_populated 断言 ≥4 卫星 / 5 步 / 概念与要点非空）；本页无加载 / 错误 / 空态 |
| 页面实现 | [`press/pages/weather-sat.js`](press/pages/weather-sat.js) · [`../modern/s9/src/pages/pg_weather_sat.js`](../modern/s9/src/pages/pg_weather_sat.js) 的像素风重排 |

> 口径：不写 URL / 不落盘 / 不发请求；卫星、概念、要点与步骤逐字照录 core。频段分组、频点尺、相位标签、术语标签与图示、接收条件的域与关键词、过境窗图形都是呈现派生，原文整句仍在每行 / 每卡 / 每步里。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 6 颗卫星（名称 / 信号 / 频点 / 说明） / 4 个核心概念（term + 说明） / 4 条接收要点 / 5 步上手（标题 / 描述 / 可选链接） / 自测 3 题（外壳） / 相关主题 4 条（外壳） | ham_web_core::weather_sat::{WEATHER_SATS, WEATHER_CONCEPTS, WEATHER_TIPS, APT_GUIDE} · topic_quiz::TOPIC_TOPS · related::RELATED | 编译期静态数据 · 本地可得；页尾自测读本地题库 |
| 空态策略 | 常量恒非空（weather_sat_populated 断言 ≥4 卫星 / 5 步 / 概念与要点非空）；本页无加载 / 错误 / 空态 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | MODES / WEATHER SAT |
| 主张（h1） | 气象卫星接收 |
| 副题 | NOAA APT · METEOR LRPT · RTL-SDR 收图 |
| 导语 / 边界说明 | 只做气象卫星的卫星 / 频点 / 上手速查：6 颗卫星、5 步接收流程、4 个术语与 4 条接收要点。设备与软件归 SDR，过境预报与多普勒归 卫星过境，录音解码归 APT 云图解码；本页不复制它们的表，也不预测真实过境。 弧线与窗口只是示意：不预测真实过境时间、仰角或轨迹；「10–15 分钟」取自接收要点第 3 条与步骤 ⑤ 描述。 6 颗卫星 · 5 步上手 · 4 个概念 · 4 条要点 |
| 标签行 | STATIC · 编译期 / SIG · READ |
| 页头右栏仪器 | 正文：「过境窗 / PASS WINDOW示意 · 非预报」；像素化 SVG 图形：「示意图形」（取现代风页面图的几何与配准，颜色映射到 Pixel Press token）；注记：「弧线与窗口只是示意：不预测真实过境时间、仰角或轨迹；「10–15 分钟」取自接收要点第 3 条与步骤 ⑤ 描述。」 |

本页由 4 个结构块组成，主要面板：过境序列 / PASS SEQUENCE、卫星架 / SAT RACK、术语 / TERMS、接收条件 / RX CONDITIONS。

**自由区块（无面板外壳）**
- 小标题：有 APT 录音？试试在浏览器本地解码
- 正文：「上传 WAV，本地解调 2400 Hz 副载波并重建可见光 / 红外云图 LOCAL WAV → IMAGE 打开 APT 解码器→」

**过境序列 / PASS SEQUENCE** · 5 步 · 1 个 10–15 分钟窗口
- 条目行（5 条）：准备设备 / 制作天线 / 安装软件 / 等待过境 等 5 项
- 注记：「节点序号取自 core 标题的 ①–⑤，标题正文只保留名称；描述与链接逐条照录（只有 ③ / ④ / ⑤ 带原字段的 /sdr、/satellites、/apt-decoder）。相位标签（准备 / 守听 / 录制）是呈现分组，不新增步骤，也不给无链接的步骤补按钮。」

**卫星架 / SAT RACK** · 6 颗 · 2 个频段
- 正文：「137 MHz」
- 小标题：APT / LRPT · 简易天线
- 正文：「RTL-SDR + V 型偶极 / QFH 天线即可入门 4 颗」
- 条目行（4 条）：NOAA-19 / NOAA-15 / NOAA-18 / METEOR-M2-3 / M2-4
- 正文：「1.7 GHz」
- 小标题：HRPT / HRIT · 定向天线
- 正文：「HRPT 需定向高增益天线与下变频；GOES 需抛物面天线 2 颗」
- 条目行（2 条）：NOAA / METEOR HRPT / GOES 系列
- 注记：「名称 / 信号 / 频点 / 说明逐字照录 core；分组只按 137 MHz 与 1.7 GHz 两个频段排列。频点尺按数值线性换算（137.000–138.000 / 1690–1710 MHz），区间条目画成条；位置不代表带宽、占用、信号强度或可用性。「历史参考」取自 N…」

**并排面板（第 4 组）**

**术语 / TERMS** · 4 概念 · 术语与说明逐字照录
- 卡片（4 张）：APT 模拟 / ANALOG Automatic Picture Transmission，模拟图像，普通 SDR 即可接收。 / LRPT 数字 / DIGITAL Low Rate Picture Transmission，数字高分辨率图像。 / WEFAX 短波 / HF 短波气象传真，用 SSB 接收各地气象台的气象图。 / QFH 天线 天线 / ANTENNA 四臂螺旋天线，气象卫星接收的优选全向天线。
- 注记：「术语标签（模拟 / 数字 / 短波 / 天线）取自各自说明；图示只表达概念形态，不表示真实带宽、速率或天线尺寸。」

**接收条件 / RX CONDITIONS** · 4 条 · 设备 / 软件 / 时机 / 场地
- 条目行（4 条）：用 RTL-SDR（数十元）+ V 型偶极或 QFH 天线即可入门。 / 解码软件：SatDump、WXtoIMG（APT）；配合 Gpredict 预报过境。 / 卫星每次过境仅约 10–15 分钟，需提前查过境时间并守听。 / 接收时选开阔地、避开高楼遮挡，天线朝向卫星来向。
- 注记：「四条条文逐字照录；域标签与关键词取自条文原文，仅用于扫读。接收条件不是待办，不保存勾选状态。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_weather_sat`（[pg_weather_sat.js](../modern/s9/src/pages/pg_weather_sat.js)）；对应重设计文档 [`s9-weather-sat-page-redesign.md`](../modern/s9-weather-sat-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「一条解码横幅 + 一张 5 步长清单 + 一张 6 行通用表 + 两块并排文字卡」改成一座过境台（PASS DECK）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：常量恒非空（weather_sat_populated 断言 ≥4 卫星 / 5 步 / 概念与要点非空）；本页无加载 / 错误 / 空态

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/weather-sat` 条目为 `custom: true`，页面文件 [`press/pages/weather-sat.js`](press/pages/weather-sat.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
