# S9 · 业余无线电报名照片处理页重设计方案

> **性质**：**设计提案 + S9 板 + 产品落地**。描述 `/photo-processor` 在 S9 CONSOLE 视觉语言下的重新设计，并把它落成页面级板 `pg_photo_processor`（`docs/design/modern/s9/src/pages/pg_photo_processor.js`、`docs/design/modern/s9/src/core.js` 的数据契约、`docs/design/modern/s9/src/constants.js` 的提升登记）。
> **产品落地**：现代风产品页已按本方案重做，落点在 `crates/app/src/pages/photo/modern/`；像素风保留 `photo_processor.rs` 的旧版式，两套共用 `PhotoState` 与 `crate::photo` 的本地处理。
> **功能基线**：`crates/app/src/pages/photo/{photo_processor_page,photo_processor,photo_uploader,photo_result_view}.rs`、`crates/app/src/photo.rs`、`data/i18n/{zh,en,es}/tools.json` 的现行全部能力——两个图片上传位 / 非图片拦截 / 本地 Canvas 2D 缩放与 JPEG 编码 / 两套尺寸口径 / 四项结果读数 / 预览 / 下载 / 再处理 / 使用须知。
> **视觉基线**：[`s9-console-design-spec.md`](s9-console-design-spec.md) §3–§7；产品侧现代风以 [`../ui/modern.md`](../../ui/modern.md) 为准。本文的 S9 取值不进入产品代码。
> **不适用范围**：本方案不新增裁剪、美颜、背景替换、参数滑杆、服务端上传、历史记录、账号同步或第二个题库；也不改 `crate::photo` 的压缩算法。

---

## 0. 结论速览

把「一张全宽卡片里堆两段说明 + 两个上传位 + 结果」改成一座**输入闸门（INPUT GATE）**：

1. **页头只回答三件事**：标题、副标题、`LOCAL · 仅在本机处理`。原来的两段长说明从卡片顶部移到右栏，不再挡住上传位。
2. **规格从灰色提示变成常驻对照**：右栏固定一张「规格闸门」，两条尺寸口径并排；选证件照还是人像照时，用户不用回头猜哪条规则生效。
3. **左栏只做一条流水线**：选择原图 → 处理中 → 结果。处理中不卸载上传位（禁用即可），成功时预览、四项读数与下载动作留在同一块面板里。
4. **下载是唯一主行动**：「处理其他照片」退为次级按钮；错误态给原因与重试，不把失败写成空态。
5. **状态可枚举**：空 / 处理中 / 成功 / 格式错误 / 解码失败五态各有明确出口；格式错误只走 Toast，不进入处理面板。
6. **三语文案同源**：版式的眉标、本地标记与章节名走新增 `tools.application-photo-*` 词条，三语齐全；旧文案不改写、不删词条。
7. **两套皮肤能力守恒**：现代风重排版式，像素风保留原 DOM；两者共用同一份 `PhotoState` 与同一组文件选择 id。

一句话：**从「一张说明卡」变成「输入闸门 → 规格尺 → 输出读数」的一段本地处理线。**

---

## 1. 设计目标与现状诊断

### 1.1 现有功能盘点（唯一基线）

| 模块 | 现行实现 | 数据 / 状态 |
| --- | --- | --- |
| 页面身份 | `set_title("shell.photo-tool-amateur-radio")`；`PageHeader` 标题 / 副标题 | `tools.amateur-radio-application-photo`、`tools.a-photo-tool-to` |
| 上传位 | `PhotoUploader` 包 `ui::FileDropZone`，两块并排；`accept="image/*"` | 固定 id `#id-file` / `#profile-file`（e2e 契约） |
| 入口校验 | `photo::is_image(&file)`；非图片 `push_error(t("common.choose-a-valid-image"))` | 不走处理流程 |
| 处理 | `spawn_local` + `photo::process_photo(kind, file)` | `processing` / `result` / `error` 三个内存信号 |
| 证件照口径 | 下限 1024×768，上限 4096×3072 | `PhotoKind::Id::params()` |
| 人像照口径 | 下限 300×400，上限 3375×4500 | `PhotoKind::Profile::params()` |
| 编码 | PNG/JPEG → JPEG，质量 0.8，白底，等比 contain / cover | `compress` / `target_size` |
| 结果读数 | 文件大小、格式、宽、高 | `PhotoResult { data_url, width, height, size, mime }` |
| 输出 | 预览 `<img alt="处理后的照片">`、下载 `{原名}_processed.{ext}`、再处理 | `photo::download` |
| 说明 | 本工具适用范围 + CRAC 外链 + 本地处理一句 + 金色警示句 + 使用须知长段 | `tools.this-tool-prepares-photos` 等既有词条 |
| 页尾 | 无自测、无相关主题、无溯源 | 路由未登记 |

### 1.2 旧页面的结构问题

| # | 问题 | 依据 | 影响 |
| --- | --- | --- | --- |
| P1 | **说明先于操作** | 卡片内容前两段说明与 CRAC 外链占两张段落 | 首屏要先读免责声明才看到上传位 |
| P2 | **规格是灰色小字** | 推荐尺寸只藏在 `FileDropZone` 的 `hint` 里 | 两档尺寸无法并排比较，处理后的尺寸是否合规要自己记 |
| P3 | **处理中只换一块内容** | 上传位整体卸载，只有转圈图标与一句文案 | 用户不知道刚才选的是哪一档，也没有可核对的处理链 |
| P4 | **错误与结果同形** | 错误块、成功块、读数块都是相近的边框 + 浅底 | 失败原因与成功回执在视觉上同级 |
| P5 | **长免责声明压在页底** | `the-photo-standards-in` 放在结果之后的分隔线下 | 结果出来后仍然跟着一大段文字，下载动作不突出 |
| P6 | **两套皮肤没有各自的版式** | 页面只有一份共享 DOM，靠 `legacy-utilities.css` 换装 | 现代风拿不到页头 / 面板 / 读数的统一语言 |

### 1.3 能力边界（不能越界）

- 不新增图片编辑能力：裁剪、旋转、美颜、背景色、DPI、输出质量都不可调；现有算法只按 `PhotoKind` 的固定参数跑。
- 不把 CRAC 外链换成站内链接，不代理请求；使用须知的字母逐字保留。
- 不把结果写进本地存储或 URL；刷新后回到空态，这一点与旧页一致。
- 不把页尾的自测 / 相关主题 / 溯源画出来：路由没有登记，画了就是假状态。

---

## 2. 设计方向：输入闸门

### 2.1 一句话

**让「哪一档、什么尺寸、在本地怎么处理、得到什么」在同一屏里按顺序读完，操作的唯一终点是下载。**

### 2.2 版式

| 档位 | 版式 | 行为 |
| --- | --- | --- |
| ≥900px | S9 7/5 双栏 | 左栏：输入面板 + 会话面板；右栏：规格闸门 + 两条口径提示 |
| 640–899px | 单列，输入 → 规格 → 结果 | 规格尺仍在上传位之后、结果之前，不折叠 |
| <640px | 单列，上传位上下堆叠 | 尺寸读数两列；结果读数两列；下载按钮整行，次级按钮跟在下一行 |

两条硬约束：

1. 页面级只有一份主行动（下载）；「处理其他照片」不能同重。
2. 不使用左缘大色带、渐变英雄区或悬浮卡片；信息层级靠面板标题、读数与等宽标签。

---

## 3. 模块逐项落位

### 3.1 页头

- 眉标 `TOOL / PHOTO`（S9）/ `tools.application-photo-processing`（产品现代风）。
- 标题 `tools.amateur-radio-application-photo`，副标题 `tools.a-photo-tool-to`，逐字照录。
- 右侧徽标 `tools.application-photo-local`（S9 为 `LOCAL` + `CANVAS 2D` + `PRACTICE` 三枚标签）。
- 不把尺寸与外链塞进页头；页头只做身份与本地边界。

### 3.2 01 / 选择原图

- 两块 `F.dropZone`（产品为 `ui::FileDropZone`）：证件照 / 人像照，点击与拖放都只取第一个文件。
- 每块上方是编号 + 档名，下方是推荐尺寸；固定 id 在产品里保持 `#id-file` / `#profile-file`。
- 非图片文件在入口被拦下：S9 标为状态样张，产品走全局 Toast `common.choose-a-valid-image`，不进入处理态。
- 处理中上传位**禁用但不卸载**；用户仍看得见自己选的是哪一档。

### 3.3 规格闸门

- 四条读数：证件照下限 / 上限、人像照下限 / 上限；数值照录 `PhotoKind::params()`。
- 下方固定一句编码口径：PNG/JPEG → JPEG、白底、等比缩放；不展示质量系数（用户不可调）。
- 产品现代风把两条推荐尺寸做成 `.md-panel-inset` 小卡，文案仍用既有 `tools.recommended-*` 词条。

### 3.4 02 / 输出结果

- 成功提示：`tools.done-right-click-or`，语气为成功（S9 绿 / 产品 `ModernCallout` success）。
- 预览：图片本体，宽高取 `PhotoResult`；容器约束最大高度，窄屏不横向滚动。
- 四项读数：`tools.file-size` / `tools.format` / `tools.width` / `tools.height`，文字结构与旧页一致，e2e 正则继续命中。
- 动作：下载是唯一实心按钮；再处理是描边次级按钮。
- 下载文件名仍由 `photo::download` 生成，不在视图里另拼。

### 3.5 会话状态

| 状态 | 输入面板 | 会话面板 | 出口 |
| --- | --- | --- | --- |
| 空 | 两块可点可拖 | 不渲染 | 选择文件 |
| 处理中 | 禁用 | `tools.processing-the-photo-please`，`role="status"` | 等待，不伪造阶段进度 |
| 成功 | 保持可见 | 预览 + 四项读数 + 下载 | 下载 / 再处理 |
| 格式错误 | 保持可见 | 全局 Toast | 重新选择 |
| 解码失败 | 保持可见 | `tools.processing-failed` + 设备原因，`role="alert"` | 再处理 |

### 3.6 口径与边界

- 业务范围说明：`tools.this-tool-prepares-photos` + CRAC 外链 + `tools.requirements-processing-happens-locally`，用提示语气（蓝）。
- 使用须知：`tools.the-photo-standards-in` 整段照录，用警示语气（金）；不缩写、不重写法律责任措辞。
- 页尾 0 块：未登记自测 / 相关 / 溯源，照实留空，不造占位卡。

---

## 4. 数据契约与派生边界

| 契约项 | 内容 | 来源 / 判定 |
| --- | --- | --- |
| 输入 | 证件照 / 人像照图片文件 | 用户在本机选择或拖入；`photo::is_image` 拦截非图片 |
| 参数 | 1024×768…4096×3072 / 300×400…3375×4500 | `PhotoKind::params()` 编译期常量 |
| 处理 | PNG/JPEG 解码 → Canvas 2D → JPEG Blob | `compress` / `target_size`，纯本地 |
| 输出 | `data_url` + `width` / `height` / `size` / `mime` | `PhotoResult`，由真实 Blob 派生 |
| 显示 | 文件大小 KB、格式字符串、宽高 px | `photo::format_size` 与 `PhotoResult` 字段 |
| 状态 | 空 / 处理中 / 成功 / 格式错误 / 解码失败 | `PhotoState` 的四个信号组合；格式错误只走 Toast |
| 存储 | 无 | 不写 URL、不写 localStorage、不发请求 |

派生边界：

- S9 板里的 `file:photo.png`、`1024×768`、`88.42 KB` 是**结果面板读法示意**，不是产品预置数据；产品读数随文件变化。
- MIME 不写死为 JPEG：若浏览器保留原图且未缩放，`mime` 可能是其它图片类型；四项读数按实际 Blob 显示。
- 两块上传位的推荐尺寸写在 `hint` 与规格面板里，是同一组常量的两种呈现，不另立数值来源。

---

## 5. 视觉取值与 Kit 映射

| S9 | 现代风产品 | 用途 |
| --- | --- | --- |
| `F.frame('工具')` + `.s9-page` | `.md-root` + `.md-page` | 页面外壳 |
| `F.label` / `h2.s9-h` | `ModernPageHead` | 页头三件套 |
| `F.tag` | `ui::Badge` | 本地边界标签 |
| `.s9-drop` | `ui::FileDropZone` → `.md-drop` | 两个上传位 |
| `F.readout` | `.md-panel-inset` + 既有文案 | 规格与结果读数 |
| `F.panelHead` + `.s9-panel` | `ModernPanel` | 输入 / 规格 / 结果面板 |
| `F.alert` | `ModernCallout` | 成功 / 信息 / 警示 / 失败 |
| `F.btn` | `ui::Button` | 下载（实心）与再处理（描边） |
| 7/5 双栏 | `.md-cols-7-5` | 主辅分栏，<900 单列 |

颜色只走两套各自的 token；S9 的红 / 绿 / 金不进入 `style/modern/`，现代风的 `--md-*` 不进入设计板。

---

## 6. 与旧页面的差异

| 维度 | 旧页面 | 新方案 |
| --- | --- | --- |
| 首屏 | 说明与免责声明在上传位之前 | 页头 + 输入闸门，口径移到右栏 |
| 规格 | 两行灰色 hint | 四条常驻读数，两档并排 |
| 处理中 | 上传位卸载 | 上传位禁用但保留，状态由会话面板承担 |
| 结果 | 四项文本 + 居中主按钮 + 居中次按钮 | 预览 + 四项读数 + 一主一次，同块面板 |
| 错误 | 与成功块同形 | 失败语气 + 原因 + 重试，成功语气独立 |
| 文案 | 免责声明压在结果下方 | 业务范围与免责声明并列在右栏，默认可见 |
| 皮肤 | 一份共享 DOM | 现代风独立版式，像素风保留旧 DOM，状态共用 |

---

## 7. 产品落地与验收契约

### 7.1 代码落点

- 状态：`pages/photo/modern/model.rs`（`PhotoState`），像素视图与现代视图都读它。
- 现代外壳：`pages/photo/modern/page.rs`；页面根用 `kit::is_modern_at_mount()` 分叉，现代分支不再走 `PageHeader` / `PageContainer`。
- 子组件：`input_panel.rs`、`spec_panel.rs`、`processing_panel.rs`、`error_panel.rs`、`result_panel.rs`，一文件一组件。
- 文案：新增 `tools.application-photo-{input,local,output,spec,steps}` 五个词条，zh / en / es 三份齐全，已跑 `cargo make i18n-pack`。

### 7.2 e2e 契约（保持不变）

- 标题仍是 `getByRole('heading', { level: 1, name: '业余无线电报名照片处理' })`。
- 文件上传仍用 `#id-file`，非图片仍断言 Toast `请选择有效的图片文件`。
- 成功仍断言 `处理完成！请右键或长按保存下方处理后的图片。`、`img[alt="处理后的照片"]`、`文件大小: N.NN KB`、`宽度: Npx`。
- 下载按钮可访问名仍是 `下载处理后的照片`，再处理仍是 `处理其他照片`。

### 7.3 验收清单

- [ ] S9 板可在 `docs/design/modern/s9-console-design.html#/pg_photo_processor` 打开，显示为页面级板而非骨架板。
- [ ] 360 / 640 / 900 / 1440 四档页面零横向溢出；结果预览只缩放图片，不撑破容器。
- [ ] 五态文案与状态对应：空 / 处理中 / 成功 / 格式错误 / 解码失败。
- [ ] 更新词条后 `i18n-pack` 已重新生成；切 en / es 不回退中文。
- [ ] 像素风仍保持旧版式与全部 e2e 选择器；现代风与像素风共用同一份处理结果。
- [ ] `cargo make check` 通过；如被工作区里与本页无关的既有改动阻断，记录来源后再判断。
