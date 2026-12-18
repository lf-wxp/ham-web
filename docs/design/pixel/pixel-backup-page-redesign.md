# PIXEL PRESS · 数据备份页面设计（`/backup`）

> **性质**：**PIXEL PRESS 逐页设计 + 设计板落地**。本文描述 `/backup` 在 Pixel Press 视觉语言下的页面结构、区块读数、数据契约与验收；
> 页面实现落在 [`press/pages/backup.js`](press/pages/backup.js)，清单 [`press/manifest.js`](press/manifest.js) 中 `/backup` 标记为 `custom: true`。
> **共用约定**：视觉基线、与 S9 参考页的取舍、通用交互 / 降级 / 响应式 / 无障碍与通用验收项，统一见 [`pixel-press.md`](pixel-press.md) §4.8；本文只记本页特有的内容。

---

## 1. 页面身份与数据契约

| 项 | 值 |
| --- | --- |
| 路由 | `/backup` |
| 注册表标题 | 数据备份 |
| 页头标题 | 数据备份 |
| 分组 / 签名 | 站点直链 / `board` |
| 现代风页面板 | `pg_backup`（key `direct`） |
| 数据来源 | crates/app/src/pages/backup/*（backup_page / backup_tool / account_panel / remote_sync_panel / auto_sync_switch / sync_runner / sync_status_line）· util::storage::usage + QUOTA_UNITS · util::BackupModules · account_sync · remote_sync · sync_io · auto_sync · GET/POST /api/account/* · localStorage 全部 key（含 remote-sync / account-sync-state） |
| 可得状态 | 本地数据 · 无需联网；在线账号与自定义远端为可选，失败时各自降级 |
| 空态策略 | 无本地数据 → 0 / 5.0 M · 0.0%；未登录 → 登录表单；服务器没有账号服务 → 不可用 + 重试；云端无备份 → 「云端还没有备份。」；远端无数据 → 「远端还没有数据」；远端未配置 → 三个动作禁用，字段下给格式原因 |
| 页面实现 | [`press/pages/backup.js`](press/pages/backup.js) · [`../modern/s9/src/pages/pg_backup.js`](../modern/s9/src/pages/pg_backup.js) 的像素风重排 |

> 口径：本页读 localStorage 与 /api/account/*，写 localStorage、本机配置与远端；不写 URL、不读日志内容。两条通道共用同一个自动同步状态机，一次只跑一条；/backup 未登记自测与相关主题，也未挂 ProvenanceNote。设计板的容量 / 云端摘要 / 账号名是结构示意，不写本机、不发请求。产品页未改。

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 主要数据 | 本地容量（used / 5,242,880 字符 / 百分比 / 前 10 组） / 4 个导出模块（通联 / QSL 影像 / 通联录音 / 其他） / 导出 / 导入 / 合并导入 / 在线账号四态（检查中 / 不可用 / 未登录 / 已登录） / 云端摘要 size + updated_at / 自动同步开关（两条通道互斥） / 同步范围「不含 QSL 影像」 / 9 个同步状态 / 自定义远端 5 字段（获取 / 写入 URL · 两组请求头 · 方法） / 覆盖 / 合并 / 上传 / 改口令 / 注销对话框 | crates/app/src/pages/backup/*（backup_page / backup_tool / account_panel / remote_sync_panel / auto_sync_switch / sync_runner / sync_status_line）· util::storage::usage + QUOTA_UNITS · util::BackupModules · account_sync · remote_sync · sync_io · auto_sync · GET/POST /api/account/* · localStorage 全部 key（含 remote-sync / account-sync-state） | 本地数据 · 无需联网；在线账号与自定义远端为可选，失败时各自降级 |
| 空态策略 | 无本地数据 → 0 / 5.0 M · 0.0%；未登录 → 登录表单；服务器没有账号服务 → 不可用 + 重试；云端无备份 → 「云端还没有备份。」；远端无数据 → 「远端还没有数据」；远端未配置 → 三个动作禁用，字段下给格式原因 | 缺数据不补 0 / 不补哈希值 | 必须保持空态 |

## 2. 页面版式与区块结构

| 页头项 | 内容 |
| --- | --- |
| 标签（kicker） | TOOLS / BACKUP PATCHBAY |
| 主张（h1） | 数据备份 |
| 副题 | 导出全部本地数据（进度、错题、收藏、日志等）为 JSON；可在其他设备恢复，或合并导入多台设备的数据。 |
| 导语 / 边界说明 | SCOPE本页只搬数据、不读内容：本地 JSON 出 / 入、两条同步通道、容量读数；主题、语言与 CAT 设置属于本设备，不会上传。 2 个方向 · 4 个导出模块 |
| 标签行 | LOCAL FIRST / 2 通道互斥 / 示意容量 |
| 页头右栏仪器 | 注记：「本机是唯一副本：容量到 80% 前先导出一份；账号与远端都只是副本，不是同步盘。」 |

本页由 3 个结构块组成，主要面板：01 本地容量 / LOCAL CAPACITY、02 备份口 / PATCHBAY、03 自定义远端同步 自备接口。

**01 本地容量 / LOCAL CAPACITY** · localStorage · 配额 5.0 M 字符 · 前 10 组
- 注记：「本地存储占用（约） · USED」
- 正文：「1.7 M / 5.0 M 字符 33.3%」
- 图示 / 图形：「本地存储占用 33.3%，未达 50% 档」
- 注记：「占用 = 每个 key + value 的 UTF-16 字符数；不含 IndexedDB 里的 QSL 原图与通联录音。」
- 注记：「≥ 50% 进度转金色，≥ 80% 转红色并追加「存储空间即将用满，建议先导出备份；日志可在通联日志页导出 ADIF 后清理。」」
- 标签：分组 / GROUPS / 前 10 组 · 降序
- 表格（2 列 × 5 行）：表头 分组 / GROUP / 占用 / SIZE；样例行 通联日志 / 1.10 M / 练习进度 / 偏好 / 212.4 K
- 表格（2 列 × 5 行）：表头 分组 / GROUP / 占用 / SIZE；样例行 累计答题统计 / 12.9 K / 台站档案 / 6.4 K
- 注记：「按 key 的中文说明归组后求和；与容量合计一样取前 10 组，其余仍计入总量。」

**02 备份口 / PATCHBAY** · 2 个出口 · 手动或自动 · 自动同一时间只跑一条
- 卡片（5 张）：文件口 本地 JSON LOCAL FILE · 手动 / 导出把本机数据写成一份 JSON；导入把 JSON 写回本机。文件不上传，留在本机。 / 导出模块（按需勾选，减小备份体积） / 导入 = 覆盖同名数据；合并导入 = 尽量保留两边。两者都选 .json 文件，读完立刻写本机并刷新容量。 等 5 项
- 卡片（8 张）：在线账号 零配置 ACCOUNT · 云端备份 / 已登录为 ba4st / 云端备份 1.4 M · 更新于 2026-12-14 09:12；还没上传过时写「云端还没有备份。」 / 自动同步 / AUTO 用在线账号自动同步 等 8 项
- 注记：「两条通道共用同一个自动同步状态机：绿色状态行只出现在正在跑的那条通道下面，另一条不显示，避免把「账号冲突」读成「远端冲突」。」

**03 自定义远端同步 自备接口**
- 小标题：03 自定义远端同步 自备接口
- 注记：「CUSTOM REMOTE · 手动或自动」
- 正文：「已配置 · 自动关」
- 正文：「配置一个「获取」接口和一个「写入」接口，由你自己的服务保存和管理备份 JSON。接口地址与请求头只保存在本机，不会进入备份文件。」
- 卡片（3 张）：获取 / GET / 获取接口地址（GET） / 获取请求头
- 注记：「写入 / PUT」
- 正文：「写入接口地址 写入方法 PUT 写入请求头 Authorization: Bearer <write-token> 每行一个，格式 名称: 值；只在写入时发送，与获取互不影响。」
- 条目行（3 条）：同步时不含 QSL 影像 / 用自定义远端自动同步 / 手动同步 · 自动关（现由在线账号自动同步占用）
- 卡片（2 张）：自动同步每次写出整份快照，QSL 影像（卡片扫描件）是其中最大的一块 / 已开启自动同步：打开页面时自动获取远端（只有本机没有未同步的改动时才会覆盖本机），数据变化约 5
- 注记：「动作 / ACTIONS」
- 操作：从远端恢复（覆盖） / 从远端合并 / 写入远端
- 注记：「写出的范围永远是完整数据，不跟「导出模块」的勾选走；地址没填齐或格式不对时三个动作都不可用，原因写在字段下面。」
- 注记：「协议 / PROTOCOL」
- 条目行（4 条）：GET / PUT / POST / Content-Type / CORS
- 注记：「示例地址与令牌仅用于版式评审，不是真实接口。」

## 3. 与 S9 参考页的关系

- 参考页面板：`pg_backup`（[pg_backup.js](../modern/s9/src/pages/pg_backup.js)）；对应重设计文档 [`s9-backup-page-redesign.md`](../modern/s9-backup-page-redesign.md)。
- 保留：页面信息层级、数据口径、功能区块与入口去向；面板顺序按 `01`–`03` 的依据保持。

> 现代风参考要点：把「导入按钮在最上、容量条在最下的一列长表单」改成一台备份配线台（BACKUP PATCHBAY）。

## 4. 状态与交互

通用交互、焦点、降级与「设计板内控件可交互、数据为静态样本」的约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页特有的状态如下。

- **空态 / 错误 / 加载**：无本地数据 → 0 / 5.0 M · 0.0%；未登录 → 登录表单；服务器没有账号服务 → 不可用 + 重试；云端无备份 → 「云端还没有备份。」；远端无数据 → 「远端还没有数据」；远端未配置 → 三个动作禁用，字段下给格式原因

## 5. 响应式与无障碍

通用响应式断点与无障碍约定见 [`pixel-press.md`](pixel-press.md) §4.8；本页没有特殊的响应式要求。

## 6. 验收清单

- [ ] `press/manifest.js` 的 `/backup` 条目为 `custom: true`，页面文件 [`press/pages/backup.js`](press/pages/backup.js) 可独立装载。
- [ ] 通用验收项（无 `STRUCTURE` 占位、视觉规范、五档零横向滚动与 AA、文案口径）按 [`pixel-press.md`](pixel-press.md) §4.8 逐条核对。
