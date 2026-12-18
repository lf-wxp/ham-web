# PIXEL PRESS · 学习报告页面设计（`/report`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/report` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/report.js`](press/pages/report.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/report` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/report` |
| 注册表标题 | 学习报告 |
| 页头标题 | 学习报告 |
| 分组 / 签名 | 备考闭环 / `board` |
| 现代风页面板 | `pg_report`（key `examData`） |
| 数据来源 | study-stats · daily-checkin · mistake-book · bookmarks · achievements-unlocked · logbook |
| 可得状态 | 本地存档 · 无需联网 |
| 空态策略 | 无作答时正确率 —；无通联时 QSO / DXCC 为 0；空报告仍可导出 |
| 页面实现 | [`press/pages/report.js`](press/pages/report.js) · [`../modern/s9/src/pages/pg_report.js`](../modern/s9/src/pages/pg_report.js) 的像素风重排 |

> 口径：学习报告只读本地存档；导出卡片由本地 canvas 生成，不上传数据。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 六项学习读数 / 统计口径 / QSO / DXCC / 导出 PNG | study-stats · daily-checkin · mistake-book · bookmarks · achievements-unlocked · logbook | 本地存档 · 无需联网 |
| 空态策略 | 无作答时正确率 —；无通联时 QSO / DXCC 为 0；空报告仍可导出 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | LEARNING / STATION DOSSIER |
| 主张（h1） | 学习报告 |
| 副题 | 本地数据汇总 · 可导出 PNG |
| 导语 / 边界说明 | — |
| 标签行 | 累计至今 / LOCAL DATA / 示意样本 |
| 页头右栏仪器 | 读数（3 项）：学习天数 18天 / 累计作答 1,284题 / 总正确率 82.4%；横向柱条（4 项 · 通联统计 · 条）：QSO 总数 128 / CQ 呼叫 96 / SSB 模式 64 / CW 模式 32；注记：「学习报告由本地记录生成；示意样本，非业务读数。」 |

本页由 3 个结构块组成，主要面板：01 / 学习读数 / STUDY READINGS、02 / 通联统计 / LOGBOOK、03 / 签发 / ISSUE、零值 / EMPTY STATE。

**01 / 学习读数 / STUDY READINGS** · 累计口径 · 不受通联口径影响
- 读数（6 项）：累计作答 1 284题 / 正确率 82% / 连续打卡 18天 / 当前错题 32 / 收藏题目 12 等 6 项
- 注记：「累计口径；正确率 = 答对 ÷ 作答；连续打卡来自每日一题打卡，不是有作答的天数；当前错题 / 收藏 / 成就为当前累计。」

**并排面板（第 2 组）**

**02 / 通联统计 / LOGBOOK**
- 读数（2 项）：通联记录 146 / DXCC 实体 38
- 注记：「学习读数不受口径影响；通联两项与日志页 / 统计页 / DXCC 地图共用同一口径。」

**03 / 签发 / ISSUE** · PNG · 本地生成
- 对照 / 词条（3 条）：卡片内容 / 范围 / 文件
- 条目行（3 条）：导出报告 PNG / 通联两项按当前统计口径导出。 / 报告基于本地数据生成，仅保存在浏览器中，不上传任何信息。

**零值 / EMPTY STATE** · 正确率 — · 无通联 · 空报告可导出
- 条目行（3 条）：还没有作答记录 / 还没有通联记录 / 空报告仍可导出
- 注记：「以上为状态示意，不是业务读数；三种空态分别对应正确率 / 通联 / 导出。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_report`（[pg_report.js](../modern/s9/src/pages/pg_report.js)）；对应重设计文档 [`s9-report-page-redesign.md`](../modern/s9-report-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`04` 的依据保持。

> 现代风参考要点：把「6 张等权学习卡 + 口径下拉 + 2 张等权通联卡 + 一张导出按钮卡」改成一张学习总账（LEARNING DOSSIER）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：无作答时正确率 —；无通联时 QSO / DXCC 为 0；空报告仍可导出

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/report` 条目为 `custom: true`，页面文件 [`press/pages/report.js`](press/pages/report.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
