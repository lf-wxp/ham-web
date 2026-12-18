# PIXEL PRESS · 业余无线电报名照片处理页面设计（`/photo-processor`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/photo-processor` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/photo-processor.js`](press/pages/photo-processor.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/photo-processor` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/photo-processor` |
| 注册表标题 | 照片处理 |
| 页头标题 | 业余无线电报名照片处理 |
| 分组 / 签名 | 工具与实时 / `tools` |
| 现代风页面板 | `pg_photo_processor`（key `toolTrain`） |
| 数据来源 | 用户上传图片 · crates/app/src/photo.rs::PhotoKind::{Id,Profile}::params · process_photo · Canvas 2D · data/i18n/{zh,en,es}/tools.json |
| 可得状态 | 本地交互 · 图片只在设备内解码与编码；无后端请求、无存储写入 |
| 空态策略 | 未选择文件时只显示两块拖放区与常驻规格尺；结果面板不出现。非图片文件被拦截后回到空态；处理中禁用拖放区；失败显示原因并给重试；成功后显示预览与四项读数 |
| 页面实现 | [`press/pages/photo-processor.js`](press/pages/photo-processor.js) · [`../modern/s9/src/pages/pg_photo_processor.js`](../modern/s9/src/pages/pg_photo_processor.js) 的像素风重排 |

> 口径：结果由用户动作生成，不预置图片数据；输出 MIME 可能是 JPEG 或浏览器接受的其它图片类型，四项读数按实际 Blob 派生。板内 file:photo.png / 1024×768 / 88.42 KB 只演示结果面板读法。页尾 0 块：本路由未登记自测与相关主题，页面不挂溯源。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 证件照 / 人像照两个图片输入 / PhotoKind::params 的两组尺寸上下限（1024×768…4096×3072 / 300×400…3375×4500） / JPEG 白底等比缩放结果 / 文件大小 / 格式 / 宽 / 高四项读数 / 下载与再处理两个动作 | 用户上传图片 · crates/app/src/photo.rs::PhotoKind::{Id,Profile}::params · process_photo · Canvas 2D · data/i18n/{zh,en,es}/tools.json | 本地交互 · 图片只在设备内解码与编码；无后端请求、无存储写入 |
| 空态策略 | 未选择文件时只显示两块拖放区与常驻规格尺；结果面板不出现。非图片文件被拦截后回到空态；处理中禁用拖放区；失败显示原因并给重试；成功后显示预览与四项读数 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | 工具与实时 / TOOLS |
| 主张（h1） | 业余无线电报名照片处理 |
| 副题 | 把原图压到报名系统接受的尺寸；处理只在设备本地完成，不保存到服务器。 |
| 导语 / 边界说明 | — |
| 标签行 | LOCAL / CANVAS 2D / PRACTICE |

本页由 5 个结构块组成，主要面板：01 / 选择原图、规格闸门 / SPEC、02 / 输出结果、03 / 会话状态、口径与边界。

**自由区块（无面板外壳）**
- 条目行（3 条）：INPUTS02 / PIPELINEREAD → RESIZE → ENCODE / UPLOADNONE

**并排面板（第 2 组）**

**01 / 选择原图** · 两块拖放区 · 点击或拖入
- 标签：01 · ID PHOTO / 证件照
- 正文：「选取证件照」
- 注记：「推荐 1024×768 … 4096×3072」
- 标签：02 · PORTRAIT / 人像照
- 正文：「选取人像照」
- 注记：「推荐 300×400 … 3375×4500」
- 注记：「非图片文件在入口被拦下，给出 Toast 后回到空态；选中的文件只进入一次处理流程。」

**规格闸门 / SPEC** · 两条尺寸口径 · 常驻对照
- 条目行（5 条）：证件照下限1024 × 768px / 证件照上限4096 × 3072px / 人像照下限300 × 400px / 人像照上限3375 × 4500px 等 5 项

**02 / 输出结果** · 示例读数 · 由用户上传后生成
- 正文：「处理完成！请右键或长按保存下方处理后的图片。」
- 读数（4 项）：文件大小 88.42KB / 格式 image/jpeg / 宽度 1024px / 高度 768px
- 操作：下载处理后的照片 / 处理其他照片

**03 / 会话状态** · 五态 · 空 / 处理 / 成功 / 格式错 / 解码失败
- 条目行（5 条）：A A 空态 两块拖放区可点可拖；右侧规格尺常驻，结果面板不出现。 / B B 处理中 拖放区禁用但不卸载；显示「正在处理照片，请稍候…」，不画假的阶段进度。 / C C 成功 预览 + 文件大小 / 格式 / 宽 / 高四项读数；下载是唯一主行动。 / D D 格式错误 非图片文件走全局 Toast「请选择有效的图片文件」，不进入处理态。 等 5 项

**口径与边界** · 本地处理 · 不预置图片 · 不写存储
- 条目行（2 条）：本工具旨在处理照片，使之符合业余无线电台操作技术能力验证及信息管理系统（CRAC）的要求。 / 本工具提供的照片处理标准基于开发时的无线电考试报名要求制作；政策可能调整，使用者应自行核实最新官方标准。
- 注记：「不提供裁剪 / 美颜 / 背景替换 / 参数滑杆 / 云端上传 / 历史记录；页尾无自测、无相关主题、无溯源。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_photo_processor`（[pg_photo_processor.js](../modern/s9/src/pages/pg_photo_processor.js)）；对应重设计文档 [`s9-photo-processor-page-redesign.md`](../modern/s9-photo-processor-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`05` 的依据保持。

> 现代风参考要点：把「一张全宽卡片里堆两段说明 + 两个上传位 + 结果」改成一座输入闸门（INPUT GATE）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：未选择文件时只显示两块拖放区与常驻规格尺；结果面板不出现。非图片文件被拦截后回到空态；处理中禁用拖放区；失败显示原因并给重试；成功后显示预览与四项读数

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/photo-processor` 条目为 `custom: true`，页面文件 [`press/pages/photo-processor.js`](press/pages/photo-processor.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
