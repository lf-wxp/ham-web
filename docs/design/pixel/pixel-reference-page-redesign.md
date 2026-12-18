# PIXEL PRESS · 考试速查 / QUICK REFERENCE 页面设计（`/reference`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/reference` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/reference.js`](press/pages/reference.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/reference` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/reference` |
| 注册表标题 | 考试速查 |
| 页头标题 | 考试速查 / QUICK REFERENCE |
| 分组 / 签名 | 知识与速查 / `read` |
| 现代风页面板 | `reference` |
| 数据来源 | crates/core 静态表 · data/glossary/*.json · 法规原文常量 |
| 可得状态 | 静态数据 · 本地可得 |
| 空态策略 | 本页没有预置业务读数 |
| 页面实现 | [`press/pages/reference.js`](press/pages/reference.js) · [`../modern/s9/src/pages/reference.js`](../modern/s9/src/pages/reference.js) 的像素风重排 |

> 口径：速查表来自静态集合；不得把路径长度或字符哈希当条目数。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 速查条目 / 术语 / 公式 / 前缀表 / 法规条文锚点 | crates/core 静态表 · data/glossary/*.json · 法规原文常量 | 静态数据 · 本地可得 |
| 空态策略 | 本页没有预置业务读数 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | 知识与速查 / READ |
| 主张（h1） | 考试速查 / QUICK REFERENCE |
| 副题 | 操作证权限 · 分区号 · RST · 发射类别 · 50Ω 电平 · 单位前缀 · 通联短语 · 依据与核对，八块都取自 core::reference 的编译期常量。 |
| 导语 / 边界说明 | — |
| 标签行 | SIG · READ |

本页由 6 个结构块组成，主要面板：操作证权限 / LICENSE CLASSES、呼叫分区 / CALL AREAS、RST 信号报告 / RST、电平 / LEVELS、发射类别 / EMISSION、通联英语短句 / PHRASES、单位前缀 / PREFIXES、依据与核对 / SOURCE。

**自由区块（无面板外壳）**
- 条目行（9 条）：全部 / 操作证 / 分区 / RST 等 9 项

**操作证权限 / LICENSE CLASSES** · A / B / C · 3 条
- 表格（4 列 × 3 行）：表头 类别 / 可用频段 / 功率上限 / 说明；样例行 A / 30–3000 MHz（30 MHz 以上） / ≤ 25 W / 入门类别，覆盖 VHF/UHF 及微波频段，适合手台、车台和中继通联 / B / 30 MHz 以下 或 30 MHz 以上 / 30 MHz 以下 ≤ 15 W；以上 ≤ 25 W / 可进行短波（HF）通联，但功率受限
- 条目行（2 条）：来自 core::reference::LICENSE_CLASSES：功率上限按 30 MHz 上下两侧分别给值，B / C 两类的差别只在短波段。 / 静态数据

**并排面板（第 3 组）**

**呼叫分区 / CALL AREAS** · 呼号第三位数字 · 10 区
- 范围 / 筛选：全部 / 1 / 2 / 3 / 4（当前） / 5 等 11 项
- 条目行（10 条）：北京 / 黑龙江 · 吉林 · 辽宁 / 天津 · 河北 · 内蒙古 · 山西 / 上海 · 山东 · 江苏 等 10 项
- 注记：「产品页在这里画中国地图（cn-provinces.bin 的省界 + 按分区着色），点省份即选中该区；板上用 10 个分区块代替几何，色相与地图一致。再点一次已选中的分区＝取消，回到「全部同色」。」

**RST 信号报告 / RST** · R 1–5 · S 1–9 · T 1–9
- 条目行（3 条）：R · 可懂度1–5 / S · 强度1–9 / T · 音调1–9
- 表格（3 列 × 9 行）：表头 段 / 级 / 含义；样例行 R / 1–2 / 无法理解 / 偶尔听懂个别词 / R / 3–4 / 相当困难 / 基本无困难
- 注记：「话音常用 RS；CW 用 RST。分级来自 core::reference::RST_SCALES（R 5 级 / S 9 级 / T 9 级，页面逐级全列）。」

**并排面板（第 4 组）**

**电平 / LEVELS** · 50 Ω · dBm / dBμV / 电动势
- 条目行（2 条）：换算 / CONVERSION / 8 条 · 全表
- 表格（3 列 × 8 行）：表头 换算 / 公式 / 说明；样例行 功率 ↔ 端口电压 / P(dBm) = V(dBμV，端口) − 107 / 0 dBm = 107 dBμV（精确 106.99） / 电动势 ↔ 端口电压 / V(EMF) = V(端口) + 6 / 匹配时端口电压只有电动势一半

**发射类别 / EMISSION** · ITU 标识 · 18 项
- 表格（3 列 × 6 行）：表头 标识 / 名称 / 说明；样例行 A1A / 等幅电报 / 靠人耳抄收的莫尔斯电报（CW） / J3E / 单边带话 / 抑制载波的单边带话音（SSB）

**并排面板（第 5 组）**

**通联英语短句 / PHRASES** · 场景 / 短句 / 中文 · 7 条
- 表格（3 列 × 5 行）：表头 场景 / 短句 / 中文；样例行 普遍呼叫 / CQ CQ CQ, this is BG4XXX calling CQ and standing by. / 普遍呼叫并守听 / 询问占用 / Is the frequency in use? / 这个频率正在被使用吗？

**单位前缀 / PREFIXES** · SI · 10⁻¹² – 10⁹
- 表格（3 列 × 7 行）：表头 前缀 / 倍数 / 示例；样例行 p · 皮 / 10⁻¹² / 1 nF = 1000 pF / n · 纳 / 10⁻⁹ / 1 μF = 1000 nF

**依据与核对 / SOURCE** · 静态常量 · 无需后端
- 表格（3 列 × 5 行）：表头 领域 / 来源 / 说明；样例行 法规 / 操作证 / 《业余无线电台管理办法》（工信部令第 67 号，2024-03-01 施行） / 以主管部门最新公告为准 / 频率划分 / 脚注 / 《中华人民共和国无线电频率划分规定》（2023-07-01 施行） / 含 ITU《无线电规则》编号脚注
- 条目行（2 条）：全部条目来自 ham_web_core::reference 的编译期常量 / 静态数据无需后端

## 3. 与 S9 参考页的关系

- 参考页面板：`reference`（[reference.js](../modern/s9/src/pages/reference.js)）。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`08` 的依据保持。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：本页没有预置业务读数

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/reference` 条目为 `custom: true`，页面文件 [`press/pages/reference.js`](press/pages/reference.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
