# 后端接口

> `/api/*` 是前端专用的同源代理（随时可变）；第三方用 `/api/v1/*`。
> 路由与处理函数在 `crates/server`，契约的单一事实来源是 `crates/core/src/api_v1.rs`。

## 后端 API 与数据源

前端通过 `fetch` 调用以下同源接口，由 Axum 服务器代为请求上游数据（规避 CORS），并在服务端做内存缓存：

| 方法 | 路径 | 作用 | 上游数据源 | 服务端缓存 |
| --- | --- | --- | --- | --- |
| GET | `/healthz` | 健康检查（Docker HEALTHCHECK 使用） | — | — |
| GET | `/api/solar` | 太阳通量、A/K 指数、黑子数、各波段传播条件，以及太阳风、Bz、极光指数 / 纬度、地磁状态、噪声档、质子 / 电子通量、氦线与 VHF 开口 | HamQSL | 300s |
| GET | `/api/solar/history` | 太阳通量日粒度历史（NOAA F10.7，每天一个点，按日期升序，约 40 天） | NOAA SWPC | 3600s |
| GET | `/api/alerts` | NOAA 空间天气警报（含 G/S/R 级别） | NOAA SWPC | 300s |
| GET | `/api/kp-forecast` | Kp 三日预报（约十天、每 3 小时一条，标明实测 / 估计 / 预报；服务端校验，G 级由前端按 NOAA 标度算） | NOAA SWPC | 600s |
| GET | `/api/xray` | GOES X 射线通量（6 小时时序、最新通量与耀斑级别 A/B/C/M/X） | NOAA SWPC | 300s |
| GET | `/api/solar-wind` | 当前太阳风速与 Bt / Bz | NOAA SWPC | 60s |
| GET | `/api/noaa-scales` | R / S / G 现况 `current`（上游编号 0）；`days` 只含正编号预报，按编号升序，可为空 | NOAA SWPC | 300s |
| GET | `/api/protons` | GOES 近 6 小时积分质子通量；各能量档按时刻升序，`latest` 为该档最新通量，`updated` 为所有档的最晚时刻 | NOAA SWPC | 300s |
| GET | `/api/drap` · `?lat=&lon=` | D 层吸收产品摘要（含 `valid_at`）与全球最大受影响频率 `max_mhz`；经纬度同时提供时附最近格点 `sample`，该点缺测则省略。不下发完整网格 | NOAA SWPC | 180s |
| GET | `/api/ovation?lat=&lon=` | 极光椭圆摘要（最大强度与半球最大值）；带坐标时附最近格点。完整网格不下发 | NOAA SWPC | 300s |
| GET | `/api/spots` | DX Cluster 实时热点（最多 50 条，含从备注解析出的 `rst`） | DXWatch | 60s |
| GET | `/api/most-wanted` | DXCC 最稀有实体榜（前 30） | Club Log | 6h |
| GET | `/api/passes?lat=&lon=&min_elev=` | 卫星过境预报（TLE + SGP4，未来 24 小时） | Celestrak | TLE 缓存 6h |
| GET | `/api/sat-track?norad=&lat=&lon=&start=&secs=&step=` | 一颗业余卫星在一段时间内的方位 / 仰角 / 距离 / 径向速度（固定步长，供前端逐秒插值多普勒；`secs` ≤ 1800、`step` ≤ 30、`start` 在现在前 1 h 到后 2 d 内） | Celestrak | 复用 TLE 缓存 6h |
| GET | `/api/iss` | 国际空间站实时位置 | wheretheiss.at | 30s |
| GET | `/api/geocode?lat=&lon=` | 反向地理编码（国家/城市，中文） | BigDataCloud | 24h |
| GET | `/api/voacap?tx=&rx=&month=&ssn=&hour=` | 点对点 HF 传播预测（简化 VOACAP 模型，`hour` 为 UTC 时刻，省略则按最佳时段） | 本地计算 | 6h |
| GET | `/api/psk-reporter?callsign=` | 按发送呼号查接收台，或用 `receiver=` 查发送台、`grid=` 查接收网格；三选一，回源均带 `appcontact`。呼号查询须有对端呼号，网格查询须有双方呼号，最多 100 条，最新在前 | PSK Reporter | 300s |
| GET | `/api/wspr-spots?band=` · `callsign=` · `grid=` · `minutes=` | WSPR 接收报告；必填 `band`（米：2200、630、160、80、60、40、30、20、17、15、12、10、6、4、2），`callsign` 与 `grid` 至少给一个。收发双方均按大写网格前缀匹配（4 或 6 位）；时间窗 5–120 分钟，默认 30 分钟，最多 100 条 | WSPR Live | 120s |
| GET | `/api/aprs?lat=&lon=&range_km=` | 本台周边 APRS 未压缩位置快照（约 4 秒）；压缩位置与 Mic-E 只计数，上游异常返回 503 | APRS-IS | 30s |
| GET | `/api/rbn?callsign=` | CW / RTTY 信标台接收报告 | Reverse Beacon Network | 30s |
| GET | `/api/callsign?callsign=` | 呼号查询（姓名 / 网格 / QTH，日志录入自动补全） | Callook / HamQTH | 7d |
| GET | `/api/sota?ref=` | SOTA 山峰详情（名称 / 海拔 / 积分 / 位置） | SOTA API | 30d |
| GET | `/api/pota?ref=` | POTA 公园详情（名称 / 实体 / 网格 / 位置） | POTA API | 30d |
| GET | `/api/pota/spots` | 当前 POTA 激活 spots；剔除 `invalid` 和过期条目。上游 `expire` 为剩余秒数，命中缓存时也扣除已过时间，返回 `expire_secs` | POTA API | 60s |
| GET | `/api/wwff/spots` | 当前 WWFF spots 与进行中议程；备注含 QRT 的标为已结束。两次回源尝试至少间隔 30 秒，失败也计入 | WWFF Spotline | 30s |
| GET | `/api/amsat-status` · `?name=` | 卫星状态目录；带 `name` 时返回该星近 24 小时报告 | AMSAT | 目录与单星均 300s |
| GET | `/api/repeaters?country=` | 中继台列表（频率 / 频差 / 亚音 / 城市） | RepeaterBook | 7d |
| GET | `/api/push/vapid-public-key` | 分发 Web Push 的 VAPID 公钥（前端订阅用） | 本地 | — |
| POST | `/api/push/subscribe` | 上报 Web Push 订阅（含每日提醒时间），持久化到 `PUSH_STORE` | 本地 | — |
| POST | `/api/push/unsubscribe` | 删除 Web Push 订阅 | 本地 | — |
| POST | `/api/push/review-count` | 同步「今日待复习数」（错题 + 卡片），供每日提醒推送附带数量 | 本地 | — |

### 在线账号（`/api/account/*`）

与前端「自定义远端同步」并列的另一条同步通道：账号、会话与云端备份存在服务器的 SQLite（`ACCOUNT_DB`）里，
云端备份拆进多张表而不是一整份 JSON。
没设 `ACCOUNT_DB` 时整组接口回 `503 unavailable`（`session` 例外，见下）。设计、表结构与安全取舍见
[`domain/account-sync.md`](../domain/account-sync.md)；请求 / 响应结构与错误码的单一来源是 `crates/core/src/account.rs`。

| 方法 | 路径 | 作用 |
| --- | --- | --- |
| GET | `/api/account/session` | 探测登录态：**永远 `200`**（会话刚续期时会带一条重发的 `Set-Cookie`），`{ enabled, registration_open, user: null \| { id, username, created_at, backup } }`（未登录是 `user: null`，不是 401） |
| POST | `/api/account/register` | 注册并登录，`201`，下发会话 Cookie；账号名 3–32 位（字母 / 数字 / `_-.`，不分大小写唯一），口令 8–128 字节；关闭注册或账号数已达 `ACCOUNT_MAX_USERS` 时 `403 registration_closed` |
| POST | `/api/account/login` | 登录，`200`；账号不存在与口令不对的响应、耗时都一样（`401 bad_credentials`） |
| POST | `/api/account/logout` | 退出，`204`，幂等 |
| POST | `/api/account/password` | 改口令 `{ current, new }`，`204`；其他设备的会话全部失效 |
| POST | `/api/account/delete` | 注销 `{ password }`，`204`；账号与云端备份一并删除 |
| GET | `/api/account/backup` | 云端备份（与「导出备份」同格式的 JSON，从各表拼回，内容与上传的逐 key 一致、外层空白与键序可能不同），`200` + `ETag`（云端版本号，即 key 清单的指纹）；还没有为 `204`。给手动「恢复 / 合并」用 |
| PUT | `/api/account/backup` | 整体替换云端备份，`200` + `{ size, updated_at, fingerprint, keys }`；见下「条件写入」。内容会被**规范化**后存进各张表，规范化之后的总量超过 64 MiB（或展开后的行数超过 40 万）回 `413 too_large`（拒绝时旧备份原样保留）；key 不能为空、不超过 512 字节、至多 20000 个，否则 `400 invalid_backup`。`keys` 是写入之后云端每个 key 的摘要（规范文本的 SHA-256），`fingerprint` 是它们的指纹（与随后 `GET` 的 `ETag` 一致）。给手动「上传」用 |
| GET | `/api/account/sync/manifest` | 云端全部同步 key 的清单 `{ fingerprint, updated_at, size, keys: { key: 摘要 } }`，读目录、不读内容；还没有备份为 `204` |
| POST | `/api/account/sync/pull` | 按 key 取值：`{ keys: [..] }` → `{ values: { key: 值 } }`（规范形态；云端已经没有的 key 不在结果里）。至多 20000 个 key，key 不能为空、不能重复、不超过 512 字节，否则 `400`；请求体上限 1 MiB（先鉴权再读体，超出回 `413 too_large`） |
| POST | `/api/account/sync/push` | 按 key 上传改动：`{ changes: [{ key, base, value }] }`，`base` 是调用方看到的这个 key 在云端的摘要（没有为 `null`），`value` 为 `null` 表示删除；整批在一个事务里，**有任何一条的 `base` 与云端现在的摘要对不上就整批不生效**（`412 precondition_failed`），写之前按净增量预估，账号总量会超过 64 MiB（或写完展开的行数超过 40 万）也整批不生效（`413 too_large`，没有写过任何东西）；这批改动规范化之后合计就超过 64 MiB 的，在解析阶段就停（同样 `413`），不会先把它们全部展开；同一个 key 在一批里出现两次回 `400`；成功 `200` + `{ info, keys }`（`keys` 是写入之后的完整清单） |
| DELETE | `/api/account/backup` | 清掉云端备份，`204` |

约定：

- **鉴权**：`HttpOnly` + `SameSite=Strict` 的 `ham_session` Cookie（经 `X-Forwarded-Proto: https` 或 `ACCOUNT_COOKIE_SECURE=1` 时加 `Secure`）。**只支持同源**：没有 CORS，不给第三方用（第三方请用 `/api/v1/*`）；
- **请求体**：JSON 接口一律要求 `Content-Type: application/json`（跨站表单发不出这个类型，是 `SameSite` 之外的第二道 CSRF 防线）；登录 / 注册 / 改口令 / 注销的请求体上限 16 KiB（超出回 `413`）；备份上限 64 MiB（与导入同口径，超出回 `413 too_large`），内容必须是 `{ key: value }` 的字符串表。`PUT /backup` 先鉴权再读体，未登录的请求回 `401`，不会为它读请求体；
- **按 key 增量同步**：自动同步走 `/sync/*` 三个接口，每个 key 一个摘要，只交换有变化的 key，两台设备各改各的 key 互不影响；摘要、清单指纹的定义与客户端的三方对比见 [`docs/domain/account-sync.md`](../domain/account-sync.md) §5。摘要是 64 位小写十六进制的 SHA-256；
- **条件写入**（整份接口）：`PUT /backup` 带 `If-Match: <指纹>`（云端必须还是这份内容）或 `If-None-Match: *`（云端必须还是空的）时，条件不满足回 `412 precondition_failed`，条件检查与写入在同一个事务里；都不带 = 无条件覆盖。看不懂的条件头回 `400`，不会悄悄变成无条件覆盖；
- **`X-Account-Id`**：前端在备份请求里带上自己认定的账号 id，与当前会话不一致回 `409 account_changed`（两个标签页登录了不同账号时防串写）；
- **错误**：`{ "error": { "code", "message" } }`，`code` 有 `unavailable` / `unauthorized` / `bad_credentials` / `invalid_username` / `invalid_password` / `username_taken` / `registration_closed` / `too_many_attempts` / `invalid_backup` / `too_large` / `precondition_failed` / `account_changed` / `bad_request` / `internal`，前端按码翻成三语文案；`message` 只给排查用；
- **限流**：登录 / 注册每 IP 每 10 分钟 20 次（成败都算）；猜口令**只数失败**，登录 / 改口令 / 注销共用：每个（账号名，来源 IP）每 10 分钟 10 次失败、每个账号名（不分来源）每 10 分钟 100 次失败，口令对了不耗额度；超限 `429 too_many_attempts`；其余沿用 `/api/*` 的每 IP 配额；
- **指纹是 `u64`**：解析请用能保精度的 JSON 解析器（超过 2^53 的数走 JS 的 `JSON.parse` 会丢精度）。

> **关于 `/api/callsign` 的覆盖范围**：上游 Callook 只覆盖**美国 / 加拿大**呼号；其他国家和地区需要在服务端配置 `HAMQTH_USER` / `HAMQTH_PASS` 才会返回姓名 / QTH / 网格。两者都拿不到时，接口退回**内置 DXCC 前缀库**，只返回国家 / 地区（响应里的 `source` 为 `DXCC`），**不会**凭空生成网格或 QTH。状态码：`200` 有结果、`400` 呼号非法、`404` 前缀无法识别（多为拼写错误）、`503` 仅表示服务内部异常。
>
> 只启动前端（`cargo make dev`，仅 3000 端口）时 `/api/*` 无处转发，请求会失败；调试这些接口请用 `cargo make dev-full`（后端 3001 + 前端 3000 代理）。

其余 `/api/*` 之外的路径均由静态文件服务处理：命中文件直接返回，未命中且不带扩展名的路径回退到 `index.html`（SPA 路由）。

### 开放 API（`/api/v1/*`）

上表是**前端专用的同源代理**，接口随时可变。第三方请使用与之物理隔离、向后兼容的 `/api/v1/*`（文档页 `/developers`，OpenAPI 3.1：`/api/v1/openapi.json`）。首批仅开放纯计算与静态参考数据，无上游依赖：

| 路径 | 作用 |
| --- | --- |
| `GET /api/v1/dxcc` | DXCC 实体列表（`limit` 1–200 + `cursor` 游标分页） |
| `GET /api/v1/dxcc/lookup?callsign=` | 呼号 → DXCC 实体、CQ / ITU 分区与呼号结构 |
| `GET /api/v1/bands` | 频谱波段划分表 |
| `GET /api/v1/grid/to-latlon` · `from-latlon` · `distance` | Maidenhead 网格换算与大圆距离 / 方位角 |
| `GET /api/v1/propagation/muf` | 点对点 HF 传播预测（简化 VOACAP） |
| `GET /api/v1/units/convert` | dBm ↔ mW / W、dB ↔ 倍率、MHz ↔ 波长 |
| `GET /api/v1/filter/design` | Butterworth LC 滤波器设计（低通 / 高通 / 带通 / 带阻，1–9 阶） |
| `GET /api/v1/link-budget` | 自由空间链路预算（Friis） |
| `GET /api/v1/status` · `openapi.json` | 服务状态 / OpenAPI 文档 |

约定：成功 `{ "data", "meta" }`、失败 `{ "error": { "code", "message" } }`；带 `ETag`（`If-None-Match` → 304）；`/api/v1/*` 开放 CORS（内部 `/api/*` 保持同源）；独立配额——匿名 30 次/分/IP，携带 `Authorization: Bearer <key>` 600 次/分，超限返回 429 + `Retry-After`。契约单一事实来源是 `crates/core/src/api_v1.rs`，文档页、`openapi.json` 与服务端路由测试共用，不会漂移。

> 依赖 `/api/*` 的页面：`/dashboard`、`/solar`、`/dx-spots`、`/most-wanted`、`/satellites`、`/grid-map`、`/portable-map`、`/log`、`/repeater`、`/portable`、`/psk-reporter`、`/rbn`，以及首页的实时传播面板（现代风 `/api/solar`）／传播卡片（像素风）。其余专题页与题库页均为本地静态数据或纯前端计算（如 `/tools`、`/grayline`、`/morse`、`/sdr-map`、`/events`），无网络也完全可用。
>
> **降级口径（纯静态托管 / 离线）**：取数成功（且响应能解析）时把响应原文写进本机 `api-cache:<url>`（7 天内有效；时间戳损坏的条目按没有缓存处理）；之后失败时，页头按来源分级提示，而不是把整页换成「数据暂不可用」——有快照就写明「部分内容来自某时保存的离线快照、可能不是最新」，同页另有块既无实时也无快照时改用「另有部分数据缺失」的措辞；没有快照时，部分接口失败说是局部缺失，全部失败才说本页实时数据不可用。任何一档都不替换页内内容：知识说明、波段表与本地计算照常渲染。
>
> 计入提示的只有**页面主动取的**同源 `/api/*` 数据接口：推送与账号接口不参与（它们是配置 / 同步）；后台任务（全局过境提醒，走 `fetch_external_json_background`）不参与——它与用户此刻看的页面无关，离线时必然失败，计入会让纯静态页也冒出提示。走 live 模式（`fetch_external_json_live`，如 KP 预报、卫星轨迹）的接口同样计入实时 / 不可用，只是不读写离线缓存、因此不会出现「快照」档。来源记录只属于当前页：请求发起时记下所在路径、响应回来时对不上就丢弃，路由切换时整体清空。状态判定在 `crates/core/src/data_status.rs`，提示组件是 `crates/app/src/components/common/data_status_notice.rs`。

