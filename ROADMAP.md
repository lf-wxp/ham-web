# 路线图

> 只记三件事：**还没做的**、**刻意不做的**、以及**新增内容必须过的门禁**。
> 已实现的功能见 [`docs/reference/features.md`](docs/reference/features.md)（README 的「功能一览」是它的索引）；实现细节、设计取舍与精度边界写在各模块的
> 文档注释里（例如 `crates/nec/src/nec.rs` 的离散方式与精度表、`crates/app/src/kv.rs` 的写入版本仲裁），
> 不在这里重复。

**分区即状态**：条目在哪个分区就是什么状态（未完成 / 刻意不做 / 已完成）。
一项做完就从「未完成」删掉、在「已完成」补一句结论与指针；评估后放弃的移进「刻意不做」并写原因。
三个分区的条目都不再回填进度日志。

---

## 目录

- [建设原则](#建设原则)
- [现状一览](#现状一览)
- [未完成](#未完成)
  - [综合平台建设建议](#综合平台建设建议)
    - [执行清单与首批验收](#执行清单与首批验收)
    - [P0：合规与首次上台](#p0合规与首次上台)
    - [P1：收听、实验与通联活动](#p1收听实验与通联活动)
    - [P2：硬件实验与知识扩展](#p2硬件实验与知识扩展)
    - [全站配套与范围](#全站配套与范围)
  - [既有专项与验证缺口](#既有专项与验证缺口)
- [刻意不做与设计边界](#刻意不做与设计边界)
- [已完成](#已完成)
- [工程门禁](#工程门禁)
- [验证方式](#验证方式)
- [相关文档](#相关文档)

---

## 建设原则

1. **隐私优先**：个人数据只存浏览器本地（`localStorage` / `IndexedDB`），不上传服务器。需要服务端参与的环节一律做成「本地加密 / 状态合并」而非原始数据托管。
2. **离线优先**：纯计算与静态知识必须无网可用；依赖 `/api/*` 的页面优先显示本机最近一次成功的离线快照，并按「仅实时部分不可用 / 整页实时数据不可用」分级提示，不报错、不替换整页。
3. **单一事实来源**：波段边界、功率限值、卫星状态、呼号前缀等常量各有唯一出处（如 `bands::AMATEUR_BAND_EDGES`、`license_classes`），新增数据不得复制常量，跨模块一致性由测试守护。
4. **内核下沉**：不依赖浏览器的逻辑放 `ham-web-core`（或独立 crate）并配单元测试；大内核（DSP / 求解器）拆到 Web Worker，不塞进主包。
5. **可计算 > 可阅读**：新增专题优先做「能调参数、出曲线」的交互，其次才是文字。
6. **能验证才上**：没有参考实现、参考数据或真实样本可对拍的算法与数字，宁可不做或如实标「未收录」，也不编一个看起来像真的结果。

---

## 现状一览

| 模块 | 已覆盖（详见 README） | 已知边界 |
| --- | --- | --- |
| 考试与题库 | [考试中心](README.md#考试中心)：A/B/C 题库、练习与模拟考试、错题与间隔复习、计算题变体、错题归因图谱、机考规则演练 | 变体题不进模拟考；FCC / Ofcom 题库全文未收录 |
| 知识库 | [知识库](README.md#知识库)：100+ 专题、法规原文库、知识溯源、KaTeX 公式、学习路径图、多国考试对照 | 溯源只覆盖时效性领域，原理类知识不标 |
| 天线与射频 | [天线与射频设计](README.md#天线与射频设计)：矩量法求解器、Smith 圆图、波形实验室、测量误差实验室 | 地面用反射系数近似；`TL` 不支持两端并联导纳（交叉线已支持）；交叉验证参照是另一套 NEC-2 实现，不是实测 |
| 传播与实时数据 | [工具与实时数据](README.md#工具与实时数据)：24 小时 × 波段热力矩阵、太阳活动、DX Cluster、PSK Reporter / RBN、卫星过境、地波场强（ITU-R P.368）、大气噪声（ITU-R P.372） | 简化 VOACAP 模型，无 SNR 预测；大气噪声只给中位与十分位、不含脉冲成分；地波按平滑球面、不做海陆混合路径；地磁扰动只提示不建模。HF 开台闭环已接通。已有后端、待接页面：HamQSL 扩展字段、WSPR / APRS 见 [P1 §11](#11-实时空间天气与-vhf-开口)，NOAA 新产品、POTA / WWFF 激活、AMSAT 近况与 PSK Reporter 新查询见 [P1 §12](#12-其余可接入的实时源)；SOTA spots 尚待授权。实时 foF2 地图、DX spot 点位与 24h 计数见[刻意不做](#评估后不做的候选) |
| 日志与 QSL | [通联日志与 QSL](README.md#通联日志与-qsl)：ADIF 3.1、多台站 / 操作员与统计范围、日志体检、QSL 全生命周期与多源确认同步、卡片设计与标签打印、竞赛与奖状 | 确认报告靠手动导入（无 OAuth 直连）；模式分段校验只覆盖话务 |
| 解码与硬件 | [浏览器内解码与硬件互联](README.md#浏览器内解码与硬件互联)：14 个解码器（13 个走 Worker，PSK31 在主线程）、CAT、KISS TNC、NanoVNA | LRPT 的 OQPSK 只在合成信号上验证；MFSK / THOR 的时钟误差与频漂只拟合 1–3 阶平滑曲线（时钟跳变与半个音调间隔内的跳频能解，更大的跳频不能），THOR 用硬位判决（白噪声下实测不输 fldigi）；串口收发需真实硬件，自动化只覆盖协议层与文件入口 |
| 设备与 DIY | [设备与 DIY](README.md#设备与-diy)：机型库实测指标与加权打分、评测文章、DIY 项目卡片 | 实测数据只覆盖 HF 级接收机；灵敏度、接口、功耗、售价无可引用来源，刻意留空 |
| 国际化 | [用户体验](README.md#用户体验)：界面与知识库正文中 / 英 / 西三语全覆盖 | 法规原文保持中文（只有官方版本有规范效力） |

---

## 未完成

### 综合平台建设建议

**目标：业余无线电综合平台｜学习 · 考证 · 设台 · 通联 · 实验 · 探索。**
让新手从备考走到第一次通联，让持证操作员能在同一处安排值机、记录通联、复盘实验。
优先串联[已有功能](docs/reference/features.md)。下列条目是候选需求，不是已上线功能或交付承诺。

#### 执行清单与首批验收

**先做 `LIC-01` → `LIC-02` → `LIC-03`，一起提交**：先让测试复现功率边界错误，再改规则和展示，不等台站档案扩展。
可并行启动 `DASH-01`（台站数据）、`CN-01`（地方资料）、`QSO-01`（模拟脚本）、`LIVE-02`（`/solar` 展示 HamQSL 扩展字段）和 `LIVE-08`（页面展示 NOAA 太阳风摘要）。后续按 1–12 的顺序优先交付每组的首个可用场景。

- 每行用固定编号领取任务；「需」标明前置项，没有前置项的可独立开始。完成行内验收并通过[工程门禁](#工程门禁)后再勾选。
  整组交付后按文首约定移入「已完成」，保留编号供依赖引用，不在清单里写进度日志。
- 下文单写的 Rust 文件名默认位于 `crates/core/src/`，测试文件位于 `e2e/tests/`。新增持久化数据先按[存储约定](docs/reference/storage.md)
  确定本机、备份与同步范围，验证旧数据可读、刷新不丢、清除不误删其他台站数据。
- 首批验证：开发时用 `cargo test -p ham-web-core`，交付前按[测试指南](docs/engineering/testing.md)装好依赖，从仓库根目录执行下列命令。
  `watch_card.spec.ts` 要请求 `/api/voacap`，因此让 Playwright 启动带后端的发布构建。功能用例内显式切换两套皮肤和三种语言，
  逐一断言比较符和功率单位；下方的 `E2E_UI_STYLE` 只负责切换两项布局检查。

```bash
(
  cargo make ci || exit 1
  cd e2e || exit 1
  unset E2E_BASE_URL
  npx playwright test tests/license_compliance.spec.ts tests/license_checklist.spec.ts \
    tests/watch_card.spec.ts tests/cat.spec.ts || exit 1
  for style in pixel modern; do
    E2E_UI_STYLE="$style" npx playwright test tests/mobile_overflow.spec.ts tests/i18n_layout.spec.ts || exit 1
  done
)
```

#### P0：合规与首次上台

##### 1. 电台合规管家

**已核实、待修正：B 类短波功率边界。** [工信部第 67 号令《业余无线电台管理办法》](https://www.gov.cn/gongbao/2024/issue_11286/202404/content_6945591.html)
第三十条与[站内法规原文](crates/core/data/radio-law.txt)均为「30 MHz 以下、最大发射功率**小于** 15 W」，
但 [`license_classes.rs`](crates/core/src/license_classes.rs) 写成了「≤15 W」，
[`license_compliance.rs`](crates/core/src/license_compliance.rs) 只返回上限数值，不能区分是否含端点。
第五十八条另规定，2024 年 3 月 1 日前依法取得 B 类操作证者可按第十条规定的许可权限申请该频段最大发射功率不大于 100 W 的电台；
**可申请不等于已获许可**，实际使用仍须符合第三十一条及执照载明事项。

- [ ] **LIC-01** 改正 `license_classes.rs` 的文字断言、[合规用例](e2e/tests/license_compliance.spec.ts) 中 B 类 7.05 MHz 的期望，
  以及[值机卡用例](e2e/tests/watch_card.spec.ts)对所有波段统一拼 `≤` 的断言。确认旧实现因显示 `≤` 而非 `<` 失败；
  保留 A 类 145 MHz 的 `≤ 25 W` 和 60 m 的 `≤ 15 W e.i.r.p.` 两个对照。
- [ ] **LIC-02**（需 LIC-01）在 `license_classes.rs`、`license_compliance.rs` 表达限值、是否含端点和功率口径，传给 `watch_windows.rs`、`rig_guard.rs`。
  单测验证普通 B 类在 7.05 MHz 的 14.9 W 符合类别限制、15 W 不符合；60 m 的 EIRP 限制独立保留，不能把它当成发射机输出。
- [ ] **LIC-03**（需 LIC-02）统一 `/license-classes`、`/reference`、申办清单、`/compliance`、值机卡和 CAT 提示的中英西文；
  补 `knowledge_consistency.rs` 及首批页面断言。手动把 `<` 改回 `≤` 时对应测试应失败，不能全局替换比较符。
- [ ] **LIC-04** 在 `station.rs` 和 `/license` 分别保存操作证类别、取得日期与各台站执照的频段、功率、持照起始日和有效期。
  导入不含新字段的旧档案后显示「未录入」，切换两个台站不串用执照。
- [ ] **LIC-05**（需 LIC-03、LIC-04）按第三十、三十一、五十八条分别显示可申请范围和执照载明范围。
  用 2024-02-29、2024-03-01、日期未知、执照更严或已过期的样例核对；无执照资料时不作已获许可的判断。
- [ ] **LIC-06**（需 LIC-04）将升级条件和续期接入 `/countdown`；核对持照时长临界日，资料不全只提示核对，重复保存不新增第二条提醒。
- [ ] **LIC-07** 在 `/log` 增加可手动开始、确认和结束的报呼号提醒；用固定时钟验证建立、通信中间隔与结束提示符合第三十七条，结束后不再触发。
- [ ] **LIC-08** 在 `log_health.rs` 和 `/log` 检查通信时间、频率、模式和对象，提供按台站和日期打印、归档与备份提醒。
  每个字段各缺一条时能逐项定位，只有波段时不猜频率；按第三十六条提示保留 2 年以上，不自动删除。

##### 2. 我的电台工作台

- [ ] **DASH-01** 在 `/dashboard` 复用 `station.rs`、`logbook.rs`、`qsl_status.rs`，按当前台站显示设备、天线、最近通联和待确认 QSL。
  用两个台站和一个空档案扩展 `dashboard_cards.spec.ts`，切换后不残留上一台记录。
- [ ] **DASH-02**（需 DASH-01）将本地时间、UTC、日出日落与现有波段推荐、方向、关注 DX、过境及竞赛提醒按台站呈现。
  缺网格不猜方位；断网重开仍可读本地记录，快照带采集时间。
- [ ] **DASH-03**（需 DASH-01）为台站补馈线和维护记录，支持卡片排序、隐藏和固定常用工具；刷新恢复布局，重置布局不改台站资料。
- [ ] **DASH-04**（需 DASH-02、PROP-02）在推荐波段旁显示历史实测对照；切换台站、波段或时段后，样本数与复盘页一致。

##### 3. 中国地方服务中心

- [ ] **CN-01** 选一个能核实完整办事链路的省份，按[数据同步约定](docs/data/data-sync.md)整理考试公告入口、管理机构联系方式和设台办事入口。
  逐条登记地区、发布机构、原始链接、核对日和适用期；缺失来源的条目不发布。
- [ ] **CN-02**（需 CN-01）从 `exam_schedule.rs` 和 `/exam-schedule` 按省份串到 `/license`，覆盖申请、变更、续期、注销及异地设台指引。
  在 `exam_schedule.spec.ts` 验证可从报名走到办事入口，已过期公告不显示可报名，未覆盖省份保留官方查询路径。
- [ ] **CN-03**（需 CN-02）关联协会、俱乐部、公开中继与地方活动，补跨省操作常见问题。第二个省份只加数据即可接入，切换省份不混列资料。

##### 4. 从零到第一次通联

- [ ] **QSO-01** 在 `beginner.rs`、`voice_qso.rs` 增加手台中继练习脚本。固定场景覆盖守听、应答、听不清请求重报和结束，顺序错误时给出对应提示。
- [ ] **QSO-02**（需 QSO-01）从 `/beginner` 进入 `/voice-qso`，结束后练填日志、交换模拟 QSL。
  在 `voice_qso.spec.ts` 拒绝麦克风权限后仍可走完全程，真实日志、奖状和 ADIF 导出不变。
- [ ] **QSO-03**（需 QSO-02）依次接入 V/U 直频、HF SSB、CW、`/ft8` 和卫星场景，补衰落与多人呼叫分支；每种场景至少有一条可重放的正确流程和一条纠错流程。

#### P1：收听、实验与通联活动

##### 5. 信号声音与瀑布图博物馆

- [ ] **SIG-01** 为 `signal_id.rs` 建立样本清单，先用 CW、RTTY、FT8 各一段打通播放。记录模式、采样率、带宽、合成参数或实录授权，离线可重放。
- [ ] **SIG-02**（需 SIG-01）让 `/signal-id` 与 `/sdr-waterfall` 使用同一段音频展示波形、频谱、瀑布图和协议说明。
  用已知音调校验频率轴，切换样本不残留旧图，支持并排比较和转到对应解码器。
- [ ] **SIG-03**（需 SIG-02）加入 FT4、PSK31、SSTV、WSPR、APRS、Olivia、MFSK 样本与随机盲听；在 `signal_id.spec.ts` 验证揭晓前不泄露答案、揭晓后能回看依据，不宣称自动识别。

##### 6. SWL 短波收听中心

- [ ] **SWL-01** 在 `/swl` 增加独立本地收听日志，记录 UTC、频率、台名、内容和 SINPO。导出收听报告并跟踪确认卡，双向通联数和奖状进度不变。
- [ ] **SWL-02** 在 `/sdr-map` 关联公开收听与官方查表入口，核对广播时刻表的再分发授权和换季更新机制；证据不全时只展示外链，不阻塞 SWL-01。
- [ ] **SWL-03**（需 SWL-02 确认授权）按语言和当前 UTC 筛选广播、关联发射台与获授权的历史录音辨台；固定时间验证跨午夜、换季和过期数据。

##### 7. 个人天线实验室

- [ ] **ANT-01** 从 `/nec` 设计存档创建天线版本，附架设高度、馈线、测量条件和 `.s1p` 文件；另存新版后旧版输入及曲线仍可恢复。
- [ ] **ANT-02**（需 ANT-01）在 `/vna-reader` 叠加仿真与实测驻波曲线并展示历次变化；只比较重叠频段，参考阻抗、测量参考面不一致或未知时提示不可直接比较。
- [ ] **ANT-03**（需 ANT-02）关联日志、PSK Reporter 与 RBN，导出改造前后实验报告；限定同一来源、波段、接收台和相近时段，列出匹配数，不能把报告差值直接当成天线增益。

##### 8. 卫星双站共同可见窗口

- [ ] **SAT-01** 在 `/satellites` 输入两站网格，用同一组轨道根数求两站可见时段交集；用已知过境核对起止时间，覆盖无交集、跨日和对调两站。
- [ ] **SAT-02**（需 SAT-01）增加两站各方位遮挡角和天空极坐标轨迹；用局部遮挡把一个窗口切成两段，零遮挡应还原原结果。
- [ ] **SAT-03**（需 SAT-01）关联转发器状态、核实日期并导出过境日历；状态未知时只报几何可见，导出时间与页面 UTC 一致。
- [ ] **SAT-04**（需 SAT-02）从卫星日志生成已通联收藏和过境回放；只用当时保存的轨迹对齐录音，缺轨迹时仍允许单独播放。

##### 9. DX 远征追踪与约台计划器

- [ ] **DX-01** 在 `/dxpedition` 录入有出处的远征公告，按呼号、实体、日期、波段、模式与 QSL 渠道展示；已结束和取消的活动不列入即将开始。
- [ ] **DX-02**（需 DX-01）对照 `dx_watch.rs` 和日志标出奖状缺口、关注与已通联状态；相同呼号在活动日期以外的通联不能误算。
- [ ] **SKED-01** 在 `/muf` 结合双方网格、时区、空闲时段和可用波段、模式，给出共同时间、方位、距离与传播窗口。
  不依赖远征公告；任一必需条件没有交集时说明原因。
- [ ] **SKED-02**（需 SKED-01）在 `/events` 导出约台日历邀请；测试跨日、夏令时和重复导入，两地显示同一 UTC 时刻且事件不重复。

##### 10. 野外架台工作台

- [ ] **FIELD-01** 在 `/portable` 创建活动，保存装备勾选、行前检查、天线方案和 `off_grid.rs` 供电预算；准备离线资料后断网重开仍能查看。
- [ ] **FIELD-02**（需 FIELD-01）在 `/log` 将通联归入活动并显示激活进度、生成活动报告；两场活动不串记录，跨 UTC 日复用 `activation_export.rs` 分日导出。
- [ ] **FIELD-03**（需 FIELD-02）核对 POTA 多公园同时激活（two-fer）规则并以真实导入验收；同一通联在总日志只计一次，缺平台验证时标记待验。

##### 其他 P1 候选

- [ ] **BAND-01** 在 `/bands`、`/bandplan` 增加从 ELF 到毫米波的缩放视图，对照中国与 ITU 三区划分；用频段端点核对缩放前后业务归属。
- [ ] **BAND-02**（需 BAND-01）补传播特性、调制、带宽和历史沿革；分别标明法定划分、业余规划和实际观测，示意图不能标作实时占用。
- [ ] **PROP-01** 为 `/muf` 保存预测时点、太阳活动和台站配置，单独记录成功与失败的尝试；缺历史数据时不拿今天的数据回填，失败尝试不进入 QSO 日志。
- [ ] **PROP-02**（需 PROP-01）按月份、时段、方向、波段和天线生成经验日历。用 2 次成功、1 次失败验证分母为 3；只有成功日志或记录不完整时只展示分布。
- [ ] **NET-01** 在 `/repeater` 提供本地场次、主持稿和点名册，支持呼号速录、签到、补签、请假和信号报告；同场重复签到只计一次，不维护全国固定网频表。
- [ ] **NET-02**（需 NET-01）按场次导出出勤明细与历史统计；用两场含请假、补签的点名记录逐项核对总数。
- [ ] **TRAIN-01** 在呼号抄收训练加入可重放的多人呼叫、CW 多信号、SSB 弱信号和不同口音；按已知脚本逐字符核对错抄位置。
- [ ] **TRAIN-02**（需 TRAIN-01）加入交换信息专项与一小时模拟赛；用固定时钟验证结束和复盘，训练记录不进正式日志、记分或 Cabrillo 导出。

##### 11. 实时空间天气与 VHF 开口

**页面接入范围**：`/api/solar` 已解析 [HamQSL `solarxml.php`](https://www.hamqsl.com/solarxml.php) 的扩展字段（LIVE-01，见[已完成](#已完成)）。
[`/solar`](crates/app/src/pages/solar/mod.rs) 从该接口仍只读取原有指数与 HF 波段条件；[`/aurora`](crates/app/src/pages/aurora/mod.rs) 两套皮肤的「预测与监测」都是静态知识。
LIVE-02 至 LIVE-05 复用同一份响应，展示时保留 HamQSL / N0NBH 出处。`/aurora` 首次请求实时数据时，同步改注册表 `backend`、数据契约和「本页不请求」的口径。
HamQSL 字段含义以 [solar2.html 的指数说明](https://www.hamqsl.com/solar2.html) 为准：`magneticfield` 是 ACE 的 Bz（nT，可负），
`solarwind` 是 km/s，`aurora` 是 0–10++，`latdegree` 是极光最低影响纬度，`calculatedvhfconditions` 来自 DX-Robot。
`fof2` / `muf` 在 2026-12-23 样本中为空或 `NoRpt`，实时 foF2 地图仍按[刻意不做](#评估后不做的候选)；`normalization` 上游写明将删除，不入库。

- [ ] **LIVE-02**（需 LIVE-01）在 `/solar` 展示太阳风、Bz、极光指数、极光纬度、地磁状态、噪声档、质子 / 电子通量、氦线与 VHF 条件。
  缺测显示 `—`（包括 VHF 状态原文为 `No Report`、`NoRpt` 或空白）；离线走现有快照分级。补三语文案。e2e 断言夹具值出现在页面上，把 Bz 显示成无符号时失败。
- [ ] **LIVE-03**（需 LIVE-01）`/aurora` 读取 `/api/solar`，在「预测与监测」旁给出此刻 K、太阳风、Bz、极光指数、极光纬度与 VHF 极光状态。
  知识原文与椭圆示意图保留，示意图仍标明不是实时预报。无数据或断网显示 `—`，不把示意图涂成实时强度。
  两套皮肤都接；`knowledge_concat.spec.ts` 的原文断言继续通过。
- [ ] **LIVE-04**（需 LIVE-01）`/dx-spots` 筛到 6 m 时附上同一份 `/api/solar` 的 VHF 极光与 E-skip 状态原文。
  只转述上游用词（如 `Band Closed` / `High LAT AUR`），不据此判定「此刻能不能通」。无网格时仍只显示状态、不猜方位。
- [ ] **LIVE-05**（需 LIVE-01）仪表盘太阳卡在现有 K / SFI / SSN 之外补 A 指数与地磁状态词；Kp 预报、X 射线曲线和波段条件表仍只在 `/solar`。
  不把 RBN 加进仪表盘。点卡片仍进入 `/solar`。
- [ ] **LIVE-06** 页面接入已有的 `/api/wspr-spots`，选定波段与时间窗，按呼号或本台网格查收发双方、网格、SNR 与功率。
  没有坐标不画点；用夹具区分空结果与上游失败。[wspr.live](https://wspr.live/) 要求结果免费公开、禁止商业用途，志愿者维护，无可用性保证。
- [ ] **LIVE-07** 页面接入已有的 `/api/aprs`（[APRS-IS](https://aprs-is.net/Connecting.aspx) 只读周边快照），仅展示呼号、网格 / 坐标与时间。
  当前响应没有逐站时间戳，不能把页面刷新时间当作电台发报时间。压缩位置与 Mic-E 只计数，本机 KISS TNC 路径保持不变。
  不爬 `aprs.fi` 页面或未文档化接口；条款或接入方式对不上就停在核实，不接页面。

##### 12. 其余可接入的实时源

**LIVE-08 至 LIVE-16 均已有[后端路由](crates/server/src/main.rs)与[接口说明](docs/reference/api.md)，以下验收的是页面接入。**
先接 NOAA，再接野外激活、卫星近况与 PSK Reporter 新查询。LIVE-17 的 SOTA 实时 spots 尚未获准接入。
POTA、WWFF 有坐标的激活记录可上现有地图；DX Cluster 仍按[刻意不做](#评估后不做的候选)不猜点。
不接入：实时 foF2 地图、`/sdr-map` 在线状态、KiwiSDR / WebSDR 占用列表、DMR / EchoLink / AllStar 节点状态、
第二条 DX Cluster、Es 季节预测与对流层 Hepburn 图。

- [ ] **LIVE-08** `/solar` 与 `/aurora` 接入 `/api/solar-wind`，显示 NOAA 当前风速、Bt、Bz，分别标明风速和磁场的观测时刻。
  与 HamQSL 小时值并列时标明各自来源，不互相覆盖。用固定夹具验证零值与缺测 `—` 可区分。
- [ ] **LIVE-09** 在 `/solar` 与仪表盘警报旁用 `/api/noaa-scales` 展示当前 R / S / G 等级与未来两天的概率或预报等级。
  等级与说明照录上游，中文只译等级名，不改数值。缺字段显示 `—`，没有预报时仍显示现况。
- [ ] **LIVE-10** `/solar` 用 `/api/protons` 画 GOES 近 6 小时积分质子通量曲线，标出 ≥10 MeV 等上游已给的能量档。
  与 HamQSL `protonflux` 同时出现时分栏，不合成一个数。
- [ ] **LIVE-11** `/solar` 或 `/muf` 接入 `/api/drap`，有本台坐标时显示 [NOAA D-RAP](https://services.swpc.noaa.gov/text/drap_global_frequencies.txt) 最近格点的最高受影响频率（MHz）。
  无坐标时只给全球最大值与产品时刻，格点缺测不拿全球最大值代替。第一期不做全球填色图。
- [ ] **LIVE-12** `/aurora` 接入 `/api/ovation`，显示 [OVATION](https://services.swpc.noaa.gov/json/ovation_aurora_latest.json) 观测与预报时刻、南北半球最大强度，有本台坐标时附最近格点读数。
  不把半球最大值写成半球功率，不请求完整网格。椭圆示意图仍标明不是实时预报。
- [ ] **LIVE-13** `/portable` 与 `/portable-map` 接入 `/api/pota/spots`，列出 [POTA 激活记录](https://api.pota.app/spot/activator)的呼号、频率、模式、公园编号与网格，有坐标才落点。
  根据 `expire_secs` 及时移除过期记录，不展示 `invalid` 条目。`/api/pota?ref=` 仍只查公园详情。接页面前复核上游使用约定，缓存不少于 60 秒。
- [ ] **LIVE-14** `/portable` 或独立列表接入 `/api/wwff/spots`，展示 [WWFF Spotline](https://spots.wwff.co/static/spots.json) 与进行中议程；有坐标才落点，`QRT` 按已结束处理。
  回源间隔至少 30 秒，带可识别、含联系方式的 User-Agent。WWFF 不是本站奖状进度的一部分，不改 `/stats`。
- [ ] **LIVE-15** `/satellites` 频率表旁通过 `/api/amsat-status?name=` 显示预置星近 24 小时的最新 [AMSAT 报告](https://status.amsat.org/api/v1)时刻与 Heard / Not Heard 等上游状态词。
  报告数据 CC BY 4.0，页面署名 `Satellite status data: AMSAT, https://status.amsat.org`。轮询间隔不少于 5 分钟，回源带可识别 User-Agent。
  无报告显示「暂无近期报告」，不把「几何可见」写成「转发器开机」。报告里的呼号与网格只用于状态，不做人员追踪。
- [ ] **LIVE-16** `/psk-reporter` 在已有的「谁收到了我」（`callsign`）之外，接入 `/api/psk-reporter` 的「我收到了谁」（`receiver`）与按接收网格查报告（`grid`）。
  三种查询互斥，空结果与失败态沿用现页。不做无限制的全球拉取，保留约 5 分钟的回源间隔与 `appcontact`。
- [ ] **LIVE-17** SOTA 实时 spots 先办手续再写代码：阅读 [SOTA API 条款](https://api-db2.sota.org.uk/docs)，
  加入 SOTA Reflector 的 API-consumers 组并留下联系人；旧路径 `/api/spots/{n}/all` 在 2026-12-23 返回 deprecated，不得再用。
  获准后优先用只读推送 `cluster.sota.org.uk:7300`，或条款指定的现行 spots 接口。未获准前 `/portable` 继续只提供山峰详情查询。
  现有 `/api/sota?ref=` 保持不变。

#### P2：硬件实验与知识扩展

**本阶段先做 VNA 文件分析**，不依赖串口真机。

- [ ] **VNA-01** 扩展 `touchstone.rs` 读取 `.s2p`，保留 `.s1p` 行为。用非对称文件验证 S21、S12 不互换，缺列与不支持的格式给出原因。
- [ ] **VNA-02**（需 VNA-01）在 `/vna-reader` 展示四个 S 参数、插入损耗和群延迟；用已知直通、衰减和延迟样本核对读数，文件验证与真机验证分开记录。
- [ ] **LAB-01** 给 `/waveform-lab` 增加可调射频电路的阻抗与频率响应实验；用可手算的基准电路核对曲线上的指定频点。
- [ ] **LAB-02** 在电子元件和连接器专题补参数、封装、接口图鉴与厂商手册；抽查每种器件都能从参数追到原始出处。
- [ ] **LAB-03** 从示波器读数训练开始，依次补频谱仪、信号发生器和功率计模拟；每种仪器用已知输入验证读数、量程和单位。
- [ ] **ASSET-01**（需 ANT-01）按天线版本记录实物尺寸、材料、照片与实验过程；恢复旧版时附件不串版。
- [ ] **ASSET-02**（需 DASH-03）给台站设备补购入、保修、固件和附件记录；同型号两台设备的维护历史可以独立查询。
- [ ] **SDR-01** 为 `/sdr-waterfall` 增加本地 I/Q 与 SigMF 回放；用已知采样率和中心频率的样本核对频率轴，元数据缺失时不猜。
- [ ] **SDR-02**（需 SDR-01）补调制解调实验和家电、开关电源干扰的授权样本对比；原始文件不上传，来源和授权可查。
- [ ] **KNOW-01** 给现有专题建立缺口清单和书籍、期刊、论文索引；先以 AM / FM / DRM / DAB 为样板交付一个有来源、可自测的对比专题。
- [ ] **KNOW-02**（需 KNOW-01）按样板逐专题补无线电史与经典实验、电磁场、射电天文、气象卫星与地球观测、GNSS 和授时基准（TCXO / OCXO / GPSDO）；每个专题至少提供一项可复现实验或数据对照。
- [ ] **KNOW-03**（需 KNOW-01）补 RFID / NFC、蓝牙 / Wi-Fi / Zigbee、低功耗物联网、交互式 DSP、信息论与信道编码；分别提供参数对比或可核对输出的交互例题。

#### 全站配套与范围

配套项随第一个使用场景交付，不作为全部功能的前置工程。

- [ ] **SITE-01** 接入知识页与工具收藏、最近使用和个人笔记；验证重复收藏去重、删除收藏不删笔记，题目收藏仍可用。
- [ ] **SITE-02**（需 SITE-01）为首页提供备考、操作员、实验室三套入口；切换后保留各自的固定项和排列。
- [ ] **SITE-03** 选一个计算器和 `/nec` 试点工作区恢复；保存原始输入、数据版本与结果，版本变化时明确区分历史结果和重新计算。
- [ ] **SITE-04**（需 SIG-01）从信号样本试点按专题管理离线资源，展示体积、版本和更新时间；验证断网打开、更新中断后旧版可用、移除资源不删个人记录。
- [ ] **SITE-05** 先合并 `/countdown` 与竞赛日历，再接入考试、执照、卫星、远征和约台。按事件标识去重，改期后旧提醒不再触发。
- [ ] **SITE-06** 用一条官方公告、一份用户实测和一段合成信号验证来源、结果性质与验证状态可分别展示；外部数据按[数据同步约定](docs/data/data-sync.md)维护，硬件与外部格式按[验收清单](docs/domain/hardware-verification.md)标注。

**本轮不排期**：自建论坛、二手交易平台、缺少验证样本的冷门解码器与缺少可靠依据的独立计算器。
其他限制沿用[刻意不做与设计边界](#刻意不做与设计边界)。

### 既有专项与验证缺口

按可行性排序。可行性：高 = 数据与参照都在、只差实现；中 = 需要外部样本或硬件才能闭环；低 = 缺可信来源或收益不抵成本。

下表 2026-10-18 按「组合优势优先」重排：**S 系列**是站内数据与基础设施已齐、只差串联的功能；
**D 系列**是能力空白；**K 系列**是内容补强。每条都写落点与验证口径，完成后移入「已完成」。
2026-11-24 在表首补入值机向导一批（S8–S15、D6–D11、K2–K4），编号接在已完成条目之后；
同日已完成 **D6**、**D8**、**D9**、**D11**、**D10**（Olivia 直接链进主包；MFSK / THOR / DominoEX 经 worker）、**L1**（NAVTEX 发端挪进 worker、主包不再链 GPL）、**S8**、**S9**、**S10**、**S11**、**S12**、**S13**、**S14**、**S15**、**K2**、**K3** 与 **K4**，见「已完成」。
天线缩短系数仍是 **D4**，MSK144 / FSK441 仍是原条目，这两条不重复开。

> 串口与外部格式类条目（CAT、旋转器、NanoVNA、KISS、CHIRP、SOTA / POTA 导出）的验收口径
> 统一见 [`docs/domain/hardware-verification.md`](docs/domain/hardware-verification.md)：**单测与假串口通过只算「待验」**，
> 真机跑过并记录型号 / 固件 / 实际现象才算「已验证」。

| 条目 | 可行性 | 阻塞点 / 下一步 |
| --- | --- | --- |
| **S9 设计数据可落地性收尾** | 高 | P0（设计修正）、P1（14 个目标页提升为页面级）与 P2 的 L1–L5、L7（成就时间戳 / CW 成就 / 卡片 S 级 / 练习计时与正确率 / DXCC 详情）已完成；P3 的 B1（30 天通量历史）、B2（spot RST）与 B4（PSKR 扇区覆盖）已上线，B5 已接太阳通量与 PSKR 覆盖卡。B3（24h 计数）决定不做（缺持久历史）。L6 已完成（A/B/C1 分档 + C2 工作台），L8 默认不做。下一步按 [`docs/design/modern/s9-console-data-todo.md`](docs/design/modern/s9-console-data-todo.md) 收尾 P3/P4。完成后按本文约定移入「已完成」 |
| **D7 FT8 远征 / 竞赛报文解析** | 中 | CRC 已通过的 DXpedition（Fox / Hound）、EU VHF、Field Day、RTTY Roundup、WWROF 在 `crates/ft8` 里只计数、不拆字段（`recording.rs` 的 `unsupported`）。标准呼号、自由文本、遥测已能解析。**位表禁止对着 WSJT-X 源码抄**（GPL，解码器是从 MIT 的 ft8_lib 转写的，ft8_lib 没有这些类型）。找不到可引用的非 GPL 位表就保持只计数。通话练习不依赖这条，见 K2 |
| **V1 跨内核冒烟：只剩 Firefox** | 中 | 用例与 project 已写好：`e2e/tests/cross_browser.spec.ts`，`E2E_CROSS=1` 才启用。**WebKit（webkit-2370）2 个用例全过**（核心页面能开、无未捕获异常、三维图落到 SVG 或 WebGL2 渲染器）；原先写的「缓存版本不匹配、需要 install」已不成立 —— 缓存里的 firefox-1555 / webkit-2370 正是当前 Playwright 要的。**Firefox 起不来**：连 Playwright 之外直接 `firefox --headless -profile <目录>` 都报 `Could not find profile folder`，是这台机器的环境问题，换终端 / 换机器再跑；跑过之前 Firefox **仍是零验证**（Web Serial 在 Firefox 上本就不存在，页面应降级而不是报错） |
| **S5 噪声本底的绝对口径** | 中 | 相对比较已上线（见「已完成」）：10% 分位本底 + 占用率 + 同标签前后差。仍未做的是把相对值标成绝对噪声温度。**阻塞点与 P.372 无关**：P.372 的 `Fa` 是「天线端子处相对 kT0b 的 dB」，而这里量的是声卡 / 麦克风输入的 dBFS —— 声卡增益与校准未知，中间差着一个没法测的常数，换算出来的 dBm 是假的（页面因此不给 dBm）。要做就得让用户先用已知信号源标定一次，那是另一个功能。P.372 的中位数现在已内置（台站链路预算里），可以拿来**对照**这里量到的相对值，但不能据此换算 |
| **D4 天线缩短系数 / 直径修正** | 中 | 天线长度计算器现在只有一档「×0.95」式系数；补线径与离地高度的 K 因子修正。ATU 覆盖综合那一半已做完（见「已完成」）。阻塞：K 因子需要 ARRL Antenna Book 表或 EZNEC 结果对拍，不能凭印象给数 |
| SatNOGS 转发器库：FM 卫星与 digipeater | 中 | 已有：线性转发器 JO-97 / TO-108，FM 预置 ISS / SO-50 / AO-91 / AO-123（见「已完成」）；digipeater 一条没有。**入库准则**：每颗候选都要有 IARU / AMSAT / 运营方页面当第二来源（SatNOGS 的 FM 条目引用栏参差、大量 `CITATION NEEDED`），并用 `curl` 核对 Celestrak 业余组（`gp.php?GROUP=amateur&FORMAT=tle`）里 TLE 在位，否则页面会「选了却算不出」；SatNOGS 标「在轨」不等于有地心轨道根数（FO-82 是日心轨道，TLE 接口返回空）；FM 预置还要与 `satellites.rs` 的人工表逐条对照（单测强制）、补中文条目与 en / es 译文。**已评估不收**：AO-27（SatNOGS 436.795 与 AMSAT 页 436.797 MHz 不一致）、LilacSat-2 / CAS-3H（SatNOGS 的 FM 条目已标「不活动」，IARU 写的频率却不同）、PO-101（频率一致但 AMSAT 状态页近一周零报告）、AO-85 / AO-95 / AO-92 / IO-86（不在 Celestrak 业余组或 SatNOGS 不再标活跃）；ISS 的 145.825 MHz APRS digipeater 在 SatNOGS 里是 2019 年的旧条目、实际由 ARISS 间歇开启，预置成常驻会误导。SatNOGS DB 是 CC BY-SA 4.0，页面已写明出处与取回日期。**重开条件**：出现新的 FM 星，或 PO-101 / CAS-3H 恢复规律开机并取到一致的频率 |
| LRPT：M2-3 / M2-4 的 OQPSK 真实录音 | 中 | M2（QPSK）已在真实录音上出图（`crates/lrpt/tests/real_iq.rs`；录音不进仓库，用 `LRPT_REAL_IQ` 给路径）。现役的 M2-3 / M2-4 是 OQPSK，定时与载波环路要按 I/Q 半符号错位改写；**缺一段真实 OQPSK 基带**（SatNOGS 只存 48 kHz 音频与解好的图片） |
| LRPT：M2-2（80k）真实录音对拍 | 中 | 重同步、去交织、差分链路已有往返测试；缺真实 80k 录音 |
| LRPT：软判决 Viterbi | 中 | 弱信号的增益项；现有真实样本硬判决已 99.8% 帧通过，看不出收益，有更弱的样本再做 |
| 卫星联动：双 VFO 卫星模式 / 跟随旋钮 / 真机验证 | 中 | 上行写入、线性转发器、自定义通带与旋转器自动跟踪已完成（见「已完成」）。**仍未做**：① **卫星模式**（IC-9700 / IC-705 / FT-991A 的主 / 副 VFO 各管一个波段）——各机型 CAT 语义不同（Hamlib 里 IC-7600/7610/7800/785x 的 `25` 命令是 Main/Sub 而非选中 / 未选中，FT-991A 的 `FR`/`FT` 也不是 Kenwood 含义），没有真机逐款验证就上线等于没测；② **线性转发器跟随电台旋钮**——现在是页面持有调谐点、转旋钮会触发「手动改频即停」，要反过来得把回读频率同时当输入和输出，而回读最多有 3 次轮询的延迟，发射会滞后于旋钮；③ **真机验证**——上行写入（FB / `25 01` 在各机型的实际行为、分频设置、电台忙时的回应）与旋转器（GS-232 在各控制器上的应答格式、速度、限位、过顶走哪条路）**一次都没实测过**，只有假串口。逐项验收步骤与记录项见 [`docs/domain/hardware-verification.md`](docs/domain/hardware-verification.md) A1–A6 / B1–B4 |
| NanoVNA 串口实机验证 | 中 | 协议解析有单测、`.s1p` 入口有 e2e；串口收发需要真实仪器（与 KISS TNC 同一边界）。验收步骤与记录项见 [`docs/domain/hardware-verification.md`](docs/domain/hardware-verification.md) C1 / C2 |
| 按路由拆分 wasm | 低 | **2026-11-08 已做完三步测量并裁定不立项**：crate 级归因显示非本仓库的框架地板 4,733,302 B 占带符号构建的浅层字节 **56%**，与路由无关；删减实验里摘掉 179 条路由只留外壳，br 2,126,177 → 819,239（**−61.5%**，这只是收益上限），平均每页 7.3 KB br、最贵的 `/nec` 只有 3.8%。A 方案（多 wasm 模块）拿不到上限 —— Leptos CSR 模块间不能共享运行时，每拆一页都要连框架副本一起打。真要拆还要换掉 Trunk 的 rust 流水线（拆分插在 cargo 与 `wasm-bindgen` 之间）、补 chunk 内容哈希、`perf-budget.json` 增加 chunk 与总量项。**重开条件**：主包涨到 2.6 MB 以上且首屏 LCP 被带宽卡住，那时先做 SSR / 岛屿。数字与命令见 [`docs/engineering/performance.md`](docs/engineering/performance.md) §5.4 |
| MSK144 / FSK441 解码 | 低 | 2026-11-28 核实后从「中」降级：两者都缺**非 GPL 的验证依据**，按建设原则 6「能验证才上」与 D7 的判例（「找不到可引用的非 GPL 位表就保持只计数」）保持不收录，不对着 WSJT-X 源码转写。**MSK144**：现版是 WSJT-X 2.0 起的 77-bit 协议，与 QEX 2017 论文描述的 72-bit 旧格式不向后兼容（照论文实现解不了今天的信号）；LDPC(128,90) 生成矩阵、CRC-13 多项式、两个 8-bit 同步字位模式只在 GPLv3 源码里，QEX 原文自己把矩阵定义指向 "open source code"；FT4 / FT8 有 QEX 2020 第 9 节的公有领域协议资源包，MSK144 没有对应奉献；找到的 msk144rs / mfsk-core / MSHV / msk144decoder 全是 GPL-3.0，非 GPL 实现与对拍向量为零。**重开条件**：作者把 MSK144 协议资源像 FT4 / FT8 那样置入公有领域，或项目批准「GPL-3.0-only crate + 独立 worker + 许可边界门禁」的既有隔离方案（后者与本条「自实现避开 WSJT GPL」的前提冲突，只作备选）。**FSK441**：字符→音调完整表在 K1JT 2001 规范、WSJT6 用户指南附录 A、ARRL Handbook 表 16.7 三个来源公开，是唯一能 clean-room 写出来的部分；但协议无 FEC / CRC，没有客观正确性判据，必须靠外部 oracle；WSJT-X 2.7 的模式清单已无 FSK441，现役 oracle 只剩 GPL 的 WSJT classic / MSHV 与闭源 MSRX；SigidWiki 的 Burst / TX 两个样本许可未确认、未入库，也没找到许可明确的 FSK441 数据集（Zenodo 的 CC BY 4.0 流星散射集只有 MSK144 / FT8）。**下一步**：先取得一份「许可明确 + 带标准答案」的真实录音（自录，或向上传者确认授权），用外部黑盒 oracle 建立 golden decode；在此之前最多做「只检测不解调」——2000 baud、1000 / 2000 Hz、72 ms 帧，以及 882 / 1323 / 1764 / 2205 Hz、441 Bd 这些数值都公开，合成信号即可验证，不碰任何 GPL 常数。 |
| 天线补充专题的剩余项 | 中 | 页面已上线（见「已完成」）。**还没做的**：①（LPDA 的 NEC 模型已做，见「已完成」的「NEC 传输线：交叉线 / 同段并联」）；②垂直天线的**数值**专题（地网根数 × 土壤电导率 → 效率）：需要 Sommerfeld 地面或实测数据才有可信数字，现在只给了自由空间 / 理想地 / 反射系数近似下核对过的几个点，其余写成定性；③LPDA 增益与 σ、τ 的关系（Carrel 的曲线图没有可程序化引用的数据，没抄）；④ARRL Antenna Book 本身没能取到（原条目写的来源），页面改用 Carrel 1961、47 CFR §73.189、IEEE Std 145、ARRL《QST》1996 年 11 月 Lab Notes 与 necpp 自核 |
| RTL-SDR（WebUSB）实时接收 | 低 | 仅 Chromium 且依赖硬件，自动化只能覆盖协议层；能力与 `/sdr-waterfall`（麦克风 / WAV）重叠，净收益低 |
| 自建社区 | 低 | `/community` 目前只做外链聚合；自建需要账号与内容审核体系，与「隐私优先」「零后端运维」冲突，需先想清楚形态 |

---

## 刻意不做与设计边界

提新需求前先看这里，避免重复讨论。

### 已实现功能刻意留下的边界

- **考试**：计算题变体不进模拟考试、不进统计 / 错题本 / 收藏（机考只用官方原题，变体 id 以 `variant-` 开头与官方内容指纹隔离）；机考仿真允许续考、不硬锁全屏，并在规则演练里如实写明与真实考场的差异。
- **法规**：条文原文照录、不译不缩写；《频率划分规定》是划分表不是条文，业余相关部分已结构化在 `bands.rs` / `bandplan.rs`，不整本照录；解析里引用到本库未收录的法律或不存在的条号时不加链接。
- **LoTW**：不调用也不打包 TQSL —— 证书与签名必须在用户本机完成，本站只做导出、指引与状态回写。
- **数据来源**：器材库不写具体售价（只给档位）；没有可引用来源的规格（灵敏度、接口、功耗、重量）留空；接收机实测只收录原表测过的机型，其余显示「未收录」；DIY 项目的 BOM 不指定型号、资料链接只给长期稳定的出处。
- **山峰 / 公园字段**：`my_sota_ref` / `my_pota_ref` 是**本台**所在的（ADIF `MY_SOTA_REF` / `MY_POTA_REF`），`contact_sota_ref` / `contact_pota_ref` 是**对方**的（`SOTA_REF` / `POTA_REF`，S2S / P2P）；地图、编号查询、野外激活导出与 CSV 的 SOTA / POTA 两列只看前者。旧存档 / 旧备份里的 `sota_ref` / `pota_ref` 一律读成「我的」（`serde alias`，与它们在旧版里的实际用法一致，不迁移数据）。**旧版本导出的 ADIF 文件**把「我的」写成了 `SOTA_REF` / `POTA_REF`，现在重新导入会被读成「对方的」—— 文件里没有可靠的版本标记能区分，不猜；要保留请用备份 JSON，或导入后在表单里改。
- **日志修正**：一键修正只做不会错的三件事（按频率回填波段、本地时改 UTC、合并重复）；缺网格不拿实体中心去补，那等于往日志里掺假数据。
- **统计范围**：成就墙、学习进度（个人里程碑）与 SOTA / POTA 地图、稀有实体追踪（只看「做过没有」）按全部日志计算，不接统计范围。
- **NEC**：`.nec` 的 `TL` 两端非零并联导纳（`F3`–`F6`）本求解器不支持，导入时整卡跳过并说明原因，不只解析一半（交叉线 = 负 `Z0` 已支持）；导线端点上的端口导出时会移到端段段心（NEC 格式本身的表达限制）。
- **VNA 读数**：页面不做校准，显示的就是仪器给出的数。
- **LRPT**：Meteor 不用 CCSDS 双基底（SatDump 的 Meteor 解码同样不做）；M2 不做差分译码。
- **解码器**：DominoEX 的 FEC 与非 FEC 调制听起来一样，无法自动识别，由用户选择。

### 评估后不做的候选

| 条目 | 决定与理由 |
| --- | --- |
| 国内竞赛正式记分模板 | 现有模板覆盖 CQ WW / CQ WPX / ARRL DX / All Asian / JIDX / WAE / IARU HF / 俄罗斯 DX，「其他」用序号交换兜底。CRAC 与省级竞赛的交换信息和乘数写在当年通知里，不稳定。通知文本多年不变、字段能单测钉死之前不进 `CONTESTS` |
| 中继隔离度 / 腔体尺寸计算器 | 没有可免费对拍的 EIA 或厂商原文。定性留在 `/repeater-build`。无线电地平线圆见「已完成」的中继台无线电地平线（S15），不依赖隔离度数字 |
| 晚间网与网频死表 | 频率会过期。需要时写成「去哪查」（与 `/exam-schedule` 同一做法），不收录一份会过期的网频清单 |
| JS8 / Q65 解码 | JS8Call 与 WSJT-X 的参考实现是 GPL，对着源码转写会把 GPL 带进解码器。标准 FT8 报文的通话练习见「未完成」K2；Q65 的操作序列留在 `/eme` 的文字里，不解调 |
| THOR 的软位路径（`softdecodesymbol`） | 白噪声下用同一段加噪音频喂 fldigi 4.2.13 与本仓，本仓不输（THOR16 −13 dB：fldigi 4 / 32 遍，本仓 20 / 32 遍），没有要补的差距；它的软值来自子频点上的载频偏差，本仓的 Goertzel 网格里没有这个量。数字见 `crates/mfsk/reference/fldigi_web/README.md` |
| THOR 前导检测（`THOR_PREAMBLE`） | 两段发射之间隔 3 秒噪声的录音，本仓与 fldigi（默认开着前导检测）解出的正文逐字一致，没有可量出的差距；离线解码没有「实时流里尽快把管线里压着的字符推出来」这个需求 |
| MFSK / THOR 超过半个音调间隔的突然跳频 | 这已经不是漂移：整个音调序号错了一位、边缘音调落到梳外面，要分段重估梳并扩展网格才能救；真实录音里没见过这种发射机行为，不为想象中的场景加复杂度 |
| 实时 foF2 / MUF 地图 | 2026-10-17 核实**没有「许可明确 + 免账号 + 可程序化取数值」的全球数据源**：SWS 的全球 foF2 是图片、无 API、许可未明确；GIRO 需注册 DIDBase 账号；NOAA SWPC 只有美国区域。现有 `/muf`（VOACAP 模型 + HamQSL 实时太阳活动）已覆盖「模型预测」这一半，缺的「实测探测」留待有干净数据源时再补 |
| 蓝牙 CAT（Web Bluetooth） | 仅 Chromium；电台少有原生 BLE CAT，各家 BLE 串口模块服务 UUID 不统一，也无法自动化测试。需要无线时用 BLE 串口桥接到 Web Serial |
| 地磁扰动对 foF2 的定量折减 | IRI 的 STORM 模型有出处，但要 ap 指数的时间序列，HamQSL 的数据不够；维持「K ≥ 4 时提示」 |
| NEC 真实地面（Sommerfeld） | 工作量大且没有参考解，与反射系数近似的差别只有几个百分点 |
| 波段 S 表 / 逐波段更新时间 | `/api/solar` 的 `BandCondition` 只有条件等级（Good / Fair / Poor）与时段，没有 S 表，也没有逐波段时间戳。设计不画；只画条件等级与全局更新时间 |
| DX spot 24 小时计数 | `/api/spots` 只有当前最多 50 条，没有跨请求历史。要做 24h 计数需要服务端持久历史；内存 ring 在重启后归零，会给出误导性的「24h」读数。设计不展示该读数，只展示当前 spot 列表 |
| DX spot 地理点位 | `/api/spots` 没有坐标字段；上游也不提供 spot 的网格。地图按国家 / DXCC 聚合，不猜位置 |
| 考试进行中的分类正确率 / 薄弱项 | 产品规则是交卷前不显示对错；分类结果只在交卷后由 `weak_exam::compare` 生成。设计已移到结果态 |
| SDR 瀑布绝对 dBm | 声卡增益未校准，量到的是 dBFS；换算成 dBm 是假的。产品只做相对底噪比较（见「未完成」S5） |
| SDR 瀑布页的 FT8 解码日志 | 该页只做麦克风 / WAV 的频谱与瀑布，不解码 FT8；解码器在 `/ft8-decode` |
| SNR 预测 / 真实 VOACAP 内核 | 大型 Fortran 代码库，移植与验证成本远超收益 |
| 服务端 `/api/v1/antenna/solve` | 200 段前端求解只要几十到几百毫秒；只有把分段上限提到上千段时才需要 |
| QSL 列表缩略图 | 50 行 × 异步读 + dataURL 常驻内存，开销不值 |
| CSV 导出加操作员列 | 改列数会让已在用的表格错位；需要操作员信息请用 ADIF |
| FCC / Ofcom 题库全文 | 数据授权与翻译质量都没把握；`/exam-comparison` 只给制度对照与官方题库入口 |
| 数字语音 DMR / D-STAR / C4FM 解调 | AMBE 声码器闭源，解到「有话音帧」也出不了声，性价比低；组网 / 对比已由 `/dv-network` 覆盖 |
| POCSAG / DSC / ACARS 解码 | 偏寻呼 / 海事 / 航空，与业余无线电定位关联弱，不做 |
| PACTOR / FreeDV（Codec2）/ M17 解码 | PACTOR 无公开规范；Codec2 声码器的体积与许可在浏览器内都不现实；M17 的参考实现 libm17 是 GPL-3.0，而 4FSK 通道已有 RTTY 可借鉴，收益 / 代价比差。三者的「能不能收」在 `/modern-digital-modes` 里说清即可 |
| 塔架 / 拉线机械强度计算 | EIA-222 一类规范无免费可引数据，算不出可对拍的数；`/antenna-installation` 只给定性与施工要点 |
| Es（突发 E 层）季节预测 / 长期传播气候 | 没有可验证的物理模型，历史统计也没有干净数据源；维持 `/special-prop` 的现象说明 |
| 界面性能微调：`spotlight` 合帧、`spectrum_paint` 按颜色分组 `fillStyle`、`.md-aurora` 去掉 `blur`、`will-change` 常驻 | 2026-11 审查时**没有量到任何卡顿**；这几项都是「可能更快」而非「已知慢」。没有浏览器里的前后对比就不改（盲改动效 / 绘制的风险大于收益）。出现具体的掉帧报告再带着 profile 回来 |
| 合并 `.md-panel table:not(.md-table)` 的两份规则 | 看着像重复，其实不是：一份在 `@layer components` 里服务知识页的**裸表格**（`TableSection`），一份在层外服务计算器里的像素 `Table`（工具类底色压不过层内规则，只能写在层外）。合并会改变层叠结果，收益只是少几十行 CSS |
| 现代风的无障碍小项：进度条 `role`、`exam_clock` 的可访问名与 live region、`skeleton` 的 `role=status`、答题格「已答」状态 | 逐项核对后**不是缺口**：进度条旁边紧挨着文字进度（`第 N / 总数 题`），进度条本身是装饰；倒计时有意不加 `aria-live`（每秒播报会淹没读屏，像素版同一口径，见 `exam_clock.rs` 文件头）；`skeleton` 是 `aria-hidden`，加载态由页面级的 `Loading` 负责播报；答题格的 `aria-label` 已含「标记 / 对 / 错」。真有缺口的是「答题格没有『已答』状态」；2026-11-28 覆盖度审核后已补：`cell_label` 增 `answered` 参数并把 `t("exam.answered")` 写进像素版与 `kit_modern` 两处 `aria-label`，设计板 `F.answerGrid` 同步补 `aria-label="第 N 题 · 已答/当前题/未答"`，视觉通道保持不变 |
| 英文 / 西语文案的标点 / 大小写统一、`rpg.you` 与 quest / stage / mission 术语统一 | 没有用户可见的错误，是风格偏好；三语词条由 `i18n-check` 守着齐全与占位符，不守措辞 |
| 与现有工具重复的孤立计算器 | 52 个已过边际收益；新计算器要么能串进「链路预算向导」这类工作流，要么替掉旧的，否则不加 |
| 弹层遮罩（`SimpleSelect` / `DatePicker` / `TimePicker` 的 `popover::overlay_class()`）改 `Portal` | **实测不需要**：担心的是现代风 `.md-page` 的 `container-type` 会让 `fixed` 后代的包含块变成页面容器。用 `/tools#mode-encoder` 在现代风下滚过 28 000 px 后打开 WSPR 功率下拉，遮罩确实在 `.md-page` 内，但 `getBoundingClientRect` 恰为 `0, 0, 1280, 800`（Chromium 与 WebKit 各测一次，像素风同值）；`/countdown` 的日期 / 时间选择器遮罩在现代风下根本不在 `.md-page` 里。原因是 `container-type` 的 layout containment 已从规范里去掉。**Firefox 未验证**（本机起不来），出现 Firefox 上遮罩只盖住页面容器的报告再改。`fixed` 弹层 / 底栏走 `Portal` 的规则不变，只是不把这三处追溯为缺陷；`docs/ui/modern.md` §3 与 `04-overlay.css` 的旧说法已更正 |

---

## 已完成

一条一项，只留结论与指针；过程与细节见对应模块的文档注释，功能清单见 [`docs/reference/features.md`](docs/reference/features.md)。
**一件事一个家**：做了什么、边界是什么写进功能清单与协议文档；机制与取舍写进代码的文档注释；实测数字与复现命令写进该模块的 `reference/` README；踩坑里可复用的规则进下面的「踩过的坑」。这里不写「试过什么又撤销了」「某一天量到什么」「这一轮多了多少字节」这类过程，那些在 git 历史里。

| 条目 | 位置 | 结论与已知边界 |
| --- | --- | --- |
| 考试中心与学习闭环 | `/map` `/practice` `/exam` `/mistakes` `/cards` `/weekly` | A/B/C 题库、按真实配额抽题的模拟考、错题自适应间隔复习、闪卡 / 听题 / 周报 / 成就 / 报告；计算题变体与薄弱项组卷不进备考状态与历史趋势 |
| 知识库与法规原文 | `/radio-law` 及 100+ 专题 | 两部法规全文照录（不译不缩写）、题目 ↔ 条款双向关联、KaTeX 自托管、学习路径 DAG、正文三语全覆盖；法规原文保持中文 |
| 天线求解与方向图 | `/nec` | 三角基 Galerkin、200 段上限、负载 / 损耗 / 有耗地面 / 传输线 / 三维方向图 / 频带扫描 / `.nec` 互导 / 画布编辑 / 设计存档 / NVIS 覆盖；与 necpp 交叉验证（参照是另一套程序，不是实测），借此修正了两份坏模板 |
| 波形实验室 / Smith 圆图 / 传播矩阵 | `/waveform-lab` `/smith` `/muf` | 四类滤波器原型对 scipy 对拍、阻抗轨迹与 L 型网络自动求解、24 小时 × 波段热力矩阵（简化 VOACAP，无 SNR） |
| 日志闭环与 QSL | `/log` `/qsl-*` | ADIF 3.1、多台站 / 操作员与统计范围、九类体检与三项一键修正、QSL 状态机与卡片设计 / A4 拼版 / 标签打印、多源三向同步；确认报告手动导入，签名不经手 |
| 设备 DIY 与测量误差 | `/gear` `/rig-reviews` `/diy-projects` `/measurement-lab` | 机型库只收原表测过的机型（其余留空）、六轴加权打分；BOM 不指定型号；VNA 页面不做校准 |
| 解码器矩阵与硬件互联 | 9 个 Worker + `/kiss-tnc` `/vna-reader` | RTTY / NAVTEX / Olivia / DominoEX（FEC 三套实现互锁对拍）/ LRPT（合成逐字节对拍 + M2 真实录音出图）等，PSK31 在主线程；串口只覆盖协议层，需真实硬件 |
| 现代风字母解释法页（2026-12-17） | `/phonetic` · `pages/phonetic/{modern,pixel}` · `style/modern/kit/33-phonetic.css` · `core/src/phonetic.rs` | 按 S9 拼读台落地：用法条 + A–M / N–Z 连续拼读册 + 360px 吸顶听辨台（四态状态行 / 2×2 字母键 / 判定带 / 答后焦点与映射；窄屏页头锚点独占第 2 列、<480 内距 12px）；像素风保留旧卡片仅修朗读代表单词；随机出题与音节分段下沉 core（`exam::pick_four_choices` 三页共用），判读状态机抽 `kit_modern::ChoiceDrill`（前缀页共用）。主包 wasm 与样式表预算因此上调（Br +8.0 KiB / +1.3 KiB，薄视图 + 纯 CSS，拆不进 Worker；原因见 [`docs/engineering/performance.md`](docs/engineering/performance.md) §5.2） |
| 现代风 RST 信号报告页（2026-12-18） | `/rst` · `pages/rst/{modern,pixel}` · `style/modern/kit/{34-step-meter,35-judge,36-rst}.css` · `core/src/rst.rs` | 按 S9 三通道判读台落地：页头派生计数 + 5 项吸顶通道索引 + 报告结构（599 数字位 / 试听 S9 / 三条常用报告）+ R 5 格横条 / S 9 柱 · T 9 点双列 + 判读练习（听辨 9 键 S 表 + 23 代码 4 选 1 测验；判定带 / 计分行 / 答后焦点与三态，窄屏索引横滑、S 键 3×3）；像素风保留旧卡片；两套皮肤共用抽题、音量与音频失败处理。新增通用 `kit_modern::{ModernStepMeter, ModernJudgeFeedback, ModernJudgeScores}`。[审核修复追踪](docs/design/modern/s9-rst-page-redesign.md)见 §9，[体积与预算](docs/engineering/performance.md)见 §5.2 |
| 现代风 CW 操作页（2026-12-18） | `/cw-operating` · `pages/cw_op/{modern,pixel}` · `style/modern/kit/40-cw.css` · `core/src/cw_op.rs` | 按 S9 通联四拍落地：页头（共享网格底座 + 派生 `10 缩语 · 4 要点 · 4 阶段` + 8 根键控包络）+ 四拍面板（01 发前 `QRL?` / 02 呼叫 `CQ·DE` / 03 交替 `K·BK·R·RST` / 04 收尾 `73·88·SK`；阶段栏 156px · 要点卡 · 缩语两列；<1024 叠右栏、<720 单列、<480 标题 24px）；像素风保留旧表格；10 条缩语与 4 条要点仍来自 core 常量，`meaning_of` 下沉 core，页面层 `PHASES` 由单测锁定覆盖与四拍 / 要点顺序。审核修复：章节尺规则统一排除 `.md-panel`（删三份层外复位）、CW 与莫尔斯共享页头底座、清理重复样式与静默回退、补齐 e2e 三语计数 / `aria-label` / 阶段短标签 10px。主包 wasm 与样式表预算随莫尔斯 / CW 两页一起上调（原因见 [体积与预算](docs/engineering/performance.md) §5.2）；[审核与修复追踪](docs/design/modern/s9-cw-operating-page-redesign.md)见 §11 |
| 现代风 A/B/C 类操作证权限页（2026-12-18） | `/license-classes` · `pages/license_classes/{modern,pixel.rs}` · `style/modern/kit/43-license-classes.css` · `core/src/license_classes.rs` | S9 操作证阶梯、30MHz 覆盖尺、6×3 权限矩阵和备考要点；像素风保留旧四列表。见[设计说明与审核追踪](docs/design/modern/s9-license-classes-page-redesign.md) §10、[体积与预算](docs/engineering/performance.md) §5.2。法规口径修正另见 LIC-01 至 LIC-03。 |
| 现代风法规原文库页（2026-12-18） | `/radio-law` · `pages/radio_law/{modern,pixel.rs}` · `style/modern/kit/44-radio-law.css` · `core/src/radio_law.rs` | S9 法典卷宗：双卷书脊 + 280px 吸顶目录（`<1024` 两列 / `<720` 单列）+ 两卷卷头与题目索引 + 16 章 143 条逐字照录（条号沟槽 / 窄屏行内）+ 12 条映射 22 处引用（完整题干 + 知识点 + 专项练习）+ 溯源；计数与章节统计下沉 `radio_law::{law_summary, chapter_summaries, library_summary}`；像素风保留旧两张长卡。见[设计说明与落地记录](docs/design/modern/s9-radio-law-page-redesign.md) §10、[复审与修复追踪](docs/design/modern/s9-radio-law-page-redesign.md) §12、[体积与预算](docs/engineering/performance.md) §5.2 |
| 现代风模拟模式页（2026-12-19） | `/analog-modes` · `pages/analog_modes/{modern,pixel.rs}` · `style/modern/kit/45-analog-modes.css` · `core/src/analog_modes.rs` | S9 模式台：页头 5 行带宽谱 + 共用 100Hz–30kHz 对数带宽尺的模式机架（5 条模式 × 7 字段、序号沟槽 / 带宽读数 / 说明 14px 与特点·用途两列 / `<720` 单列）+ 10MHz 分界双泳道边带惯例（特殊波段整行 + 适用范围）+ 模拟 vs 数字波形卡；`bandwidth_marks` / `bandwidth_pos` / `sideband_bands` 下沉 core（范围横条、典型值刻度、双档双刻度与波段 chips 均由原文派生）；像素风保留旧 6 列表与两张清单卡。主包 wasm 与样式表预算因此上调（纯 CSS + 薄视图层，拆不进 Worker；原因见 [体积与预算](docs/engineering/performance.md) §5.2）。见[设计说明](docs/design/modern/s9-analog-modes-page-redesign.md) §10 落地记录、§11–§12 审核与修复追踪 |
| 现代风业余电视页（2026-12-19） | `/atv` · `pages/atv/{modern,pixel.rs}` · `style/modern/kit/46-atv.css` | S9 图像台：页头（眉标 / 等宽后缀 + 派生 `3 形态 · 2 维度 · 4 条要点` + 三形态索引 + 258×162 测试卡监视器，`<1024` 监视器收起）+ 3 张 16:9 形态屏卡（ATV 运动 / SSTV 静止 / DATV 数字式）+ 带宽·码率（ATV 宽条 / SSTV 窄条 / DATV 降码率三步）与频段四站梯两把尺 + 开台清单 4 条；`ATV_CONCEPTS` / `ATV_TIPS` 逐字照录，形态标签、占宽条、压缩三步与频率梯是页面层呈现派生；像素风保留旧概念与要点两张清单卡。仅上调主包 wasm 预算，样式表上限不变，见[体积与预算](docs/engineering/performance.md) §5.2。见[设计说明](docs/design/modern/s9-atv-page-redesign.md) §10 落地记录、§11 审核与修复追踪 |
| 现代风现代数字模式页（2026-12-19） | `/modern-digital-modes` · `pages/modern_digital_modes/{modern,pixel.rs}` · `style/modern/kit/47-modern-digital-modes.css` · `core/src/modern_digital_modes.rs` | S9 数字链路台：页头用途分流（分路条 + 三行用途 / 底座 + 开源 / 闭源总览）+ 50Hz–20kHz 共用 9 刻度对数带宽尺 + 数据 / 邮件与数字语音两路 5 条模式卡（类型 / 许可徽标、248/210px 读数、10px 轨道 1 / 2 个刻度、概念与开源用途两列）+ 共用底座两张卡（Codec2 / ARQ + 供给 chips）+ 要点 5 条；`bandwidth_marks` / `bandwidth_pos` / `BANDWIDTH_TICKS` / `mode_kind` / `mode_group` / `license_profile` / `foundations` 下沉 core（用途分路、徽标、刻度、底座供给与要点标签均由原文派生）；像素风保留旧概念 / 对比表 / 要点清单。主包 wasm 与样式表预算因此上调（纯 CSS + 薄视图层，拆不进 Worker；原因见 [体积与预算](docs/engineering/performance.md) §5.2）。见[设计说明](docs/design/modern/s9-modern-digital-modes-page-redesign.md) §10 落地记录、§11 验收与修复追踪 |
| 现代风数字模式页（2026-12-19） | `/modes` · `pages/modes/{modern,pixel.rs}` · `style/modern/kit/48-modes.css` · `core/src/modes.rs` | S9 模式图谱：页头类型分族（5 / 14 拆分条 + 7 类计数 + 数值带宽范围 `6 Hz — 12.5 kHz`）+ 5Hz–20kHz 共用 4 刻度对数带宽尺 + 语音 5 / 数据 14 两族 19 条模式行（序号沟槽 / 身份带 / 224/188px 带宽读数 / 13px 说明 / 10px 轨道；数值刻度与 4 条文字读数基线）+ 7 张按用途选模式索引卡（派生模式 chips）；`bandwidth_marks` / `bandwidth_pos` / `BANDWIDTH_TICKS` / `format_hz` / `bandwidth_range` / `mode_family` / `family_rows` / `kind_counts` / `usage_modes` 下沉 core（分族、类型计数、范围、刻度与 chips 均由原文派生）；像素风保留旧四列表与用途清单。见[设计说明与落地记录](docs/design/modern/s9-modes-page-redesign.md) §10、审核与修复追踪见 §11–§12、[体积与预算](docs/engineering/performance.md) §5.2 |
| 现代风调制理论页（2026-12-19） | `/modulation` · `pages/modulation_theory/{modern,pixel.rs}` · `style/modern/kit/49-modulation-theory.css` | S9 调制台：页头（眉标 / 等宽后缀 + 派生 `6 概念 · 4 方式 · 4 带宽 · 4 效应 · 4 检波 · 4 要点` + 300px 载波监看 A / f / φ 与深度刻度）→ 调制链 6 概念按 2 输入 → 1 调制 → 2 输出 + 1 尺度就位 → 调制方式按幅度 / 频率 / 相位分 3 组（4 行名称 / 关键参数 / 波形或 DSB·SSB 频谱 / 说明）→ 带宽与频谱 4 条公式 + 频谱布局 + 图例 → FM 四效应 2×2 方向图卡 → 检波 4 行动作图标 + 适用 + 原理 → 要点 4 条；`MOD_CONCEPTS` / `MOD_SCHEMES` / `MOD_BANDWIDTH` / `FM_EFFECTS` / `DEMOD_METHODS` / `MOD_TIPS` 逐字照录；参数分组、调制链角色、频谱、FM 图与检波图标为页面层呈现派生，方式名称解析、缩写拼接与 6 条波形点串下沉 `core/src/modulation_theory/{mod,wave}.rs`；像素风保留旧 6 区块。主包 wasm 与样式表预算因此上调（首版 2,940,000 → 2,953,000 B、98,000 → 100,000 B，整改轮仅更新基线；纯 CSS + 薄视图层，拆不进 Worker；原因见 [体积与预算](docs/engineering/performance.md) §5.2）。见[设计说明与落地记录](docs/design/modern/s9-modulation-theory-page-redesign.md) §10、审核与修复追踪见 §11 |
| 现代风 LoRa / Meshtastic / AREDN 页（2026-12-19） | `/lora` · `pages/lora/{modern,pixel.rs}` · `style/modern/kit/51-lora.css` · `core/src/lora_knowledge.rs` + `core/src/lora_knowledge/glyph.rs` | S9 数据网身份梯：页头（眉标 / 等宽后缀 + 派生计数 + 320px 身份梯）→ 身份三读（LoRa / Meshtastic / AREDN）→ 调制台（SF / BW / CR 三旋钮 + 125 kHz 示例阶梯与低速率优化）→ 频段与法律身份（嵌套 ISM 的频段尺 + 4 张执照卡）→ 要点 5 条；`LORA_CONCEPTS` / `LORA_PARAMS` / `LORA_COMPLIANCE` / `LORA_TIPS` 逐字照录；身份 / 旋钮 / SF 阶梯 / 带宽两端 / 编码率 / 执照分组 / ISM 子段位置与 chirp 点串下沉 core；三页共用 `ModernPanelFoot` 和 `ModernTipsPanel`；像素风保留旧 4 区块。见[设计说明与落地记录](docs/design/modern/s9-lora-page-redesign.md) §10、[审核与修复跟踪](docs/design/modern/s9-lora-page-redesign.md#102-第二轮审核与修复跟踪)、[体积与预算](docs/engineering/performance.md) §5.2 |
| 现代风数字通信原理页（2026-12-19） | `/digital-comms` · `pages/digital_comms/{modern,pixel.rs}` · `style/modern/kit/50-digital-comms.css` · `core/src/digital_comms.rs` + `core/src/digital_comms/glyph.rs` | S9 数字链路台：页头（眉标 / 等宽后缀 + 派生 `8 概念 · 7 方式 · 5 公式 · 7 编码 · 5 弱信号 · 6 链路 · 5 要点` + 320px 星座监看 BPSK / QPSK / 16QAM 与两条关系）→ 概念对读 4 组（8 概念配成比特↔符号 / 波特率↔比特率 / Eb/N0↔星座 / ISI↔香农）→ 调制阶梯四档（1→4 bit，7 方式含星座 / ASK / 双音示意）→ 公式尺 5 条（香农通栏 + 2×2 方向图）→ 编码谱系三族（检错 2 / 纠错 4 / 抗突发 1，9 格编码块）→ 弱信号协议两组（短帧 3 / 长积分 2）→ 数字链路发端 4 → 无线信道 → 收端 2 → 要点 5 条；`DIGITAL_CONCEPTS` / `DIGITAL_SCHEMES` / `DIGITAL_FORMULAS` / `CHANNEL_CODING` / `WEAK_SIGNAL_PROTOCOLS` / `DIGITAL_STEPS` / `DIGITAL_TIPS` 逐字照录，配对 / 分组 / 图形与标签为呈现派生；`CONCEPT_PAIRS` / `Scheme` / `SCHEME_TIERS` / `FormulaKind` / `CodingFamily` / `WeakGroup` / `ChainSide` 与星座 / 波形点串下沉 core，双语术语与源名拆分下沉 `core/src/text.rs`，术语渲染与调制理论共用 `kit_modern::ModernTermName`；像素风保留旧 7 区块。主包 wasm 与样式表预算因此上调（wasm 2,953,000 → 2,965,000 B、样式表 100,000 → 102,000 B；纯 CSS + 薄视图层，拆不进 Worker；原因见 [体积与预算](docs/engineering/performance.md) §5.2）。见[设计说明与落地记录](docs/design/modern/s9-digital-comms-page-redesign.md) §10、[审核与修复跟踪](docs/design/modern/s9-digital-comms-page-redesign.md#101-产品审核与修复跟踪) |
| 现代风测量实验室页（2026-12-28） | `/measurement-lab` · `pages/measurement_lab/{modern,pixel.rs}` · `style/modern/kit/98-measurement-lab.css` · `core/src/{meters,page_head_svg}.rs` | 按 S9 误差实验台落地：页头实验台（TX → 驻波表 → 馈线 → 天线，`mlab_bench_geometry`）+ 4 项读数 + 01 馈线台（损耗尺 `ui::Slider` / 读句 / 三档刻度注记 / 掩盖曲线 / 方向性下限尺）+ 02 校准台（`ChipGroup` S-O-L-T 轨道 / 标准件卡 / 分步说明 / 下一步）+ 03 陷阱手册（5 行，`**匹配**` 粗体）；像素风保留旧版三块卡。新增 87 个 `md-mlab-*` 类与 61 条三语 `knowledge.mlab-*` 词条；样式表预算 161,000 → 164,000 B、主包 wasm 上限 3,380,000 → 3,400,000 B（薄视图层 + 纯 CSS + core 静态派生，拆不进 Worker；原因见 `docs/engineering/performance.md` §5.2）；占位 20rem / 28rem 见 §2；[设计记录与审核](docs/design/modern/s9-measurement-lab-page-redesign.md) 见 §10–§12 |
| 现代风 NTS Radiogram / ICS-213 报文页（2026-12-30） | `/radiogram` · `pages/radiogram/{modern,pixel.rs}` · `style/modern/kit/110-radiogram.css` · `core/src/radiogram_knowledge.rs` | 按 S9 报文台（MESSAGE DESK）落地：页头（眉标 / 等宽后缀 `应急通信 / EMCOMM` + 6 组派生计数 + 副标题「两种应急报文的格式与读法」+ 生成器出口 + 样例报头）+ 6 项吸顶报文索引（2s 跳转高亮 / 焦点移交 / 不写 URL）+ 两种格式（NTS / ICS-213 + 不互通轴）+ NTS 报文结构（4 区段样板 + 检查读数带 7 / 算式 / 三条规则 / 两条要点）+ 报头字段（8 张三态卡 + 5 / 1 / 2 图例）+ 优先级（4 档 + 4 格尺）+ 处理指令 HX（7 张投递条）+ ICS-213 字段（纸面表单 8 格 + 生成器出口），03–06 各包 `Deferred`（占位 18rem / 23rem / 11.5rem / 43rem）。像素风保留旧版核心概念 + 报头表 + 优先级表 + HX + ICS-213 + 要点。新增 101 个 `md-rg-*` 类与 84 条三语 `knowledge.rg-*` 词条；core 新增报头三态 / 优先级 / 格式 / ICS-213 / 区段 / 样例分组元数据与 `sample_radiogram`（`NtsRadiogram::format` / `check` 派生样例报头与检查 7）及 4 条单测；样式表预算 176,000 → 180,000 B（wasm 上限 3,498,000 B 不变；纯 CSS + 薄视图层，拆不进 Worker，原因见 [`docs/engineering/performance.md`](docs/engineering/performance.md) §5.2）；占位见 `docs/engineering/performance.md` §2；[设计记录与自查](docs/design/modern/s9-radiogram-page-redesign.md#landing) 与[审核追踪](docs/design/modern/s9-radiogram-page-redesign.md#refactory-review) 见 §10–§13 |
| 现代风测量仪表页（2026-12-28） | `/meters` · `pages/meters/{modern,pixel.rs}` · `style/modern/kit/99-meters.css` · `core/src/meters.rs` | 按 S9 仪表台落地：页头（眉标 / 等宽后缀 + 派生 `9 台仪表 · 17 项测量对象 · 3 族 · 27 段文字` + 三步读法索引 + 范围说明 + 380px 三族九槽仪表台）+ 4 项读数 + 01 台面（说明 + 四项图例 + A 电与场 2 / B 功率与匹配 4 / C 波形与频谱 3 三族段，九张表面示意卡按 `viewBox` 160×96 固定比例锁盒）+ 02 选表盘（三列 5 / 7 / 5 共 17 项「量 → 表」，`Deferred` 占位 21rem）；像素风保留旧版常用仪表 9 行三列表。新增 80 个 `md-mtr-*` 类与 29 条三语 `knowledge.mtr-*` 词条；core 新增 `METER_FAMILIES` / `METER_META` / 17 项拆分与短名派生及单测；设计板同步图例等宽网格并重生成 press 快照；占位见 `docs/engineering/performance.md` §2；[设计记录与审核](docs/design/modern/s9-meters-page-redesign.md#landing) 见 §11–§15 |
| 现代风电源与电池页（2026-12-28） | `/power` · `pages/power/{modern,pixel.rs}` · `style/modern/kit/100-power.css` · `core/src/power.rs` | 按 S9 直流供电台落地：页头（眉标 / 等宽后缀 + 派生 `5 电池 · 6 要点 · 21 段文字` + 四步读法索引 + 340px 13.8V 母线屏）+ 4 项读数 + 01 电池柜（2 组 5 卡 + 0–4V 电压尺）+ 02 母线台（三节点单线图 + 2 条口径）+ 03 安全红线（2 条）+ 04 应急与存放（4 件套 + 3 条，`Deferred` 占位 14.5rem / 10.5rem / 14.5rem）；像素风保留旧版电池表与要点清单。新增 74 个 `md-pw-*` 类与 68 条三语 `knowledge.pw-*` 词条；共享读数带新增 `BandReading::live`；core 新增分组 / 电池元数据 / 电压尺百分比 / 母线 / 红线 / 应急摘词与单测；设计板同步窄屏读法并重生成 press 快照；占位见 `docs/engineering/performance.md` §2；[设计记录与自查](docs/design/modern/s9-power-page-redesign.md#landing) 见 §11–§12，[产品审核与修复跟踪](docs/design/modern/s9-power-page-redesign.md#review-tracking) 见 §13 |
| 现代风电源供应页（2026-12-28） | `/power-supply` · `pages/power_supply/{modern,pixel.rs}` · `style/modern/kit/101-power-supply.css` · `core/src/power_supply.rs` | 按 S9 直流供电台落地：页头（眉标 / 等宽后缀 + 派生 `3 类电源 · 4 个概念 · 4 条要点 · 21 段文字` + 三步读法索引 + 320px 13.8V 母线示意）+ 4 项读数 + 01 电源三型（3 张拓扑卡：符号 / 级联链 / 特点分色）+ 02 直流母线（母线脊 + S1–S4 四站 + 四张示意图形）+ 03 选用四查（C1–C4 检查卡，`Deferred` 占位 34rem / 21rem）；像素风保留旧版电源类型表、概念网格与要点清单。新增 81 个 `md-pws-*` 类与 53 条三语 `knowledge.pws-*` 词条；core 新增类型 / 概念 / 检查元数据、级联拆段、特点分色与段数派生及单测；设计板同步纹波迹线（26px 高 + `fit: 'box'` 登记）并重生成 press 快照；占位见 `docs/engineering/performance.md` §2；预算上限上调为 wasm 3,430,000 B / 样式表 167,000 B（原因见 `docs/engineering/performance.md` §5.2）；[设计记录与自查](docs/design/modern/s9-power-supply-page-redesign.md#landing) 见 §10–§11，[产品审核与修复跟踪](docs/design/modern/s9-power-supply-page-redesign.md#refactory-review) 见 §12 |
| 现代风收发信机页（2026-12-28） | `/transceiver` · `pages/transceiver/{modern,pixel.rs}` · `style/modern/kit/102-transceiver.css` · `core/src/transceiver.rs` | 按 S9 收发双链台落地：页头（眉标 / 等宽后缀 + 派生 `6 项接收指标 · 4 个核心概念 · 4 条选购要点 · 30 段文字` + 三步读法索引 + 380px 双链仪：接收 5 站 / 发射 4 站 / 共用天线）+ 4 项读数 + 01 接收指标（6 张行卡 + 动态范围 / IP3 两张关系图）+ 02 概念落点（C1–C4 落点卡）+ 03 选购（4 张决策卡，`Deferred` 占位 25rem / 23.5rem）；像素风保留旧版接收机指标表、概念网格与选购要点。新增 57 个 `md-trx-*` 类与 70 条三语 `knowledge.trx-*` 词条；core 新增指标 / 概念 / 要点元数据、双链仪站点与段数派生及单测；占位见 `docs/engineering/performance.md` §2；[设计记录与自查](docs/design/modern/s9-transceiver-page-redesign.md#landing) 见 §11–§12，[审核与修复跟踪](docs/design/modern/s9-transceiver-page-redesign.md#refactory-review) 见 §13 |
| 现代风接收机关键指标页（2026-12-29） | `/receiver` · `pages/receiver/{modern,pixel.rs}` · `style/modern/kit/103-receiver.css` · `core/src/receiver.rs` | 按 S9 接收机指标台落地：页头（眉标 / 等宽后缀 + 派生 `6 项指标 · 7 条噪声基础 · 4 条改善要点 · 36 段文字` + 三步读法索引 + 范围说明 + 380px 信号窗口）+ 4 项读数 + 01 指标牌（A 核心三项 3 + B 失真与假响应 3，六张关系小图走 `ResponsiveGlyph` 按盒重绘）+ 02 噪声链（N1–N7，N3 / N6 / N7 带 ƒ）+ 03 接收调整（4 张场景卡，`Deferred` 占位 34rem / 24rem）；像素风保留旧版 6 行三列表、噪声定义与改善要点。新增 71 个 `md-rcv-*` 类与 74 条三语 `knowledge.rcv-*` 词条；core 新增指标 / 分组 / 噪声 / 调整元数据与段数派生及 4 条单测；占位见 `docs/engineering/performance.md` §2；[设计记录与自查](docs/design/modern/s9-receiver-specs-page-redesign.md#landing) 见 §10–§11，[审核与修复跟踪](docs/design/modern/s9-receiver-specs-page-redesign.md#refactory-review) 见 §12 |
| 现代风设备评测文章页（2026-12-29） | `/rig-reviews` · `pages/rig_reviews/{modern,pixel.rs}` · `style/modern/kit/104-rig-reviews.css` · `core/src/rig_reviews.rs` | 按 S9 评测档案台（REVIEW DOSSIER）落地：页头（眉标 / 等宽后缀 + 派生 `5 篇 · 4 台有实测 · 1 台未收录 · 3 项指标` + 立场句 + 三条口径 + 三步读法索引 + 范围说明 + 360px 实测覆盖盘）+ 4 项读数 + 00 评测索引（5 行，页内定位不改 URL）+ 01 五份档案（条件在前 / 三格读数 / SOURCE 与 NO DATA / 主观印章 / 04–05 判定条）+ 02 指标名词表（3 条，保留 `glossary-N` 锚点），01 / 02 各包 `Deferred`（占位 208rem / 15rem）；像素风保留旧版页头 + 五张长卡 + 名词表。新增 88 个 `md-rvw-*` 类与 48 条三语 `knowledge.rvw-*` 词条；core 新增 `ReviewCounts` / `review_counts` / `MetricReading` / `metric_reading` / `condition_is_unlisted` 及 3 条单测；预算上限上调为 wasm 3,450,000 B / 样式表 171,000 B（原因见 `docs/engineering/performance.md` §5.2）；占位见 `docs/engineering/performance.md` §2；[设计记录与自查](docs/design/modern/s9-rig-reviews-page-redesign.md#landing) 见 §11–§12 |
| 现代风设备评测与选购页（2026-12-29） | `/gear` · `pages/gear/{modern,pixel.rs,shared.rs,radar.rs,score_row.rs}` · `style/modern/kit/106-gear.css` · `core/src/{gear,gear_score}.rs` | 按 S9 选机决策台（RIG DECISION DESK）落地：页头（眉标 / 等宽后缀 + 5 组派生计数 + 三类数据口径 + 四步读法 + 范围说明 + 380px 机型矩阵）+ 4 项读数 + 01 八张用途卡 + 02 选机台（A 类别 → B 机型瓦片 + 对比顺序托盘 → C 四预设 + 六轴权重条）+ 03 对比台（六轴雷达 + 加权得分 + 三组 12 行参数表 + BEST）+ 04 实测台账（`role=table` 一行一台 × 四项 + 测量条件）+ 05 选购要点；02–05 各包 `Deferred`（占位 32rem / 78rem / 32rem / 17rem）；像素风保留旧版推荐表 + 参数对比卡 + 要点。新增 112 个 `md-gear-*` 类与 88 条三语 `knowledge.gear-*` 词条；core 新增 `GearCounts` / `gear_counts` / `category_counts` / `pick_models` / `default_selection` / `MAX_COMPARE` 与 `Preset::weight` / `max_weight` / `axis_display` / `best_indices` / `radar_values` / `RadarTrace` / `radar_traces` 及 9 条单测；预算上限上调为 wasm 3,475,000 B / 样式表 174,000 B（原因见 `docs/engineering/performance.md` §5.2）；占位见 `docs/engineering/performance.md` §2；[设计记录与自查](docs/design/modern/s9-gear-page-redesign.md#landing) 见 §11–§12，[审核与修复跟踪](docs/design/modern/s9-gear-page-redesign.md#refactory-review) 见 §13 |
| 现代风功率放大器页（2026-12-29） | `/amplifier` · `pages/amplifier/{modern,pixel.rs}` · `style/modern/kit/107-amplifier.css` · `core/src/amplifier.rs` · `core/src/page_head_svg.rs` | 按 S9 末级功放台（FINAL-STAGE BENCH）落地：页头（眉标 / 等宽后缀 + 派生 `5 个核心概念 · 4 条使用要点 · 14 段文字` + 三步读法索引 + 范围说明 + 380px 末级功放台：三站链路 + Q1 比例条 + Q2 压缩曲线与交调柱 + Q3 类别尺）+ 4 项读数 + 01 核心概念（A 放大链 2 + B 线性度与类别 3，C5 宽卡，五张关系图）+ 02 使用要点（四道边界条 + 4 张边界卡，`Deferred` 占位 24rem）；像素风保留旧版核心概念与使用要点。新增 81 个 `md-amp-*` 类与 77 条三语 `knowledge.amp-*` 词条；core 新增概念 / 分组 / 要点 / 链路 / 类别尺元数据与段数派生、`pa_comp_geometry` / `pa_imd_geometry` 及单测；占位见 `docs/engineering/performance.md` §2；[设计记录与自查](docs/design/modern/s9-amplifier-page-redesign.md#landing) 见 §11–§12，[审核与修复跟踪](docs/design/modern/s9-amplifier-page-redesign.md#refactory-review) 见 §13 |
| 现代风微波通信页（2026-12-29） | `/microwave` · `pages/microwave/{modern,pixel.rs}` · `style/modern/kit/108-microwave.css` · `core/src/microwave.rs` · `core/src/page_head_svg.rs` | 按 S9 微波链路台（MICROWAVE LINK BENCH）落地：页头（眉标 / 等宽后缀 + 4 组派生计数 `3 个波段 · 3 个核心概念 · 3 条操作要点 · 18 段文字` + 三步读法索引 + 范围说明 + 360px 点对点链路台：A ⇄ B 两台抛物面 + 窄波束 + AIM，`mw_link_geometry` 按宽重绘、高度封顶 159px）+ 4 项读数（`721–1024` 仍 4 格、`<720` 2 × 2）+ 01 波段梯（8–52 GHz 共用频率尺 3 枚中心频率位置针 + 3 行）+ 02 抛物面链（剖面按宽重绘 `mw_dish_geometry`、高度封顶 300px、`<1024` 铺满面板内容宽 + 三项等宽图例铺满卡片 + 3 条概念卡）+ 03 开台三则（3 张要点卡 + 40 × 36 盒内按 44 × 40 viewBox 等比缩放的字形，02 / 03 各包 `Deferred`，占位 34rem / 14rem）；像素风保留旧版微波频段表 / 核心概念 / 操作要点。新增 85 个 `md-mw-*` 类与 58 条三语 `knowledge.mw-*` 词条；core 新增波段 / 概念 / 要点元数据、频率尺落位函数与段数派生、`mw_link_geometry` 及单测；同步设计板去掉剖面屏 560 限宽、图例铺满与剖面重绘（`responsive-svg.js` 登记 `drawMwDish`）并重建 press 快照；占位见 `docs/engineering/performance.md` §2；[设计记录与自查](docs/design/modern/s9-microwave-page-redesign.md#landing) |
| 现代风车载 / 移动电台页（2026-12-30） | `/mobile` · `pages/mobile/{modern,pixel.rs}` · `style/modern/kit/109-mobile.css` · `core/src/mobile.rs` · `core/src/page_head_svg.rs` | 按 S9 整车安装台（MOBILE INSTALL BAY）落地：页头（眉标 / 等宽后缀 + 4 组派生计数 `4 个核心概念 · 4 条安装要点 · 4 条操作要点 · 20 段文字` + 三步读法索引 `A 认四个词 → B 装四工位 → C 记四条操作` + 范围说明 + 380px 整车安装图：车侧视 + 电源 / 射频 / 接地三条线 + 点火噪声波形 + 5 枚 P/C 标记，`mob_map_geometry` 按宽重绘、高度封顶 201px，标记走 `mob_pin_percent` 随车平移）+ 4 项读数（蓝 / 金 / 绿 / 紫；`721–1024` 仍 4 格、`<720` 2 × 2）+ 01 核心概念（4 张落点卡）+ 02 安装要点（4 张工位卡 + 22 × 18 盒内按 24 × 20 viewBox 等比缩放的 4 枚字形）+ 03 操作要点（4 张规则卡），02 / 03 各包 `Deferred`（占位 25rem / 24rem）；像素风保留旧版核心概念 / 安装要点 / 操作要点。新增 69 个 `md-mob-*` 类与 69 条三语 `knowledge.mob-*` 词条；core 新增概念 / 工位 / 规则 / 标记元数据与段数派生、`mob_map_geometry` / `mob_pin_percent` 及单测；设计板与产品同一几何（`responsive-svg.js` 已登记 `drawMobCar` / `maxH: 201`）；占位见 `docs/engineering/performance.md` §2；[设计记录与自查](docs/design/modern/s9-mobile-page-redesign.md#landing) |
| 现代风通联实务页（2026-12-30） | `/operating` · `pages/operating/{modern,pixel.rs}` · `style/modern/kit/111-operating.css` · `core/src/operating.rs` · `core/src/page_head_svg.rs` | 按 S9 通联工序台（QSO RUN SHEET）落地：页头（眉标 / 等宽后缀 `QSO PRACTICE` + 3 组派生计数 `23 条 · 38 段文字 · 5 道工序` + 导语 + 范围说明 + 348px 工序单 5 行工序与规模、表尾自测 / 相关主题计数）+ 01 四拍流程（4 张阶段卡，第 1 条 CQ 句放进发信屏 TX）+ 02 日志张（7 字段 2 列、第 7 项跨列）+ 03 QSL 卡面（A–D 四格 2 × 2 → 1 列，卡面铺满面板正文）+ 04 中继台（上下行示意按宽重绘 `op_duplex_geometry`、高度封顶 203px + 4 条要点 2 × 2）+ 05 接地四道检查线（雷电红条），02 / 03 与 04 / 05 各成 7fr + 5fr 双栏并各包 `Deferred`（占位 25rem / 30.5rem）；像素风保留旧版五张卡片。新增 80 个 `md-op-*` 类与 41 条三语 `knowledge.op-*` 词条（复用既有计数与标签词条）；core 新增流程 / QSL / 中继 / 接地 / 工序单元数据、条目与段数派生、`op_duplex_geometry` 及单测；设计板同步去掉卡面与中继示意限宽、在 `responsive-svg.js` 登记 `drawOpDuplex` 并重建 press 快照；占位见 `docs/engineering/performance.md` §2；[设计记录与自查](docs/design/modern/s9-operating-page-redesign.md#landing) |
| 现代风卫星通联操作页（2026-12-30） | `/sat-operation` · `pages/sat_operation/{modern,pixel.rs}` · `style/modern/kit/112-sat-operation.css` · `core/src/sat_operation.rs` · `core/src/page_head_svg.rs` | 按 S9 过境通联台（PASS QSO DECK）落地：页头（眉标 `SATELLITE QSO / PASS WINDOW` + 等宽后缀 `SAT OPERATION` + 5 组派生计数 `6 步 · 5 条 · 4 条 · 4 条 · 30 段文字` + 四拍读法索引 + `SCOPE` 范围说明 + 360px 过境窗：AOS → TCA → LOS 弧线 + 4 段相位条，`so_pass_geometry` + `use_svg_width`、高度封顶 176px）→ 航前条（唯一外链 `/satellites`）→ 5 项读数（5 / 3 / 2 列）→ 01 FM 卫星通联步骤（相位条 + 6 张步骤卡，编号取自 core `1.–6.`、标题正文去序号、摘词 chips）→ 02 线性转发器 · 边带倒置（镜像条 `so_mirror_geometry` + `use_svg_size`（210 / 190 / 170 / 140px，`<480` 隐藏图内文字保图例）+ 2 模式卡 + 3 规则卡）→ 03 多普勒补偿（方向屏 `so_doppler_geometry` + `use_svg_size`（220 / 200 / 190px）+ 三站注记 HTML 行 + 4 要点卡）→ 04 通联格式与礼仪（2 × 2 纪律卡 + 字形）；像素风保留旧版四组清单。新增 109 个 `md-so-*` 类、95 条三语 `knowledge.so-*` 词条；core 新增 `SAT_PHASES` / `SAT_STEP_META` / `SAT_INVERT_META` / `SAT_DOPPLER_META` / `SAT_ETIQUETTE_META` / `sat_step_name` / `sat_segment_count` 与 6 条单测、`so_pass_geometry` / `so_mirror_geometry` / `so_doppler_geometry` 与 3 条单测；`Deferred` 占位 44.5rem / 36.5rem / 22rem（[占位实测](docs/engineering/performance.md#deferred-占位高度)）；设计板同步镜像条 / 方向屏重绘与 HTML 注记行（`responsive-svg.js` 登记 `drawSoMirror` / `drawSoDoppler`，press 快照重建）；[落地与审核记录](docs/design/modern/s9-sat-operation-page-redesign.md#landing) 见 §11–§14；主包 wasm 预算上限 3,498,000 → 3,520,000 B（增量为静态速查页薄视图层、core 静态元数据 / 3 个 SVG 几何纯函数与 95 条中文词条，拆不进 Worker；样式表仍在上限内） |
| 现代风国内业余卫星与 409 MHz 对讲机页（2026-12-30） | `/china-ham` · `pages/china_ham/{modern,pixel.rs}` · `style/modern/kit/113-china-ham.css` · `core/src/china_ham.rs` | 按 S9 星地双题台（ORBIT & GROUND）落地：页头（眉标 `OPERATING / CHINA · SATELLITE & 409 MHz` + 等宽后缀 `XW-2 / PMR 409` + 4 组派生计数 `4 概念 · 6 转发器 · 6 维对比 · 4 要点` + 范围说明 + 320px 频段归属梯）→ 01 核心概念（A 太空段 / B 地面段各 2 张概念卡 + 固定比例图示）→ 02 六星转发器台（5 枚制式短标签 + 3 个范围 + 6 行读数卡，`<1024` 3 列卡、`<720` 信标通栏，信标偏移 `−15 kHz`）→ 03 双身份证（20 格信道尺 + 430–440 段条内嵌 `50.4%` / `3%`）+ 6 维对读（设备限制行「不得越界」）→ 04 要点（复用 `ModernTipsPanel`）；像素风保留旧版 4 概念 + 2 张表 + 要点。新增 90 个 `md-chm-*` 类、49 条三语 `knowledge.chm-*` 词条；core 新增 `CHM_CONCEPT_META` / `CHM_TIP_META` / `split_frequency` / `split_satellite_name` / `xw2_*_range` / `beacon_offset_khz` / `format_khz` / `pmr_band_range` / `ham_band_range` / `ham_uplink_inset` / `pmr_channel_count` / `guard_row_index` 与 5 条单测；`Deferred` 占位 24.5rem / 31rem / 13.5rem（[占位实测](docs/engineering/performance.md#deferred-占位高度)）；西语读数小数按 `decimal_comma()` 用逗号；[落地与审核记录](docs/design/modern/s9-china-ham-page-redesign.md#landing) 见 §11–§14 |
| 现代风 DX 奖状体系页（2026-12-31） | `/awards` · `pages/awards/{modern,pixel.rs}` · `style/modern/kit/116-awards.css` · `core/src/awards.rs` | 按 S9 奖状认证墙（AWARD REGISTRY WALL）落地：页头（眉标 `DX AWARDS / REGISTRY` + 等宽后缀 `DX AWARDS` + 4 组派生计数 `7 张奖状 · 4 家机构 · 7 类对象 · 28 段文字` + 导语 + 三步读法 + `SCOPE` 范围说明 + 380px 证书样本（双线内框 + 72px 钢印 + 两枚摘词 + 示意标签））+ 4 项读数（`07 张奖状 / 04 家 / 07 类 / 28 段文字`，Gap Decorations + 降级、`<720` 2×2）+ 01 奖状墙（7 张证书按 `AWARDS` 原序：编号 / 机构 / 34px 简称 / 54px 钢印 / 全称 / 规则 + 右侧 126px 门槛读数，`<720` 移到规则下；第 8 格登记卡 `ARRL 3 / CQ 杂志 2 / IARU 1 / RSGB 1`，`>=1024` 2×2）+ 02 计数对象索引（7 格对象 × 门槛 × 对象字形，`>=1024` 7 列 / `>=900` 4 / `>=720` 3 / 其余 2 列），01 / 02 各包 `Deferred`（占位 49rem / 16.5rem）。像素风保留旧版「页头 + 主要国际奖状表」。新增 72 个 `md-aw-*` 类（类名索引总 7607）与 50 条三语 `knowledge.aw-*` 词条（复用 13 条既有词条）；core 新增 `AWARD_META` / `ISSUER_META` / `issuer_meta` / `issuer_groups` / 规模派生函数与 4 条单测；样式表预算 185,000 → 188,000 B（wasm 上限 3,650,000 B 不变；纯 CSS + 薄视图层 + 中文词条，拆不进 Worker，原因见 [`docs/engineering/performance.md`](docs/engineering/performance.md) §5.2）；占位见 `docs/engineering/performance.md` §2；[设计记录与自查](docs/design/modern/s9-awards-page-redesign.md#landing) 见 §11 |
| 现代风 IOTA 海岛通联页（2027-01-01） | `/iota` · `pages/iota/{modern,pixel.rs}` · `style/modern/kit/117-iota.css` · `core/src/iota.rs` | 按 S9 岛组档案台（ISLAND DOSSIER）落地：页头（眉标 `OPERATING / ISLAND AWARD` + 等宽后缀 `ISLANDS ON THE AIR` + 两段范围说明 + `RSGB · 主办` 标签 + 380px 岛组档案卡：112px 示意印记 + `1 / 5 / 2 / 4` 四格派生读数 + 「示意印记 · 非凭证」）+ 01 核心概念（IOTA 56px 字标 + `RSGB` 方印 / `AS – xxx` 44px 编号解剖 + 2 示例 / 两张角色卡（54px 线稿 + 摘词标签）/ 金边奖状条（68px 圆印 + 门槛 / 结果读数）/ `FLOW` 关系链）/ 02 参与要点（4 行编号批注：标签 + 右侧摘词标记）。像素风保留旧版「页头 + 核心概念 + 参与要点」。新增 74 个 `md-iota-*` 类（类名索引总 7681）与 35 条三语 `knowledge.iota-*` 词条（复用 12 条既有词条）；core 新增 `IOTA_CONCEPT_META` / `IOTA_TIP_META` / `IOTA_ROLE_META` / `IOTA_AWARD_READS` / `IOTA_FLOW` / `group_code_examples` / `group_code_parts` / 规模派生函数与 6 条新增单测；02 参与要点包 `Deferred`（占位 22rem，见 [`docs/engineering/performance.md`](docs/engineering/performance.md) §2）；[落地与审核记录](docs/design/modern/s9-iota-page-redesign.md#landing) 见 §10、[审核修复](docs/design/modern/s9-iota-page-redesign.md#review) 见 §11 |
| 现代风 DX 远距离通信技巧页（2027-01-01） | `/dx` · `pages/dx/{modern,pixel.rs}` · `style/modern/kit/118-dx.css` · `core/src/dx.rs` | 按 S9 分裂台（SPLIT CONSOLE）落地：页头（眉标 `OPERATING / DX CHASING` + 等宽后缀 `DX TECHNIQUES` + 3 组派生计数 `4 概念 · 4 要点 · 12 段文字` + 副标题 + 范围说明 + 三读数 + 360px 分裂台：A/B 双轨 + UP 连线 + DX 窗口条 + 三格读数，`<1024` 铺满整宽）→ 01 四张通道卡（2×2，`<720` 单列，读法键 + 96×48 迷你字形）→（首帧后）02 呼叫堆（6 条示意条、第 4 条被点到）+ 四条追台四拍（原文 + 要做 + 禁止 / 条件，`≥1024` 左右分栏）；`Deferred` 占位 `30rem`（三语实测最低 482px，见 [`docs/engineering/performance.md`](docs/engineering/performance.md) §2）；像素风保留旧版「页头 + 核心概念 + 追台要点」两段静态内容；`core::dx` 补 `DX_CONCEPT_META` / `DX_TIP_META` / `DX_CALLERS` 与 `dx_up_parts` / `dx_window_example` / `dx_window_edges` 解析；预算上限上调为 wasm 3,665,000 B / 样式表 190,000 B（纯 CSS + 薄视图层 + core 静态派生，拆不进 Worker；原因见 [`docs/engineering/performance.md`](docs/engineering/performance.md) §5.2）；[落地与审核记录](docs/design/modern/s9-dx-page-redesign.md#landing) 见 §10、[审核与修复](docs/design/modern/s9-dx-page-redesign.md#review) 见 §11（补齐设计板 `<360` 收缩、三读数单位 10.5px、四拍标签去字重、呼叫堆 aria 免责口径、读数解析失败回落读法键；`<=720` 内距 12px 归一共享 14px 登记） |
| 现代风 DX 远征页（2027-01-01） | `/dxpedition` · `pages/dxpedition/{modern,pixel.rs}` · `style/modern/kit/119-dxpedition.css` · `core/src/dxpedition.rs` + `core/src/page_head_svg.rs` | 按 S9 远征任务书（EXPEDITION DOSSIER）落地：页头（眉标 `OPERATING / DXPEDITION` + 等宽后缀 `DXPEDITION` + 3 组派生计数 `5 概念 · 5 要点 · 15 段文字` + 副标题 + 导语 + 三步读法 + `SCOPE` 范围说明 + 380px 远征条：虚线航迹 + WHY / CREW / FUND / LOG 四行 + 边界注，`<1024` 铺满整宽）→ 4 项读数 → 01 五张档案卡（D1 宽卡 + D2–D5 2×2，五张关系图：路线 / 稀有度尺 / 团队矩阵 / 经费来源 / 日志路径；航线 SVG 按盒子宽高比重绘）→（首帧后）02 五步规程 + split 两车道示意；`Deferred` 占位 `34rem`（三语实测最低 554.67px，见 [`docs/engineering/performance.md`](docs/engineering/performance.md) §2）；像素风保留旧版「页头 + 核心概念 + 追远征台要点」；`core::dxpedition` 补 `DXPED_CONCEPT_META` / `DXPED_TIP_META` / `DXPED_STRIP_ROWS` 与计数派生，`core::page_head_svg` 补两条航线几何；预算上限上调为 wasm 3,675,000 B / 样式表 193,000 B（纯 CSS + 薄视图层 + core 静态派生，拆不进 Worker；原因见 [`docs/engineering/performance.md`](docs/engineering/performance.md) §5.2）；[落地与审核记录](docs/design/modern/s9-dxpedition-page-redesign.md#landing) 见 §10、[审核与修复](docs/design/modern/s9-dxpedition-page-redesign.md#review) 见 §11、[第二轮审核与修复](docs/design/modern/s9-dxpedition-page-redesign.md#review-2) 见 §12 |
| 现代风 DXCC 稀有度榜单页（2027-01-01） | `/most-wanted` · `pages/most_wanted/{modern,pixel}` · `style/modern/kit/120-most-wanted.css` · `core/src/most_wanted.rs` | 按 S9 稀有度判读台（RARITY BOARD）落地：页头（眉标 `DXCC / MOST WANTED` + 等宽后缀 `RARITY BOARD` + 三组派生计数 `20 个内置实体 · 3 档稀有度 · 实时榜最多 30 条` + 副标题 + 导语 + 三步读法 + 领域标签 + `SCOPE` 范围说明 + 360px 阶梯样本：三档横条 + 20 格刻度，`<1024` 铺满整宽）→ 4 项读数 → 01 实时稀有榜（状态条 / 图例 / 两列名次台 1–15·16–30，名次条只按名次递减，加载·失败·空三态）→（首帧后）02 猎取清单（搜索防抖 + 20 格进度 + 手动 ∪ 日志分计 + 三档分组 20 行 + 无命中空态）→（首帧后）03 读法与策略（4 概念 + 4 策略双栏）；`Deferred` 占位 `45rem` / `21rem`（三语 × 10 档实测最低 742 / 354px，见 [`docs/engineering/performance.md`](docs/engineering/performance.md) §2）；像素风保留旧版「实时榜 + 概念 + 进度追踪 + 策略」四块；`core::most_wanted` 补 `WANTED_LEVELS` / 计数 / 名次条 / 分栏 / 搜索 / 并集分计，55 条三语 `knowledge.rare-*` 词条；详见[落地与审核](docs/design/modern/s9-most-wanted-page-redesign.md#landing) §10 与第二轮审核 §12（#review-2） |
| 现代风 QRP 低功率操作页（2027-01-01） | `/qrp` · `pages/qrp/{modern,pixel.rs}` · `style/modern/kit/121-qrp.css` · `core/src/qrp.rs` | 按 S9 低功率值机台（LOW-POWER DESK）落地：页头（眉标 `REFERENCE / QRP OPERATING` + 等宽后缀 `低功率 / QRP` + 三组派生计数 `5 个概念 · 4 件设备 · 4 条要点` + 副标题 + 范围说明三内链 + 300px 功率读数卡，`<1024` 铺满整宽、`<720` 隐藏）→ 01 功率与姿态（四档限值条 `< 1 W` / `≤ 5 W` / `≤ 10 W` / `20 W` + QRP / QRPp / QRP 精神三行，`<720` 2×2 与单列）→（首帧后）02 传播与频率（弱信号模式 tag + 聚集频点牌）→（首帧后）03 装台四件（四行清单 + 四枚 30×24 线稿字形，天线行抬高）→（首帧后）04 上台四条（总则 + 三张平行卡，`<720` 连续清单）；`Deferred` 占位 `21rem` / `20rem` / `20rem`（三语 × 14 档实测最低 349 / 337 / 338px，见 [`docs/engineering/performance.md`](docs/engineering/performance.md) §2）；像素风保留旧版「核心概念 + 设备建议 + 操作要点」三卡片；`core::qrp` 补 `QrpConceptMeta` / `QrpTierMeta` / `QrpRigMeta` / `QrpTipMeta` 与派生计数 / 档位读数，46 条三语 `knowledge.qrp-*` 词条与 57 个 `md-qrp-*` 类（样式表预算 193,000 → 195,000 B：新增分片与共享豁免名单使样式表 br +1,335 B，超出原上限 112 B；wasm 上限不变）；详见[落地与审核](docs/design/modern/s9-qrp-page-redesign.md#landing) §10–§11 |
| 现代风 电子 QSL 页（2027-01-01） | `/eqsl` · `pages/eqsl/{modern,pixel}` · `style/modern/kit/122-eqsl.css` · `core/src/eqsl.rs` | 按 S9 确认链路台（CONFIRMATION DESK）落地：页头（眉标 `OPERATING / QSL CONFIRMATION` + 30px 标题 + 副标题 / 范围说明 SCOPE + 四枚派生计数标签 `4 服务 · 6 步链路 · 5 字段 · 8 条说明`，`<1024` 落到范围说明之后铺满整宽）→ 四格读数（`04 / 06 / 05 / 08`，4 → 2 → 1 格）→ 01 服务分诊（4 行 + 角色标签，LoTW 首行洗底）→（首帧后）02 六拍链路（3×2 步骤卡 + 归属标签 + 两条边界标签）→（首帧后）03 Station 填单（5 行 + 来源列 + 复制按钮完成态与 Toast，未填全空态 + `/log` 入口）+ 04 边界账本（A 5 + B 3 双栏编号账本，7:5 → 单列）；`Deferred` 占位 `31rem` / `7rem` / `26.5rem`（三语 × 11 档实测最低 505 / 119 / 430px，见 [`docs/engineering/performance.md`](docs/engineering/performance.md) §2）；像素风保留旧版「服务表 + 流程 + Station Location 表 + 两张要点卡」（`pages/eqsl/pixel/`）；`core::eqsl` 补 `EQSL_SERVICE_META` / `LOTW_STEP_META` / `LOTW_FIELD_META` 与 6 个计数派生（4 项单测），43 条三语 `knowledge.eqsl-*` 词条与 48 个 `md-eqsl-*` 类（类名索引总 8,017）；详见[落地与审核](docs/design/modern/s9-eqsl-page-redesign.md#landing) §10–§13 |
| 现代风 QSL 卡片设计速查页（2027-01-01） | `/qsl-card` · `pages/qsl_card/{modern,pixel.rs}` · `style/modern/kit/123-qsl-card.css` · `core/src/qsl_card.rs` | 按 S9 卡面校样单（CARD BRIEF）落地：页头（眉标 `REFERENCE / QSL CARD` + 3 组派生计数 `4 必备 · 4 建议 · 8 项校样` + 副标题 + 读法与「看设计四关」跳转链接 + 118×128 校样章，`<1024` 落到读法下方左对齐、`<720` 退场）→ 3 项校样目录（锚点 + 2 秒描边 + 焦点，不写 URL hash）→ 01 卡面剖面（`TRIM` / `FRONT` 21 根刻度 + 四角裁切线 + 140:89 纸面四区，`--md-qslc-*` 纸色不跟主题反转，`<1024` 铺满面板整宽）→ 02 必备信息 4 行（`TOP / MID-L / MID-R / BOTTOM`，悬停行卡面对应区描边）→（首帧后，`Deferred` `16.5rem`）03 设计四关（05–08 竖轨 + 240px 读法栏）；`<720` 卡面只留区名、目录 3 列、读法栏与脚注收起；设计板专用面板、页头签名徽标与设计期脚注不进产品页；像素风保留旧版两区块；样式表预算 195,000 → 197,000 B、wasm 预算 3,685,000 → 3,698,000 B（第二轮审核修复后样式表 br 195,231 B / wasm br 3,690,969 B，纯静态视图拆不进 Worker；详见 [`docs/engineering/performance.md`](docs/engineering/performance.md) §5.2）；第一轮审核 §12（`#review`）、第二轮审核与修复 §13（`#review-2`） |
| 现代风 无线电测向 ARDF 页（2027-01-01） | `/ardf` · `pages/ardf/{modern,pixel}` · `style/modern/kit/124-ardf.css` · `core/src/{ardf,df_fix,df_plot}.rs` | 按 S9 方位台（BEARING DESK）落地：页头（眉标 `REFERENCE / DIRECTION FINDING` + 猎狐后缀 + 3 组派生计数 `4 个概念 · 2 个频段 · 4 条方位线` + 副标题 + 范围说明三内链 + 300px 方位盘与两枚频段键，`<1024` 横置整宽、`<720` 收起）→ 01 测向链路（ARDF 定义条 + 猎狐章 + 隐蔽电台 / 测向天线 / 测向原理三节点 + 输出轴）→ 02 竞赛频段（2m / 80m 两张频段牌）→（首帧后，`Deferred` `30rem`）03 交汇定位（4 × 4 方位账本 + 逐字段 `aria-invalid` + 5 枚规则标签 + 读法四行 + 结果台六态 + `df_plot` 几何示意）；`<900` 三节点单列、`<720` 账本 2 × 2；像素风保留旧版「核心概念 + 常用频段 + 测向交汇面板」（`pages/ardf/pixel/`）；`core::ardf` 信号链 / 频段 / 状态元数据、`df_fix::{row_issue, solve_rows, UNRELIABLE_MAJOR_M}`、`df_plot::df_plot`；74 条三语 `knowledge.ardf-*` 词条（复用 5 条既有词条）与 89 个 `md-ardf-*` 类（类名索引 8,162 / 290 组）；`ardf_modern.spec.ts` 14 条 + 旧 `ardf_df.spec.ts` 5 条；样式表预算 197,000 → 198,000 B、wasm 预算 3,698,000 → 3,712,000 B（首轮落地后 br 3,697,675 / 196,904 B 已贴近原上限，余 325 B / 96 B，留作后续修订余量；第二轮审核修复后 3,698,433 / 196,933 B）；详见[落地记录](docs/design/modern/s9-ardf-page-redesign.md#landing) §10–§11 |
| 现代风 应急通信 EmComm 页（2027-01-01） | `/emcomm` · `pages/emcomm/{modern,pixel.rs}` · `style/modern/kit/125-emcomm.css` · `core/src/emcomm.rs` | 按 S9 应急通信值班台（EMCOMM WATCH DESK）落地：页头（眉标 `REFERENCE / EMERGENCY COMMS` + 等宽后缀 `应急 / EMCOMM` + 3 组派生计数 `6 个概念 · 4 条频率 · 5 条纪律` + 副标题 + 范围说明两链 + 300px 值班台卡：斜纹条 + 先听后发 + 3 / 3 / 5）→ 01 三张组织证章卡（ARES / RACES / EmComm）→ 02 两张节点卡（应急台站 / 中继保障）+ NTS 报文卡（报头八段 4×2 + 尾部三段 + 读法条）→ 03 警示条 + 三个波段（VHF / UHF 两列 + HF 通栏四张频点牌）→ 04 总则卡 + 印章 + 四张平行纪律卡；四块面板走 `ModernPanel` 默认正文内距（14px），导语下沿与四块脚注上沿是正文内缩进 14px 的分隔线（设计板 `.s9-panel-body` 14px + 归一化规则）；`Deferred` 占位 `31.5rem` / `28rem` / `27.5rem`（实测下限 531 / 474 / 464px，见 [`docs/engineering/performance.md`](docs/engineering/performance.md) §2）；像素风保留旧版三张卡片；`core::emcomm` 补 `EMCOMM_ORG_META` / `EMCOMM_NODE_META` / `EMCOMM_NTS_META` / `EMCOMM_FREQ_META` / `EMCOMM_RULE_META` / `EMCOMM_BAND_ORDER` 与 6 个派生函数（7 项单测）；[落地与审核记录](docs/design/modern/s9-emcomm-page-redesign.md#landing) 见 §10–§13（第二轮审核 `#review-2`） |
| 现代风 Winlink 无线邮件页（2027-01-01） | `/winlink` · `pages/winlink/{modern,pixel.rs}` · `style/modern/kit/126-winlink.css` · `core/src/winlink.rs` | 按 S9 邮件中继台（MAIL RELAY CONSOLE）落地：页头（眉标 `OPERATING / WINLINK` + 等宽后缀 `RADIO EMAIL VIA RMS GATEWAY` + 3 组派生计数 `6 概念 · 6 种调制 · 4 条要点` + 副标题 + 范围说明 + 320px 邮件分发单：信封邮票 + 5 字段）→ 01 系统与网关（四段链路条 + C1 / C2 概念卡）→ 02 调制方式（C3 / C4 路线卡 + 介质条 + A / B / C 三组六行调制架）→ 03 可靠性与速率（ARQ / FEC 两张卡与示意图）→ 04 应急用法与要点（金色主条 + 三张操作卡）；四块面板走 `ModernPanel` 默认正文内距（14px，链路条负外边距贴边）；`Deferred` 占位 `64rem` / `27rem` / `22rem`（实测下限 1,079 / 456 / 370px，见 [`docs/engineering/performance.md`](docs/engineering/performance.md) §2）；像素风保留旧版三张卡片；`core::winlink` 补 `WinlinkConceptMeta` / `WinlinkModeMeta` / `WinlinkModeGroupMeta` / `WinlinkTransportMeta` / `WinlinkChainMeta` / `WinlinkSlipMeta` / `WinlinkTipMeta` 与 10 个派生函数（10 项单测）；102 条新三语 `knowledge.wlk-*` 词条（复用 20 条既有词条）与 80 个 `md-wlk-*` 类（类名索引总 8,317 / 292 组）；详见[落地记录](docs/design/modern/s9-winlink-page-redesign.md#landing) §10–§11、[第一轮审核与修复](docs/design/modern/s9-winlink-page-redesign.md#review) §12；第二轮全量审核与修复追踪见 [s9-winlink-glass-review.md](docs/design/modern/s9-winlink-glass-review.md) |
| 现代风 Maidenhead 网格定位页（2027-01-02） | `/grid` · `pages/grid_system/{modern,pixel.rs}` · `style/modern/kit/129-grid.css` · `core/src/grid_system.rs` | 按 S9 网格定位尺（GRID LOCATOR RULER）落地：页头（眉标 `OPERATING / MAIDENHEAD GRID` + 等宽后缀 `GRID LOCATOR` + 2 组派生计数 `4 级 · 3 条说明` + 范围说明 + 360px 4 级索引卡，`<1024` 索引落在范围说明下方铺满整宽）+ 01 字位拆解（OM89EW 六槽 + 扩展 +2 + 三组托架 + 三条读法带）+ 02 精度阶梯（10×10 / 24×24 缩放台 + 4 行账簿，4 位金色交换标准、8 位虚线缺口）+ 03 三条读法（键图 + 整句 + 第 3 条两个现有入口）；像素风保留旧版两张卡片；三块面板走 `ModernPanel` 默认正文 14px，03 三列读法用 Gap Decorations 贴边；02 / 03 各包 `Deferred`（36rem / 13rem，三语 × 15 档实测下限 586 / 222px）。样式表预算 204,000 → 206,000 B（新增 72 个 `md-gr-*` 类，纯 CSS + 薄视图层拆不进 Worker；wasm 预算 3,760,000 B 不变；原因见 [`docs/engineering/performance.md`](docs/engineering/performance.md) §5.2）；见[落地与审核](docs/design/modern/s9-grid-page-redesign.md#landing) |
| 现代风 户外便携操作页（2027-01-02） | `/portable` · `pages/portable/{modern,pixel.rs}` · `style/modern/kit/128-portable.css` · `core/src/{portable,page_head_svg}.rs` | 按 S9 野外设台台面（FIELD STATION）落地（wasm 预算 3,750,000 → 3,760,000 B、样式表上限 204,000 B 不变；薄视图层 + 纯 CSS + core 静态元数据，拆不进 Worker，原因见 [`docs/engineering/performance.md`](docs/engineering/performance.md) §5.2）：页头（眉标 `OPERATING / PORTABLE` + 等宽后缀 `PORTABLE OPERATION` + 4 组派生计数 `3 个项目 · 4 条要点 · 2 种编号 · 13 段原文` + 导语 + 三步读法 + 范围说明 + 380px 野外设台图：按宽重绘、高度封顶 229px、A1–A3 / L 四枚标记）/ 4 项读数 / 01 主要项目（A1–A3 三张项目卡）/ 02 编号查询（查询台 + 结果卡一次一张 + 字段表 + 本地日志激活次数）/ 03 便携要点（B1–B4 四张要点卡 + 装包带）；首帧挂页头 / 读数 / 01，02 / 03 各包 `Deferred`（`37rem` / `38rem`）；像素风保留旧版三块；详见 [`s9-portable-page-redesign.md`](docs/design/modern/s9-portable-page-redesign.md#landing) |
| S9 控制台台标与全平台应用图标（2026-12-28） | `public/{pwa-icon,pwa-maskable,favicon-16,pwa-badge,pwa-monochrome,safari-pinned-tab}.svg` · `crates/tools/src/icons.rs` · `crates/app/index.html` · `crates/server/src/main.rs` · `public/manifest.json` | 应用图标改为与顶栏站标同源的「发射中的电台」：深海军蓝仪表面 + 橙色信标与双侧电波 + 蓝色桁架塔 + 频段刻度尺；`pwa-icon` squircle 母版 / `pwa-maskable` 满幅版 / `favicon-16` 像素稿 / `pwa-badge` 单色像素稿；新增 `pwa-monochrome`（Android 13+ `monochrome` 档）与 `safari-pinned-tab`（macOS 固定标签页 `mask-icon`）、Windows 开始屏幕图块 `mstile-150x150.png`；`og:image` / `twitter:image` 改用满幅 `pwa-maskable-512.png`；服务端对新增图标走 `no-cache`；`icons.rs` 单测覆盖安全圆 / 深海军蓝底 / 单色纯白透明 / 全平台产物清单。见 [PWA 与离线](docs/domain/pwa.md) |
| 现代风通用组件按 S9 CONSOLE 重构（2026-11-29） | `style/modern/{tokens,kit/01-base,02-question,04-overlay,06-polish,09-page-head,11-tables}.css` · `ui/{button,button_link,switch}.rs` | 以设计板 `kitbase` / `foundation` 为 1:1 参照：浅色配色改成冷灰仪器面（页面底 `#e8ecf3`、卡面 `#f7f9fc`，文字 `#141922`），行动橙降到 `#c2410c`；按钮 8px 圆角 + 左端 3px 刻度条 + 可选单线箭头（`Button` / `ButtonLink` 的 `arrow` → `data-arrow`），悬停上抬 2px + 橙描边辉光、按下回压、2px 虚线蓝焦点环；Chip 30 高 / 4px 圆角 / 等宽小字、选中实心蓝；输入 40 高强描边、聚焦蓝描边 + 2px 蓝环、错误只认 `aria-invalid`；Field 标签等宽大写；开关 48×26、拨片内 3 条刻度、位移 22px、开态 120ms 扫描线；徽标改 24 高 tag；面板去投影与三角角标。像素风 DOM 与样式未动。点击特效按设计板 `s9-ripple` 重做：落点一圈 1px 蓝环 12 → 120px、560ms 淡尽，节点挂在 `<body>` 的固定定位层（不被控件裁切）；点击 / 勾选 / 开关 / 页签 / 选项行与卡片统一用这一个环，禁用的不播，动效关闭时不注入。第二批（同批）：Textarea 收到强描边 / 等宽 / 聚焦蓝环；Slider 改 2px 橙轨 + 14×15 六边形滑块；Progress 改 10px 的 40 格仪表条；Pagination 收到 26 高 / 4px 圆角、当前页橙描边 + 浅橙底；Toast 改等宽 12 + 橙描边 + 辉光；Table 12px 字号 / 等宽大写表头 / 表面 2 档灰底；Stat 去角标 + 等宽数值；Dialog 强描边；Popover 8px 圆角、Option 36 高且选中橙字 + 右端 ✓；NumberField 步进 30 高。第三批：DatePicker 日格改 26px 等宽格（今天橙描边 / 选中橙底，状态只认 aria）、翻月键 26px、星期行等宽；TimePicker 两列时钟格 24px 紧凑档、选中橙字浅底；FileInput 触发按钮已随 Button 换新，无独立列表行。逐项复核再收口：页签改 30 高 Chip（当前项实心蓝）、SectionCard 标题改 10/14 紧凑头栏 + `.md-card-meta`、Badge 改橙 / 蓝 / 中性描边 tag、输入与多行改 14px 无衬线、Stat 数值 26px、复选框勾改 7×4 CSS 勾、NumberField 改 `md-step-group`（输入框 + 右端两条 24px 步进条共用描边）。补齐新设计有、旧实现没有的组件并在规范页展示：`ChipTag`（可关闭标签）与 `Chip` 的 dot / count、`Checkbox` 的 `indeterminate`（`aria-checked="mixed"`）、`Input` 的单位块（`md-input-group` / `md-input-addon`）、`FileRow`（文件名 / 大小 / 进度 / 状态 / 重试），基础控件与进阶表单各有实样；`modern_ui_spec` 增加对应断言。再把结构性差异补齐：Button 箭头默认开启（自带图标自动隐藏，长标签 / 窄容器可 `arrow=false`）、新增 `tx` TX 灯；DatePicker 画邻月淡出日格（可点）；Slider 改 1px 轨 + 2px 填充，新增 `marks` / `bubble`；Table 自动排序三角、`TableRow selected` 蓝轨；Dialog 420px / 22px；Popover 6px 内距 / 264px 高；Progress 改 40 个真实格子（1px 圆角）；Switch 拨片 2px。弹层按 `F.dialog` / `.s9-drawer` / `.s9-toast` 重做：Dialog / ModernDialog 统一 480px / 10px 圆角、16px 内距、头栏下沿 + 底栏上沿描边、标题 16/900、关闭键 32px 悬停旋转、遮罩 `--md-scrim` 去毛玻璃；右侧抽屉 420px 平直边 + 左侧强描边 + scrim 上叠 24px 蓝网格；Toast 右下 18px、最大宽 320、等宽 12。表单再对齐：禁用 0.45、Textarea 最小高 72、单位块 11px、步进输入等宽 13、选择触发器 40px 外框 + 13px 文字 + surface 底 + 悬停浅蓝洗底；Chrome 自动填充的浅黄 / 橄榄底色用 1000px inset 阴影抹平，规范页示例再加 `autocomplete=off` / `new-password` 兜底；按设计源码复核控件值：输入 / 多行 / 步进输入按 a11y 层抬到 **16px**、聚焦环改为 `--md-blue-ring`（浅 14% / 深 16%）、Textarea 默认 2 行（min 72）、步进输入内距 10、触发器错误态文字转红；表单状态统一：静止 strong、悬停 fg-muted（排除聚焦 / 错误 / 选中）、聚焦 2px 虚线蓝环，输入类另叠蓝描边 + `--md-blue-ring`，单位组 / 步进组的环包住整组，修复悬停盖掉聚焦蓝边；规范页补全设计板基础组件展示：新增 `SelectionGallery`（复选框未选 / 已选 / 半选 / 错误 / 禁用、单选组、开关）、按钮组与整宽按钮、Chip 全状态、`Badge` 组件（中性 / 行动 / 蓝 / 绿）与数据页示例、`Field` 的 `head_extra`、非法 Select、目录树 `ui::Directory` 一族与 `md-fab` 悬浮入口；三语文案同步。规范页「通用组件」按设计板组件菜单重排为 9 个子标签：基础组件·表单输入 / 输入补全·选择器 / 表格·布局·容器 / 侧边导航·悬浮入口 / 只读展示·数据形态 / 弹层·反馈·图标 / 组件与状态矩阵（另保留电台面板、占位与状态），并新增 Layout / Display / Matrix 三块展示与独立导航页；组件索引保留在子标签上方作为「基础组件总览」；按钮组可点选并回写 `aria-current` / 最近动作，布局板用可切换 640/900/1024 的页面骨架展示 PageHeader / PageContainer / Panel / StickyPanel 与 12 列栅格；表格补第三档 `TableDensity::Loose`（13/14）及密度 / 表头排序 / 行选中交互，Chip 增加 24px 小号档，状态矩阵补按钮 hover / focus / pressed 冻结样张，组件索引上方增加七族实时总览，FAB 可打开 Sheet，弹层板补 Bubble 样张；显示板的滑杆驱动 Stat / Progress，矩阵的 ON/OFF 控制 LED，布局板可开关侧栏；`ui::Sheet` 补现代分支（`.md-sheet` / 420px 全高面板 / 蓝网格遮罩），规范页抽屉与答题卡不再落回像素皮肤；布局板补可切换 Tabs 面板，状态矩阵补 5 变体 × 5 状态全组合（按变体分行使移动端 2 列、桌面 5 列，不再横向滚动），上传行补模拟进度，目录子项补禁用语；现代窗口滚动条从 10px 收到 6px；页面层手写的 14 处 `md-btn` 清空，统一改走 `ui::Button` / `ui::ButtonLink`；只读展示板补 Formula / QRow（可展开知识点），布局板补窗口滚动条演示，新增独立 `ui::Popover`（触发器 + 面板 + 遮罩，不依赖 Select）；目录补搜索过滤，弹层板补全站搜索样张，状态矩阵补 Knob 与波段键；顶栏 / 更多下拉 / 设置抽屉 / 调谐台 / 全站搜索按设计板重做（60px 顶栏、12px 下划线导航、⌘K 键帽、4 列路由面板、抽屉行式设置、720px 搜索），样式表因此上调；新增「外壳与命令面板」现代风专属板：顶栏 / 内容 / dock 结构示意 + 真实 `ModernPalette`（样张关闭全局热键，避免与外壳抢 ⌘K）；像素风没有这两块，直接不展示该子标签。Toast 按 `s9-sf-toast` 三态卡片重做：左边 3px 类别色轨、20px 圆环图标（✓ / × / i）、等宽 12 正文、右侧等宽 10 的停留时长 / ×N，关闭键静止态隐藏、悬停 / 聚焦才露出。**验证**：`cargo make check`、release 构建 + `size-check`（样式表 br 57,108 → 61,442 B，预算 57,400 → 62,000 B；主包 wasm 预算 2,500,000 → 2,560,000 B）、`modern_ui_spec` / `modern_ui` / `modern_a11y` / `mobile_overflow` / `i18n_layout`（现代风）与 `ui_spec`（像素风）全过。**没做**：滑块 / 分页 / 弹层 / 表头仍沿用旧几何，下一批按同一语言收敛 |
| 开放 API | `/api/v1/*` | 单位换算、滤波器设计、链路预算；契约单一事实来源 `core/src/api_v1.rs` |
| FT8 / FT4 浏览器内解码 | `/ft8-decode` · `crates/ft8` | 转写自 MIT 的 `ft8_lib`（WSJT-X 的 GPL-3.0 不用，KISS FFT 按 BSD-3）：CRC-14、LDPC 编 / 软译码、消息打包解包、KissFFT + waterfall + 候选检测 + 似然提取、GFSK 合成、Worker + 页面 + e2e；19 个单测逐例对拍编译输出，真实 20m 录音解出黄金标准；**FT4 解调尚未在真实信号上验证** |
| 卫星多普勒联动 | `/satellites` · `core/{sat_doppler,sat_transponder,rotor,cat}.rs`、`server/sat_track.rs` | 下行逐秒修正 + 可选写电台（默认只读、手动勾选才写、地平线下不写、节流、手动改频即停）；上行写**另一个 VFO**（`FB` / Icom `25 01`），不开分频、不切 VFO、无 PTT，写前过三道护栏（业余波段 → 卫星业余业务段 → 多普勒物理上限，标称取预置表而非输入框）；线性转发器 AO-7 A/B、FO-29、RS-44、AO-73（SatNOGS DB，往返闭环误差 0）；自定义通带与 GS-232 旋转器自动跟踪；SGP4 在服务端，轨迹加载后可断网续用。**一次真机验证都没有**；5 s 插值最坏约 11 Hz、时钟差 1 s 最坏约 175 Hz。护栏会把 AO-7 模式 B 上行与 FO-29 通带顶端约 4 kHz 拒写（不在卫星业余业务段内），这是数据的如实反映 |
| 菲涅尔区与视距 | `/tools#fresnel-zone` · `core/fresnel.rs` | 单障碍物四档净空判定、60% 规则余量、无线电视距；单测对拍 17.32 速算式、4.12√h 与 50 km 隆起 49 / 36.8 m |
| 路径剖面 | `/tools#path-profile` · `core/path_profile.rs` | 任意多高程点，**只在采样点上判定**、至少 3 个点；单点情形与菲涅尔区逐位一致，按建议抬高后回到 60% / 100% 净空 |
| CHIRP CSV 导出 | `/repeater` · `core/chirp_csv.rs` | 列定义来自 CHIRP 通用 CSV 约定，**没有在真实 CHIRP 里实测导入**（单测只钉表头与样例行）；DCS 亚音与手台私有字段未做 |
| SOTA CSV V2 / POTA ADIF | `/log` 野外激活导出 · `core/activation_export.rs` | **两平台的官方格式说明都没能取到**（SOTA 上传页要登录、POTA 文档 403、存档站限流），格式按公开规则生成；只有 ADIF 字段（`MY_SIG` / `MY_SIG_INFO` / `MY_POTA_REF` / `MY_SOTA_REF`）对照 3.1.4 官方文档核对过；POTA two-fer 未做 |
| 磁环绕线 | `/tools#toroid-winding` · `core/toroid.rs` | 只收 4 个 Fair-Rite 零件（5943000301 / 5943001101 / 5943003801 / 5961003801），AL、尺寸、µi、Ae、le 逐个对照厂商官方零件页（2026-10-14）；Amidon 无可靠来源不收录（见「未完成」），页面给「自定义 AL」；共模扼流圈要看复磁导率，不等于这里的低频电感 |
| 互调 / 谐波 / 镜频 | `/tools#intermod` · `core/intermod.rs` | 只算频率不估幅度；波段高亮用全站唯一的 `AMATEUR_BAND_EDGES`（中国三区口径，只到 70 cm），**1.2 GHz 及以上不标** |
| 频率功率合规检查器 | `/compliance` · `core/license_compliance.rs` | 选 A/B/C 类 + 频率 → 可用性、功率上限、是否需协调，每条结论链到办法第三十 / 十五 / 三十二条。功率口径复用 `license_classes` 常量，频率命中复用 `bands::BANDS` 划分（含 `Usage` 决定「需协调」）；2200 m（5.67A ≤1 W）与 60 m（5.133B ≤15 W）的 ITU EIRP 脚注与类别上限取较小者。7 个单测钉死 30 MHz 分界、A 类 30–3000 MHz 上限与 EIRP 压限 |
| VNA TDR 故障定位 | `/vna-reader` · `core/tdr.rs` | 对 S11 扫频做逆 FFT 映射到距离域：输入速率因子，给出距离分辨率（`v/(2·BW)`）与最大不模糊距离（`v/(2·Δf)`），Hann 窗压旁瓣、−30 dB 门限 + 分辨率间距取峰。对拍用「已知失配模型合成 `.s1p` 再反推」，5 个单测钉死单 / 双反射回到已知距离、理想匹配无峰、非均匀扫频拒绝 |
| 元件代码识别（SMD 电阻 / 瓷片电容） | `/tools#smd-resistor` `/tools#capacitor-code` · `core/component_codes.rs` | SMD 电阻三位 / 四位 / EIA-96 / R 小数点 / 0 Ω 跳线，瓷片电容两位 / 三位 pF + 容差字母；代码规则是公开标准，7 个单测钉死各码型与非法输入。色环电阻（4 环）此前已有 |
| 单短截线匹配 | `/tools#stub-match` · `core/stub_match.rs` | 并联单短截线（开路 / 短路），取短截线较短的一个解。**往返验证**（把解代回传输线方程应回到 `1+j0`）钉死求解正确性，经典算例 zL = 2 → d = l = 0.152λ；纯电抗负载如实标「无法匹配」 |
| 磁环小环天线 | `/tools#magnetic-loop` · `core/magnetic_loop.rs` | 圆环天线的电感 / 辐射电阻 / 趋肤损耗 / 效率 / Q / 带宽 / 调谐电容 / 电容电压（铜导体闭式估算）。往返验证 `L·C` 谐振回 `f`，钉死 1 m 环 `L ≈ 2.94 µH` 算例；电压随 √P 缩放；环太「粗」如实标「无法估算」 |
| 离网供电逐日能量平衡 | `/tools#off-grid` · `core/off_grid.rs` | 太阳能板 + 电池 + 负载的逐日能量平衡：每日发电（含控制器 / 充电效率）、电池可用（容量 × 电压 × DOD）、净平衡、盈余自持 / 亏空可撑天数。峰值日照（最坏月）由用户按所在地输入，站内不嵌日照表；算术用已知算例对拍 |
| 微带线 εeff 与带状线阻抗 | `/tools#tx-line` · `core/tx_line.rs` | 微带线（Wheeler 闭式）补 εeff 输出，新增对称带状线（Cohn 闭式，零厚度）。单测钉死 εeff 介于 1 与 εr 之间、带状线宽 / 窄公式在 W/b=0.35 处连续、FR4 上 50Ω 微带线 W/h≈1.9 |
| 电短天线加载线圈 | `/tools#loading-coil` · `core/loading_coil.rs` | 短单极子（车载鞭天线）的辐射电阻 / 天线电容 / 容抗 / 加载电感（闭式估算，h ≪ λ/4）。`L·C` 往返谐振回 `f`、Rr 随 h² 缩放、算例量级合理；未计地面 / 线圈损耗，页面标注「精确谐振点以实测为准」 |
| 实体名三语 | `/log` · `i18n::localized_name` | DXCC 实体名按界面语言本地化：中文用 `name`，en/es 优先反查译文、查不到回退 `name_en`。修复录入页提示行、通联表实体列、网格详情、统计标签、网格筛选下拉（提交值仍保持中文以兼容 `dxcc_map` 的查询回环）；e2e 钉死 en 界面显示 `Japan` 而非 `日本` |
| 数字模式基带合成（CW / RTTY / PSK31） | `/tools#mode-encoder` · `core/mode_audio.rs` | 文本 → CW / RTTY / PSK31 基带采样与 16 位 WAV（8 kHz 单声道），补「只有收没有发」。CW 按 Paris 口径点 1 / 划 3 / 字符 3 / 单词 7 单位；RTTY 45.45 波特 AFSK（起始 0 + 5 位 ITA2 低位在先 + 1.5 停止 1）；PSK31 复用 `psk31::synthesize`（BPSK 31.25 波特，往返解码已对拍）。单测钉死时长、零交叉估频与 WAV 头；e2e 钉死下载 `cw.wav` / `rtty.wav` / `psk31.wav` |
| 外部噪声：人为 + 银河噪声的 P.372 预设 | `/tools#station-link` · `core/noise_model.rs` · `pages/tools/station_link.rs` | 「外部噪声来源」下拉：自填（默认，行为与加预设前逐位一致）或 P.372 五条曲线（`Fa = c − d·lg f`）。常数取自 P.372-14 表 1，与 -6 / -7 逐行比对一致，现行 -18 没有直接对照（ITU 拒绝脚本下载）；另用图 39 上量出的 29 个点独立核对，最大差 0.99 dB。超出适用频段时页面说明原因、不出结果、不外推（D / E 原文只给图，取图上量得的范围）。**边界**：曲线是 1970 年代测的，新实测（表 3–4）落在 A–C 范围内的 23 个点里 21 个低于曲线、平均低 4.3 dB，所以城市 / 住宅 / 农村曲线在 VHF 上偏保守；不含大气噪声（另见「大气噪声」一条）、随时间地点的起伏、室内与脉冲成分；参考天线是无损接地短垂直单极子。链路预算数值由逐级功率累加的独立 Python 路径核对。依据与细节见 `noise_model.rs` 的模块文档 |
| 陷波器（trap）偶极子设计与 NEC 自证 | `/tools#trap` · `core/trap.rs` · `nec/reference/trap_necpp.py` | 并联 LC 陷波器的谐振 / 加载计算与两波段偶极子尺寸：内段 = 高波段半波（143/f/2），外段已计入 trap 在低波段的感性加载（每臂当终端开路传输线，线径固定 2 mm；`Z_c` 里的常数取 1.43，来自 necpp 对**裸偶极子**谐振处电抗斜率的测量，没有拟合 trap 数据）。NEC 自证不改 `Load`：求解器每次只算一个频率，该频率上并联 LC 等价同 `ω` 下的串联电抗，逐点重算。对拍对象是 necpp（独立的 NEC-2 实现，不是实测）：17 组 trap 偶极子（含 8 组留出集）低波段谐振偏差 0.04%–0.83%，默认 40 m + 20 m 外段 5.10 → 4.46 m。**边界**：没建模 trap 杂散电容（`C` 请填含杂散的总值）、离地高度、导线绝缘层；线圈 Q 只影响谐振电阻、不影响剪线长度；60 段网格会把高波段近似开路的 trap 吸附到相邻节点（高波段谐振有约 ±0.1% 的离散噪声）；内段敏感度与线圈 Q 的数字是一次性 necpp 测量，脚本没有保留，不能从仓库复现。依据与细节见 `trap.rs` 的模块文档 |
| AX.25 软 TNC（空中链路层 + 定时恢复） | `/tools#soft-tnc` · `core/afsk1200.rs` | Bell 202 AFSK1200 的「帧 ↔ 基带音频」：CRC-16/X-25 FCS + HDLC（旗标、位填充、结束旗标可兼作下一帧起始）+ NRZI + 逐位 Goertzel 相关器解调；符号定时恢复把每个位相位都扫一遍并按帧内容合并（同一帧只算一次，真实重发的两帧保留两份），可解任意起始相位的录音；发送侧带前导 / 尾部 flag（约 213 ms 前导）。复用 `kiss::ax25_ui_frame`。FCS 用 `"123456789"` → `0x906E` 与 RFC 1662 剩余值钉死；e2e 下载 `afsk1200.wav` 再上传解回源 / 目的 / 信息。**边界**：往返与外部已知答案只证明自洽与 FCS 口径，与 Direwolf / 硬件 TNC 的真机互通仍是「待验」（[`docs/domain/hardware-verification.md`](docs/domain/hardware-verification.md) C4） |
| Feld Hell 解码器 | `/hell-decode` · `crates/hell` + `crates/hell-worker` | AM 点阵模式（980 Hz 载波、122.5 像素/秒、7×7 网格）解码：AM 包络 + 逐像素门限 + 5×7 字库匹配。按 `docs/domain/decode-worker-protocol.md` 清单全量接入（core + worker + Makefile + Dockerfile + decode-worker.js + 页面 + e2e 三套实现互锁）。字库自绘、假设字符边界对齐，如实标注「解真实 Feld Hell 需换标准 Hell 字库 + 列相位搜索」 |
| 单刃绕射损耗（D11） | `core/diffraction.rs` · `app/pages/tools/path_profile.rs`（`/tools#path-profile`） | 路径剖面里多一块「单刃绕射」：取 ν 最大的那个内部点（`ν = h·√(2(d₁+d₂)/(λd₁d₂)) = −√2·净空/第一菲涅尔区半径`，`h` 含地球曲率隆起），按闭式近似 `J(ν) = 6.9 + 20·log₁₀(√((ν−0.1)²+1) + ν − 0.1)` 给附加损耗（dB）；ν ≤ −0.78 取 0 并明说「按 0 dB 计」；另报「挡住视线的采样点数」，≥ 2 时提示只算了一个刃、这些点若分属不同山头总损耗更大。**验证**：参照是**精确的菲涅尔积分**——测试里用复合辛普森法数值积分 `C(ν)`、`S(ν)` 另算（与闭式没有共用代码），参照先自证（ν = 0 恰为 6.0206 dB，ν = 10 / 20 趋近深阴影渐近式 `20·log₁₀(π√2·ν)`，即常说的「13 + 20·log ν」），闭式与精确积分在 −0.78 < ν ≤ 10 上**最大相差 0.123 dB（ν ≈ 4.58）**；核心 12 个单测还钉住：ν = 0 为 6 dB 且下界处连续、单调、ν 每翻一倍加约 6 dB、`ν` 与教科书几何手算逐位一致、`ν` 与「净空比」同一个量、主刃取的是 ν 最大而不是最高的点、同一座山频率越高损耗越大、非法输入拒绝；e2e 13 条在浏览器里用独立写的几何与**另一份**精确积分核对示例山脊（ν ≈ 1.9、约 19 dB）、擦过山顶 6 dB、净空够 0 dB、145 / 435 / 1296 MHz 逐频率一致且递增、挡住点数与提示、输入不合法时不显示、英 / 西语无中文、320 px × 三语 × 两套皮肤；变异验证过（不夹 0、常数 6.9 改 6.0、ν 少 √2、取最高点而不是最大 ν、h 符号反、挡住数全算、下界改 −0.5、积分步数太粗，核心全部变红；页面把 `data-loss` 写成 ν、下界判断改成 5、提示阈值改成 9，e2e 全部变红）。**边界**：只有**一个**刃（多刃、圆顶山脊、Deygout 叠加都不做，真实总损耗更大）；刃形是理想模型；ν ≤ −0.78 时不计高于自由空间的起伏；峰顶若落在两个采样点之间会被低估；植被、建筑与地面反射不算；ν > 10（损耗 > 33 dB）时闭式近似的偏差随 ν 缓慢增大，最大约 0.1 dB 量级，没有再往上验 |
| WEFAX 解码器 | `/wefax-decode` · `crates/wefax`（`fax.rs` 真实格式、`fm.rs` 与 `lib.rs` 简化模型）+ `crates/wefax-worker` | 短波气象传真，**两套格式**，页面「格式」里选，默认真实传真。**真实传真**（`fax.rs`）按真实发射的结构解：连续的 1500 / 2300 Hz 调频副载波（USB）、60 / 90 / 100 / 120 / 180 / 240 LPM、IOC 576（1810 像素 / 行）或 288（905）、起始音 + **相位线**（黑底每行一个 5% 白脉冲）+ 图像，**图像里没有逐行同步**，行与行靠收发两端各自的时钟，所以图会斜。解调是混频 → 低通（700 Hz）并抽取到约 5.5 kHz → 相邻样本相位差得瞬时频率（每像素只有 2–3 个样本，只能用平滑解调）。相位线找「黑底里隔一个行周期出现一次的白脉冲」，**允许漏检（间隔 1–3 个周期）**、要求持续 ≥ 8 s（黑底白字的图头也会形成一串等间距的脉冲，只能靠时长分开），脉冲位置的最小二乘斜率给出**发端的真实行周期**（修斜率）与行首，最后一个脉冲之后是图像；**没有相位线**（截取的片段）就用多行滞后的自相关在 ±1% 内精修行周期，行首位置没有依据（页面提示，并给「行首位置」滑块把图转正，纯 CSS 平移、不重新解码）。黑白电平：有相位线取黑线与白脉冲的实测中位数；没有就看整段频率分布的 1% / 99% 分位——盖住标称 1500 / 2300 Hz 就信标称，否则按分位拉伸（接收机失谐、带宽被削窄）。噪声 / 静音用「基带包络的变异系数」（真实样本 0.01–0.08，白噪声 0.47，阈值 0.3）拒掉——光看瞬时频率判不出带限噪声。上传上限 24 MiB（十分钟的图 11.025 kHz 约 13 MB）。页面显示时把灰度反过来（解码器的 0 = 白、255 = 黑，直接当 RGB 画出来整幅图是底片——这个错误在简化模型时代就有，真实气象图一放上去才看出来；现有 e2e 直接读屏幕颜色钉住）。**简化模型**是本站最初自拟的口径（每行 380 像素 + 行首 5% 同步脉冲，调幅或调频），真实电台不这么发，只剩合成录音自测，页面写明；其调频解调对每个像素内部的 8 组三连样本做线性预测，往返逐像素一致。**验证**：核心 33 个单测——合成对拍（8 / 11.025 / 44.1 kHz，平均误差 5.5 / 2.4 / 2.4 灰阶，粗黑块与白块内部分得开）、时钟差 ±0.2%（有无相位线两条路都量到 0.003% 内）、失谐 ±80 Hz 与带宽削窄（1725 / 2095 Hz）、IOC 288 与六档行速率、漏检一个脉冲、10 dB 级噪声里仍解得出、噪声 / 静音 / 过短 / 低采样率被拒、黑底白字图头不被当成相位线；**四段公开的真实录音**（SigidWiki，`crates/wefax/samples/`，8 kHz 版本入库）的结构断言：Northwood 的相位线（≥ 35 行）与标称电平、Northwood 数据段的实心黑块、阿根廷 SMN 的 240 LPM 黑底白字图头（解出来肉眼能读「2005/07/09 08:45:25 SMN - Argentina」）、**DWD 地面预报图**（带宽被削窄、黑 1747 / 白 2051 Hz，时钟差 0.18% 即 120.22 LPM；解出的图能读出「DEUTSCHER WETTERDIENST … STD PROG BODEN FUER」与等压线，左边的黑边在各行里位置相差 ≤ 3 像素——不修斜率的话 25 行会斜出 75 像素）；e2e 在浏览器里用另一份独立写的 TypeScript 发端合成真实格式，逐项验：默认格式、相位线、图与发端的图一致、时钟差 0.3%、失谐与削窄带宽、**六档行速率逐个选**（页面选项与 worker 认的一致）、IOC 288、没有相位线时的提示与滑块、**真实样本经 worker 与页面**、噪声与静音、英 / 西语无中文、320 px × 三语 × 两套皮肤；变异验证过（核心 14 处：相位线周期用标称、无相位线不精修、电平不用相位线、相位线不要求时长、不查包络、白阈值取中点、永不拉伸、图像起点取第一条脉冲、频率符号反、标称判定要求双向、不准漏脉冲、多行滞后精修关掉、静音不拒，均变红；worker 不读 `lpm` / `format`、页面不发 `ioc`、滑块不平移、电平来源说反，e2e 均变红）。**边界**：**没有「标准答案」图可逐像素对照**（SigidWiki 页面给的缩略图是瀑布图，不是解码结果），真实录音只验证了结构与人眼可读；起始音 / 停止音不参与触发（停止音 450 Hz 在图像末尾表现为黑条）；**不支持 LSB 接收**（黑白会倒过来）与**彩色传真**；强噪声下相位差解调有尖峰、没有做中值滤波；相位线行首位置的误差约 ±5 个像素（0.3% 行宽，前沿有 1.4 ms 的上升时间）；没有相位线时行首位置只能靠用户目测；行速率与 IOC 要用户按电台时刻表选（没有自动识别，240 LPM 的自相关会在 120 LPM 的滞后上也有峰）；卫星 WEFAX（2400 Hz 调幅副载波）不在这里 |
| 抛物面天线 | `/tools#parabolic-dish` · `core/parabolic_dish.rs` | 效率是输入（默认 55% 只是常见量级），表面精度 / 遮挡 / 偏馈 / 双反射面不建模；口径不足 3 个波长时标「增益公式不可靠」 |
| 波导 / 雨衰 / 占空比 / IP3 级联 | `/tools` · `core/{waveguide,rain_fade,duty_power,ip3_cascade}.rs` | 波导只做矩形、TE10、光滑理想表面；雨衰的 P.838-3 与官方验证数据逐组对拍，**P.530-17 部分没有官方数据（当作估算）且 R0.01 要用户自己给**（P.837 未嵌入）；占空比两种窗口口径都做了并写明差异；IP3 只做三阶 |
| 竞赛 SCP 呼号补全 | `/contest-log` · `core/scp.rs` | 官方站保留所有权利且无再分发许可，**本站不带任何 SCP 数据**：候选来自自己日志与自己载入的 `.scp` 文件（只进 IndexedDB，不进备份，不上传）；不做 `.dta`、`SCP.DB`、自动更新；候选按字母序而非出现频率排 |
| 竞赛后分析 | `/contest-log` · `core/contest_analysis.rs` | 与 `score` 共用 `qso_value` / `valid_qsos`，单测断言分析合计 == 记分；「空闲」只是相邻两条通联的间隔；不建模各竞赛自己的休息规则；乘数全集只有 CQ 分区可靠 |
| Cabrillo 导入 | `/contest-log` · `core/cabrillo_import.rs` | 只认「每边一个交换字段」，多字段交换（Sweepstakes / NAQP）明确跳过；加宽松键避免把自己导出的日志再导一遍；**未取到官方规范原文、没用真实 N1MM / DXLog 文件测过**；顺带修了 `8:30` 导出成 `0000` 的缺陷 |
| HamQSL 扩展字段（LIVE-01） | [`/api/solar`](crates/server/src/solar.rs) · [接口说明](docs/reference/api.md) | 后端已新增太阳风、Bz、极光、地磁与噪声、粒子通量、氦线、`k_index_nt` 和 VHF 条件，保留原字段。固定 XML 夹具验收通过（缺字段、负 Bz、多种 VHF 现象）；标量缺测返回 `null`，VHF 状态保留原文。页面接入见 [LIVE-02 至 LIVE-05](#11-实时空间天气与-vhf-开口) |
| NOAA 三日 Kp 预报 | `/api/kp-forecast` · `server/kp_forecast.rs` | 取 JSON 而不是解析三日预报文本（文本无契约）；G 级由前端按 NOAA 标度算，4.67（5-）算 G1 是同一规则推出来的、**未被上游直接印证**；不做 Ap、预报置信度与推送 |
| LoRa 链路与专题 | `/lora`、`/tools#lora` | ToA / 灵敏度逐例对拍，但**未取到 Semtech AN1200.13 原文**；只做 SF7–12；最大距离是自由空间理想值 |
| 现代数字模式专题 | `/modern-digital-modes` | 带宽与类型逐字沿用 `modes.rs` 的 `DIGITAL_MODES`，不另起数字；VARA 闭源免费、其余开源经查证 |
| NTS Radiogram / ICS-213 | `/radiogram`、`/tools#radiogram` | 报头、优先级、HX、检查（check）计算按 ARRL 标准，ICS-213 字段按 FEMA 标准；只做格式与计算，不校验报文内容合规 |
| 国内特色专题 | `/china-ham` | XW-2 / CAS-3 六颗卫星频率取自 BA1DU 的发射设计值（在轨状态以 AMSAT 为准）；409 MHz 公众对讲机依据国无办〔2025〕1 号，正文只写「较低功率」、限值在附件 3，不编精确数字 |
| 主包体积：`erase_components` | `.cargo/config.toml`、`perf-budget.json` | 已启用，`map_view.rs` 的 4 处 `.clone()` 随之改掉；主包 wasm br 2351.2 → 1723.3 KiB（干净 HEAD 上对照 −644 KiB，−28%），完整 e2e 全过、挂载更快，上限收紧到 1 900 000 B 把省下的空间锁住；逐帧热路径仍未压测 |
| 主包体积：分包评估（2026-11-08） | [`docs/engineering/performance.md`](docs/engineering/performance.md) §5.4 | 三步测量做完：①`cargo bloat` 读不了 wasm（`unsupported file format`），crate 级归因改用 `twiggy top` 全量输出按 crate 前缀汇总；②数据段 5,727 段 / 1.64 MB，最大一块是中文词典；③删减实验：去掉 `/nec` 一页 br −3.8%、只留外壳 br −61.5%。**裁定不做 A（多 wasm 模块）**。同日把「中文词典改成运行时语言包」实现了一版，实测**净亏**（wasm −65,458 B br，新增 `data/i18n/zh.json` +94,013 B，中文首访 **+28,555 B**），**已撤销** —— 根因是拆开 brotli 流后各流各自重建字典，省下的不够付新包的账 |
| 全站手机宽度扫描 | `e2e/tests/mobile_overflow.spec.ts` | 全部路由 × 三语 × 320 / 390px；首轮扫出 6 个页面并逐页修完 |
| 横向基础设施 | 搜索 · 存储 · 备份 · 门禁 | 统一搜索（含 `dxcc:` / `band:` / `mode:` 前缀）；`kv.rs` 写入版本仲裁（修「写入后立即刷新丢最后一笔」）与 IndexedDB 权威层；备份按模块勾选；交互页必须有专属 e2e（存量欠账已清零）；体积 / 文案 / 解析 / 像素风校验并入 `cargo make check` |
| 信号听辨向导（S3） | `/signal-id` · `core/signal_id.rs` | 19 个模式的听感特征表（形态 / 节奏 / 占用带宽）＋ 三组条件筛选，末步链到对应解码器页；空结果如实说「条件矛盾」而不猜。单测钉死扇区式筛选与 `pages_exist_in_registry`（所有跳转目标必须在注册表里）；三语文案齐全，e2e 钉死收窄与空态 |
| 测向交汇定位（S4） | `/ardf` · `core/df_fix.rs` | 4 行「坐标 + 方位角 + 误差」→ 加权最小二乘交点、95% 误差椭圆半轴 / 朝向、残差，并给出 Maidenhead 网格；平行方位如实报无解，长半轴 > 50 km 提示几何太差。单测用「目标周边 5 km、间隔 120° 的三次测向」回到目标 10 m 内，并行 / 越界 / 角度回绕都有用例 |
| 方向覆盖（S1a） | `/psk-reporter` · `core/spot_coverage.rs` · `components/spot_coverage.rs` | 把接收台网格按本台为原点分 8 个 45° 扇区，给出报告数与平均 SNR，可按波段筛选；本台网格缺失时提示去填，不硬算。单测钉死扇区边界（337.5 / 22.5 归北）、无效网格跳过、按波段均值；e2e 用桩数据钉死扇区计数与波段切换。**RBN 未接入**（其 spot 没有网格，见「未完成」S1b） |
| WSPR 发端（D3a） | `/tools#mode-encoder` · `crates/wspr` | 消息打包 + 卷积码 + 交织复用解码器同一份 `encode`，4-FSK 用 `synthesize`，导出 12 kHz / 110.592 秒基带 WAV（2.65 MB）。呼号 / 网格 / 功率任一不合法就整条不发并提示。往返闭环由 `crates/wspr` 的 `audio_roundtrip` 与解码器保证，e2e 钉死文件名与**精确字节数**（44 + 162 × 8192 × 2）。主包体积仍在预算内（`size-check` 27 项全过） |
| 模拟中继联网（K1） | `/dv-network` · `core/dv_network.rs` | EchoLink / IRLP / AllStar Link 三套语音网关单列一张表（不与 DMR / D-STAR 混排，单测断言两侧条目不重叠），另加五条接入要点（网关仍占本地频率、呼号验证、DTMF 与节点号、丢包表现、跨境控制操作员）。正文 en / es 译文齐全，e2e 断言分表与要点 |
| 麦克风录音机（D5） | `/sdr-waterfall` · `pages/sdr_waterfall/sdr_waterfall_page.rs` | 监听中点「录音」开始累积 PCM，点「结束并保存」把缓冲转成 WAV（采样率取 `AudioContext` 的实际值，16 位单声道）。实现用 `ScriptProcessorNode` 而不是 AudioWorklet：后者要额外 JS 模块与异步加载，这里只需要按块拿 PCM；script processor 必须接到 destination 才会被驱动，中间串一个零增益 `GainNode`，否则麦克风会直通扬声器啸叫。缓冲用 `RwSignal` 而不是 `Rc<RefCell>`（`Closure` 要求 `Send + Sync`）。e2e 用假音频设备录约 1 秒，钉死文件名、>8 KB 与样本部分为偶数，`--repeat-each=3` 稳定。**没做**：录制时长上限、录完直链到解码器（页面只用一句提示说明用途） |
| 呼号查询三合一（S6） | `/callsign` · `core/callsign_insight.rs` | 查到呼号后补三行：日志里的通联次数与最近一次（日期 / 时段 / 波段）、从本台看的方位、大圆距离；没有本台网格时只答「打过几次」并提示去填，方位留空不猜。**顺带修掉一个既有缺陷**：结果区整列标签原来直接写中文字面量，英文界面下不翻译，已改为语义 key + 渲染时 `t()`。5 个单测钉死大小写 / 空格匹配、同日按时段排序、无网格降级、方位落在东侧 2000 km 量级；e2e 钉死三行与空态 |
| NEC 设计存档对比（S7） | `/nec` 设计存档 · `pages/nec/design_archive.rs` | 勾选两份存档并排比较：设计频率 / 地面模型 / 最大增益 / 前后比 / 驻波比 / 辐射效率 / 最大增益仰角，差值列为「后者减前者」。两份都在本地重新求解，选满两份才跑。**频率或地面模型不同时页面明确警告**——否则「八木 6.86 dBi < 偶极 7.96 dBi」会被读成八木更差，实际是自由空间 vs 理想导体地面。e2e 钉死 7 项指标与这条警告 |
| 噪声本底记录（S5 相对版） | `/sdr-waterfall` · `core/noise_floor.rs` | 从 Web Audio 的 dBFS 频谱取 **10% 分位**作本底（均值会被同频强信号抬高十几 dB），另给 99% 分位与「本底 +6 dB 以上」的 bin 占比；记录按标签存 localStorage（最多 100 条），相邻同标签给出差值。**只做相对比较、不给 dBm**。5 个单测钉死分位、占用率、静音帧与差值；e2e 只覆盖「无频谱时如实提示」——成功路径依赖浏览器音频栈的启动时序（试过 `--repeat-each=3` 全红），不能当硬断言，算法不靠它 |
| e2e 覆盖门禁 | `crates/tools/src/e2e_coverage.rs` · `Makefile.toml` | 把「每个交互页都有专属 e2e」从口头规矩变成硬校验：`coverage-targets.json` 的每条 journey 的 `grep` 必须能在 `e2e/tests` 的 spec 里命中，作为 `e2e-check` 挂进 `cargo make check`。**第一次跑就抓到两条失效条目**：手机宽度用例的标题是模板字符串插值（`（${name}）`），清单里却写死了渲染后的「（中文）」，已改成前缀匹配。临时塞错一条 grep 验证过门禁确实会红。只做正向校验，不反推「每个路由是否都有用例」——后者要靠白名单排除纯展示页，误报率高于收益 |
| Feld Hell 发端 | `/tools#mode-encoder` · `crates/hell` | 直接复用解码器的 `modulate`（自绘字库 + 7×7 点阵合成），导出 8 kHz 开关键控 WAV；字库里没有的字符跳过。往返由 crate 内 `modulate → decode_audio` 单测保证，不需要外部参考向量；e2e 钉文件名与非空。**之前误判为「需先有标准 Hell 字库」——字库本来就是解码器的一部分，一直具备条件** |
| NAVTEX 发端（D3b） | `/tools#mode-encoder` · `crates/navtex` | 报头（台站字母 / 类型字母 / 两位序号）可配置：`synthesize_message` 复用解码侧 `message_codes` 与 `encode_char`，合成 100 波特 FSK 基带 WAV；`synthesize` 改为它的固定报头包装，原有样本生成行为不变。往返单测断言解码端把 `F` / `B` / 42 与正文原样读回。页面三个字段任一非法即不产出音频 |
| 覆盖图的地图与 RBN 粗方位（S1b 收尾） | `/psk-reporter` · `/rbn` · `components/spot_coverage.rs` | PSK Reporter 的接收台按网格中心落到共享 `MapView`（点只表示位置，没有强度）；RBN 的 spot 没有网格，按 DXCC 实体中心换算成 4 位网格，组件用 `coarse` 明确标注「粗定位」，且因接口没有时间戳不画时段条。`/psk-reporter` 因此拆成文件夹模块（页面 + `coverage_map`）。e2e 钉死点数、粗定位提示与「时段条不出现」 |
| 方向覆盖的时段分布（S1b 部分） | `/psk-reporter` · `core/spot_coverage.rs` | 报告按 UTC 小时分桶（`Coverage.hourly` + `busiest_hour()`），页面画 24 格时段条并标出最忙时段；小时由接口时间戳纯算术换算，不经本地时区。单测钉死越界小时取模与「无报告时无最忙时段」，e2e 钉死 14:00 UTC 那条 |
| 竞赛赛前目标与配速（D2） | `/contest-log` · `core/contest_pace.rs` · `contest_log/pace.rs` | 目标 QSO 数与计划时长随场次持久化（`Session` 加 serde default 字段）；赛中用线性进度算「应完成 / 领先落后 / 当前速率 / 剩余时间需要的速率 / ETA / 预计总量」，每 60 秒刷新一次，到点或超额时如实说「已达到目标 / 计划时间已用完」。单测钉死 0 时长、时间用完、负已用时间等边界；e2e 用未来起始的场次种子钉死「领先 2 条」 |
| DXCC 申请记录表（D1） | `/log` 奖状面板 · `core/award_apply.rs` | 每个实体取一条代表通联（**已确认优先、其次最早**），列出实体 / 呼号 / 日期 / 波段 / 模式 / 确认途径，可导出 CSV 作核对清单。**不宣称能直接上传**：ARRL 在线申请没有公开格式，页面正文写明这是逐条核对的清单。单测钉死优先级、去重与排序，e2e 钉死「JA1ABC 被已确认的 JA1XYZ 取代」与 CSV 下载 |
| 方向增益（S2） | `/nec` · `core/antenna_coverage.rs` · `pages/nec/direction_table.rs` | 按 [`docs/domain/antenna-coverage.md`](docs/domain/antenna-coverage.md) 实现：每个 DXCC 实体一行，给方位 / 大圆距离 / 该方向增益 / 相对峰值损失；两种口径（各仰角最大值 / 水平面切面）；本台网格缺失时不硬算，收起时不渲染表格。8 个单测钉死插值、峰值选取、前后比与排序；e2e 钉死提示文案、340 行与「换地面模型数值跟着变」。**已知边界**：`pattern3d` 10° 网格会低估窄波束峰值（设计说明的方案 B 待实测后再决定），实体中心对大国误差可达 10° |
| 低频段（2200m / 630m） | `core/bands.rs` · `core/bandplan.rs` · `/compliance` | `AMATEUR_BAND_EDGES` 补 135.7–137.8 kHz 与 472–479 kHz，`BAND_PLANS` 各补一段「仅 CW / 窄带数据」（LF 标 e.i.r.p. ≤1W，正文 en / es 已译）。`band_of`、日志体检、互调标注、竞赛波段统计、CHIRP 导出随之支持；`/compliance` 对 0.136 MHz 给出「可用 / ≤1 W / 5.67A / 需协调」。单测守住 edges ↔ band_of ↔ bandplan 三方一致，e2e 钉死波段卡片与合规结论 |
| i18n 重复 key 门禁 | `crates/tools/src/i18n.rs` | 解析前用 `MapAccess` 走一遍原始 JSON，检出同一对象内的重复 key（`serde_json::Map` 会静默覆盖，之前两次踩坑就出在这里）。`load_entries` 直接失败并列出 key；单测覆盖顶层 / 嵌套 / 数组内重复，且值里出现同名文字不误报。临时塞一个重复词条验证过门禁确实拦下 |
| EME 计划器（月位 / 月相 / 回波多普勒 / 共同窗口） | `/eme` · `core/moon.rs`（月球算法）· `core/eme_plan.rs`（输入校验与组装）· `pages/eme/{modern,pixel}`（共用计划器状态） | 月球位置取 Schlyter 低精度公式，站心量严格带视差，距离变化率用 ±30 s 中心差分。页面给本台（可选加对方）此刻的方位 / 仰角 / 月距 / 相对平均月距的路径损耗 / 回波多普勒（8 个频段）/ 月相，未来 24 小时月球在地平线之上的时刻表，以及本台与共同窗口（1 分钟分辨，最低仰角可调）。现代风新增分段剖面和窄屏行卡，增量为视图、样式和词条，无重计算可拆至 Worker；见[整改清单](docs/design/modern/s9-eme-page-redesign.md) §13 与[体积预算](docs/engineering/performance.md) §5.2。**验证**：对拍 JPL Horizons（DE441）的 48 个站心参照值（三个半球 × 2025–2031 年 + 北京 1992–2056 年抽样）：最大误差角度 0.053°、月距 0.12%、变化率 0.0018 km/s、受照 0.70 个百分点；e2e 的期望值全部来自 Horizons。**不收**（没有可对拍的来源）：月面噪声温度、绝对路径损耗、天平动衰落、法拉第旋转。**边界**：真仰角不含大气折射；UTC 直接代力学时（差 0.01°）；精度够 50–432 MHz 阵列，10 GHz 级抛物面（波束约 0.5°）不够；对方 Doppler 与双站联合补偿没做 |
| 共模扼流圈（ferrite 抑制） | `/tools#common-mode-choke` · `core/common_mode_choke.rs` | 选磁环与穿孔匝数，估算 160–6 m 各波段（以中心频率代表）的 \|Z\|、R、X、电阻占比与插入损耗（按纯电阻回路）。数据是 Fair-Rite 官方零件页的复磁导率 CSV（43 号、61 号，只嵌入 ≤ 300 MHz 的点；再高是尺寸谐振与夹具影响，不收），`Z = jωL0(µ' − jµ'')`，Ae / le 复用 `toroid::CORES`。验证：独立 Python 脚本（自带对数插值）算出 5 组 R / X 入单测，10 kHz 处电抗与厂商 AL 一致；e2e 钉死 40 m / 20 m / 160 m 的整行数值。**边界**：不含匝间 / 对地杂散电容，自谐振点之后真实阻抗会下降，所以高频端与大匝数偏高、不给自谐振点；复磁导率是小信号、25 °C、无直流偏置下测的；回路阻抗用户自填（默认 50 Ω 只是厂商口径）；只有 43 / 61 两种材料，**Amidon 型号仍未收**（见「未完成」）；2 m 及以上、2200 m / 630 m 不在表内 |
| FM 预置补 AO-123（ASRTU-1） | `core/sat_doppler.rs`（`PRESETS`）· `core/satellites.rs` · `/satellites` | NORAD 61781，上行 145.850 / 下行 435.400 MHz（V/U FM，67 Hz 亚音）。两个独立来源核对：SatNOGS DB 的 FM 转发器条目与 IARU 业余卫星频率协调页（序号 830）；Celestrak 业余组里有它的 TLE（服务端 `sat_track` 按 NORAD 号取）。单测把预置频率与 `SATELLITES` 人工表逐项对照，上行护栏对它放行；e2e 钉死选中后带出 NORAD 与上下行频率。**边界**：不给发射机功率与开机时段（IARU 页没有写），页面只说「当前是否开机请看 AMSAT 状态页」；没有真机验证上行写入，没有实收。其余 FM 候选（AO-27、LilacSat-2、CAS-3H、PO-101 等）的取舍理由见「未完成」的 SatNOGS 转发器库条目 |
| 线性转发器补 JO-97 / TO-108 | `core/sat_transponder.rs` · `/satellites` 线性调谐 | 通带取自 SatNOGS DB，并用 IARU 业余卫星频率协调页当第二来源核对：JY1SAT 下行 145.855–145.875、反相上行 435.100–435.120；CAS-6 下行 145.925 / 上行 435.280（通带中心）。独立 Python 脚本算出 6 个映射点入单测，上行护栏扫描纳入这两颗；e2e 钉死 NORAD、通带文本、中心点映射与 +1 kHz 反相联动。**逐条过滤的理由写在模块头**（FO-82 日心轨道、QB50P1 / UKUBE-1 无出处、QO-100 静止轨道、CAS-11 / PRECURSOR 未发射，都不收）。**边界**：没有真机验证上行写入 |
| `check-ui` 原生控件封闭清单加条数 | `crates/tools/src/ui_check.rs` · `docs/ui/pixel.md` §10.2b | `NATIVE_CONTROL_ALLOWED` 从「文件 + 理由」改成「文件 + **精确命中行数** + 理由」，多一处、少一处、写光了（过期例外）都红；漂移判定抽成纯函数 `native_control_drift`，单测钉死三个方向。**变异验证过**：故意把 `palette.rs` 的登记数改成 2，`check-ui` 报「2 → 1」后红，还原即绿。pixel.md 的例外表加了「处数」列与它对账 |
| FT8 基带发端 | `/tools#mode-encoder` · `crates/ft8` | 报文单独一个输入框（标准报文 `CQ BG1AAA OM89`，认不出标准格式就回退自由文本、最多 13 字符，空报文 / 超长 / 非法字符报错），复用解码器同一份 `encode` → `ft8_encode` → `synthesize`，导出 12 kHz 整个 15 秒时隙（基频 1500 Hz，信号约 12.6 秒、前后各约 1.2 秒静音）。往返闭环由 `crates/ft8` 的「编码 → 合成 → 解码」单测保证（本次追加页面默认报文、整时隙样本数 180 000、不可编码报文返回 `None` 三条）；e2e 钉死 `ft8.wav` 的**精确字节数**（44 + 15 × 12000 × 2）与不可编码报文的提示。**之前误判为「缺参考向量」—— 编码链路早在做解码器时就有 19 个单测对拍**。**没做**：FT4 发端（FT4 解调尚未在真实信号上验证）、多时隙连续发、与电台 PTT / 时钟同步联动（播放时自己对 0 / 15 / 30 / 45 秒） |
| 字体许可证版权行核对 | `public/fonts/LICENSES` | Bricolage Grotesque：版权行与 Google Fonts 的 `ofl/bricolagegrotesque/OFL.txt` 首行及字体文件内嵌 name 表 ID 0 逐字一致（原先对），但上游**没有声明 Reserved Font Name**，原先写的 "Bricolage Grotesque" 保留字体名已更正。**IBM Plex Mono 原先写错了**：许可文件里的版权行是 `Copyright © 2017 IBM Corp. with Reserved Font Name "Plex"`（Google Fonts 与 IBM 官方 `IBM/plex` 仓库首行逐字一致），而 `Copyright 2017 IBM Corp. All rights reserved.` 只是字体文件内嵌的元数据措辞，已改为前者并把后者作为注解保留；原先附录里的商标句在两处上游都找不到，已删除。核对用的是 fontTools 读 woff2 的 name 表 + 上游原文 |
| 软件许可页入口（原条目前提不成立） | 页脚 · `kit_modern/footer.rs` `app/pixel_footer.rs` | 原条目称 `/license.html` 只有 ⌘K / 直接 URL 能到。实际两套皮肤的页脚都有 `/license.html` 链接，`navigation.spec.ts` 的 `footer a[href="/license.html"]` 已覆盖点击，无需再加目录面板入口，条目撤销 |
| 台站链路预算向导 | `/tools#station-link` · `core/station_link.rs` · `pages/tools/station_link.rs` | 把发射功率、发射馈线、两端天线增益、路径（自由空间 + 附加损耗）、接收馈线、接收机 NF、外部噪声 `Fa`、带宽与所需 SNR 串成一条链，输出余量、到达 SNR、最远距离、所需功率，以及五个环节各自单独做到理想后多出的余量（**回收潜力**）并降序排名。馈线损耗复用 `feedline_loss_db`，FSPL 复用 `link_budget`，不另起常数。信号与噪声都折算到接收天线端子，噪声按 `f = Fa − 1 + L·Fr` 累加，所以排名随 `Fa` 翻转：外部噪声大时接收馈线与 NF 几乎不花余量、只有热噪声时一比一——这正是 HF 上「馈线损耗无所谓」而 VHF / UHF 上相反的原因。验证：不共享公式的 Python 原型（逐级功率累加，与闭式相对误差 4e-16）给出全部锚点；单测含往返（最大距离 / 所需功率代回余量为 0）、回收潜力与闭式逐位一致、非法输入与近场标记；e2e 期望值取自 Python 原型。**边界**：路径只有自由空间（不含天波、绕射、多径，`max_dist_km` 只是「FSPL 用完余量」的距离）；`Fa` 可自填或选 P.372 人为 / 银河预设，留 0 对 HF 与嘈杂环境偏乐观；不含冷天空（卫星 / EME）、失配与极化损耗（请并入附加损耗）；近场（< 10 个波长）只标记不修正；各模式的所需 SNR 门限不内置；回收潜力是各环节单独换成理想的上限、彼此不可加 |
| ATU 覆盖综合（D4 的一半） | `/tools#atu-synth` · `core/atu_synth.rs` · `pages/tools/atu_synth.rs` | 给定负载阻抗矩形区域（R 对数 7 点 × X 线性 9 点）、元件范围与 Z0，逐波段（160–6 m，下沿 / 中心 / 上沿三频都满足才计入）判定 Pi 低通 / T 高通三元件网络能否把整片区域匹配到 Z0；多出的一个自由度取「虚拟电阻 Rv」沿对数网格扫 400 档（单段 Q 到约 30），任一档元件值落进范围就算覆盖。另给每个波段电容 / 电感的**必要下限**（各自必要、合起来不充分，充分性看覆盖点数）；容性负载下会出负电容的组合如实判不可行。验证用往返：`input_impedance` 逐元件正向电路分析（独立于闭式推导），5000+ 个解代回应得 `Z0 + j0`；另有手算锚点与 6 组独立 Python 对拍。**边界**：Pi-L 不做（后接电感是抑制谐波的设计选择、没有唯一解）；2200 m / 630 m 不做（元件范围对不上）；元件按理想无损处理，不含杂散电容、自谐振与损耗；负载与频率无关 |
| 现代风裸表格滚动容器的键盘可达 | `ui/table/scroll_region.rs` · `scroll_overflow.rs` · `table_section.rs` · `pages/reference.rs` | 抽出 `ui::ScrollRegion`：溢出时自动补 `tabindex="0"` + `role="region"` + 可访问名，不溢出不进 Tab 序；溢出检测（`ResizeObserver` 与句柄释放）从 `Table` 抽成 `use_scroll_overflow`，两者共用一份实现。`TableSection` 现代风分支与 `/reference` 的两处手写 `md-table-scroll` 改走它（没有新增 / 删除 `md-*` 类）。e2e 在 `modern_breakpoints.spec.ts` 的 320px 用例里逐个断言溢出容器的三个属性，**变异验证过**（把 `tabindex` 改成 `-1` 即红）；`/eme` 现代风 390px 用 axe 复测 `scrollable-region-focusable` 零违规；现代风 `modern_a11y` / `mobile_overflow` 与 `i18n_layout` 全绿；`Table` 容器的 `aria-label` 随后也改成跟 `role` 走（不溢出时名字只留给内层 `<table>`），与 `ScrollRegion` 同一口径 |
| MFSK / THOR 解码 | `/mfsk-decode` `/thor-decode` · `crates/mfsk` · `crates/thor` · 各自的 `*-worker` | MFSK 4 / 8 / 11 / 16 / 22 / 31 / 32 / 64 / 128 与长交织 64L / 128L，THOR micro / 4 / 5 / 8 / 11 / 16 / 22 / 25 / 32 / 44 / 56 / 25x4 / 50x1 / 50x2 / 100（含 K = 15 的高速模式与二次信道 ID 信标）。转写自 fldigi（GPL-3.0，整个 crate 按 GPL-3.0）；卷积码 / Viterbi / 交织器 / Varicode 在 `ham-web-mfsk`，与 DominoEX 的 FEC 模式共用。**验证四层**：与 fldigi 上游代码逐位对拍（`upstream_xcheck`）、真实录音（gMFSK / G4WNC）、fldigi 4.2.13 自己的收发端双向验证、合成往返；数字与复现命令见 `crates/mfsk/reference/` 的两份 README。**边界**：THOR 用硬位判决（白噪声下实测不输 fldigi 的软位路径，所以不做）；没有长的 THOR 真实录音；MFSK4 / 8 的交织深度 fldigi 与 gMFSK 不一致，两种都试；THOR56（16 kHz、符号长 290）只在合成录音上验证过；协议与门限见 [`docs/domain/decode-worker-protocol.md`](docs/domain/decode-worker-protocol.md) |
| MFSK / THOR 接收前端 | `ham_web_mfsk::{track, front}` · 两个 `rx.rs` | **漂移跟踪**：按块测符号边界与音调梳偏差，拟合 1–3 阶平滑曲线（BIC 选阶；拟合不可信或修正太小就逐位退回不跟踪）；短录音块长缩短；MFSK 估出 ≥ 1500 ppm 的时钟误差时把录音重采样回名义时钟再解一遍（时钟误差会把音调频率一起缩放，而中心频率检测在跟踪之前）。**中心频率**：探测窗口在格内抖动抽样（避免与周期重复的报文混叠）；MFSK 用前导 / 冲刷的最低音调当锚（短报文只用少数音调时评分定不准梳）；MFSK4 / 8 的交织深度按平均路径度量择优。**窄带载波**：整段估载波，不比信号强的在功率域减掉、更强的抹掉该音调位（载波与信号等功率时 fldigi 一遍也解不出）。**边界**：时钟跳变与不超过半个音调间隔的突然跳频能解，超过半个间隔不能；±12000 ppm 的长录音不行；载波比信号强 12 dB 且噪声大时不行；自动检测中心频率那一步不做载波处理（有载波请手填）；没有锚（录音从发射中途开始又没有冲刷）时评分核对仍可能偏。机制与取舍写在各函数的文档注释，实测数字见 [`crates/mfsk/reference/fldigi_web/README.md`](crates/mfsk/reference/fldigi_web/README.md) |
| 天线补充专题（垂直天线与地网 · 陷阱 · 对数周期 · dBi / dBd 口径） | `/antenna-topics` · `core/antenna_topics.rs` · `pages/antenna_topics.rs` · `nec/reference/antenna_topics_necpp.py` | 阅读型，四块各一个 `ConceptsSection` + 要点列表。**写进去的数字都有出处，没有出处的写成定性**：垂直天线 / 偶极子 / 下垂地网 / 反射增益的数字由独立的 necpp（PyNEC 2.4.0）核对（单测钉死文字与脚本输出一致，脚本改了要同步）；LPDA 的 Carrel 设计式写成 `lpda_design`，对着 Carrel 1961 与 Cebik 的整理逐项核对；FCC 对 AM 广播地网的要求逐字取自 47 CFR §73.189(b)(4)；陷阱的定性结论来自 ARRL《QST》1996 年 11 月 Lab Notes 与 ARRL Handbook；增益 / 远场距离 / 替代法来自 IEEE Std 145-2013。三语齐全。**边界**：地网根数与效率的具体百分比、LPDA 的增益数值没有可核对来源，一律定性；下垂地网的 50 Ω 是自由空间结果，近地会变；NEC 数字是另一套 NEC-2 实现的计算，不是实测 |
| 知识库正文：`concat!` 拼中文 | `crates/core/src` · `crates/tools/src/knowledge_i18n.rs` · `e2e/tests/knowledge_concat.spec.ts` | 译文以运行时整句为 key，而导出工具按行取字面量，`concat!(…)` 写的正文在词典里只有片段、命中不到，英文 / 西语界面整段停在中文且没有任何报错。**规则**：知识库正文一律写成单个字面量（不改工具去模拟编译期拼接，免得两处各维护一份「怎么拼」）。**门禁**：`knowledge-i18n-check` 先扫 `crates/core/src`，任何拼中文的 `concat!` 直接红并列出 `文件:行号`；e2e 每页取一条原先拼接的句子，en / es 下译文必须出现、原中文必须消失。**边界**：门禁只管 `crates/core/src`（正文的唯一来源）；合并后的译文句内衔接没有母语审校 |
| NEC 传输线：交叉线 / 同段并联 / 线长符号（LPDA 模型） | `crates/nec/src/nec.rs` · `nec_templates.rs`（`lpda-14-28mhz`）· `reference/tl_necpp.py` · `reference/necpp_deck.py` · `examples/deck_report.rs` | `TL` 的 `Z0` 为负（NEC-2 约定）= 交叉线：把一端的两根导体对调，`.nec` 导入保留符号、导出写回（恒等式：交叉线 ≡ 同一条线再加半个波长）；同一 `(段, 位置)` 上的端口与激励源共用一个间隙电压并加电流守恒（NEC 的口径是并联，以前是串联叠加）；线长符号改正（旧实现等效于负电长度，只测 λ/4 与 λ/2 所以从没红过）；端口落在导线端段内部时不再放开端点，只有恰好在端点上（`at = 0` / `1`）才放开。**对拍**：与 necpp（PyNEC 2.4.0）比两根平行振子 96 组（共段 / 分段、六个 `Z0`、自由空间与理想地）：共段 `ΔZ/\|Z\|` 中位 1.7%、最坏 8.6%，分段中位 4.1%、最坏 18.8%，增益差 ≤ 0.48 dB；8 元件 LPDA 12 组阻抗差最坏 20%、增益差 ≤ 0.16 dB。**LPDA 模板**：τ = 0.90、σ = 0.16、12 根振子，11 条 `Z0 = −150 Ω` 的交叉线、激励在最短振子；五个频点与 necpp 阻抗差 ≤ 2%、增益差 ≤ 0.06 dB；`Z0 = 150 Ω` 只是让馈电阻抗落在 110–130 Ω，**不是最优设计**。**边界**：`TL` 两端并联导纳（`F3`–`F6`）仍不支持；没建模 LPDA 后方的终端支节；12 元件共 180 段（上限 200）；LPDA 增益与 σ、τ 的关系曲线没有可程序化引用的数据。机制见 `nec.rs` 的文档注释 |
| MFSK / THOR 图片模式 | `crates/mfsk/src/picture.rs` · `crates/thor/src/picture.rs` · 两个 `rx.rs` / `tx.rs`（`encode_picture_audio`）· `components/common/decoded_pictures.rs` | MFSK 16 / 32 / 64 / 128 的 `Pic:<宽>x<高>[C][p<2|4|8>];` 与 THOR 11 / 16 / 22 / 25 / 32 / 44 / 56 的 `pic%<码>` 报头 + 模拟调频图像（彩色每行 R / G / B 三遍）。MFSK 由报头位置推图像起点；THOR 先找同步音，用它的频率反推中心频率。页面显示图片、可下载 PNG，正文里去掉图像段乱码、保留报头。**验证**：fldigi 4.2.13 桌面版的真实图片录音（MFSK16、THOR16 / 25，四个象限中心与预期相差 ≤ 1）、fldigi 发端的图片逐字节与原图比（THOR 上本仓平均误差 2.0–14.0，fldigi 自己的接收机 2.2–40.7）、本仓发端往返。**边界**：只在模式的标称采样率上解图（别的采样率只给文本）；没有真实电台的图片录音；没有 fldigi 里的图像校正；THOR 的报头没有同步音（被噪声吃掉）时当普通文本；MFSK 的 `p4` / `p2` 快速模式 FM 带宽不够、边沿很糊（fldigi 自己的接收机一样）。数字见 `crates/mfsk/reference/fldigi_web/README.md` |
| 大气噪声（ITU-R P.372 第 5 部分）与多噪声合成 | `core/src/atmospheric_noise.rs` · `atmospheric_coeffs.rs`（生成物）· `core/reference/p372_coeffs.py` · `p372_check.py` · `pages/tools/{station_link,external_noise}.rs` | 雷电引起的大气噪声：中位 `Fam` 与上下十分位，按月 / UTC 小时 / 纬度 / 经度 / 频率给出，接进台站链路预算的「外部噪声来源」下拉，并有独立工具 `/tools#external-noise`（11 个业余波段的大气 / 人为 / 银河与合成值及主导来源）。系数表由 `p372_coeffs.py` 从 ITU-R SG3 公开仓库 `ITU-R-HF` 的 `P372/Data` 抽出，算法逐行对照官方 `Noise.c`（14.3）；**许可**：该仓库 README 允许实现者免版权声明地使用，**没有**使用推荐书 PDF 的图。**验证**：`p372_check.py` 把官方源码编成命令行程序，大气噪声 235 872 组与合成 334 152 组**最大差 0.0（逐位相同）**；对拍网格含非 15° 整倍数的经度与带小数的小时（整倍数网格测不出本地时折算的截断顺序，曾因此漏过一个最大 32 dB 的缺陷），官方源码固定在 `OFFICIAL_SHA`。系数表存 `f64` 原样（`f32` / `i16` 省体积都破坏逐位一致，见 [`docs/engineering/performance.md`](docs/engineering/performance.md) §5.6）。**与正文不同处**：官方程序对银河噪声不分频段（正文说 10 MHz 以下被电离层屏蔽），本站跟官方程序；合成取 `min`（注释写 Worst-case，代码是 `min`）。**没做**：幅度概率分布（APD）与脉冲成分、室内与局部地形、`P.372-18` 的新常数（仓库那份对应 P.372-14，18 版只改了表述，未核对）、`duss` 表。官方 `ReadFamDud()` 的月份 0 起、`fakp` 的 reshape 顺序等坑都写在模块注释里 |
| 地波场强（ITU-R P.368 的 LFMF 平滑地球法） | `core/src/ground_wave/` · `core/reference/lfmf_check.py` · `examples/lfmf_dump.rs` · `pages/tools/ground_wave.rs`（`/tools#ground-wave`） | 移植 ITU-R P.368-10 的官方源码（NTIA/ITS；**许可**：NTIA 雇员作品不受版权保护并允许免版税衍生，要求改动处注明、致谢 NTIA；P.368 的 PDF 本身仍是 All rights reserved）。两条解法自动选择（平地 + 曲率修正 / 残留级数），返回场强、基本传输损耗、接收功率与所用方法；页面按频率 / 距离 / 极化 / 两端天线高度 / 功率 / Ns 计算，地面类型取 P.368 图 1–9 的 9 组常数（出处 ITU-R R-HDB-59 表 2；平均盐度海水取 εr = 70，与图题和 P.527 一致）或自填 εr / σ，并列出 1–1000 km 十个距离的衰减表，场强低于 −40 dB(µV/m) 时加提示。**验证**：`lfmf_check.py` 用 clang 编译官方原件，与本站比 4458 组，主网格最坏差 4.8e-8 dB、边界角点 3.9e-5 dB；e2e 期望值取自官方程序。Airy 系数表用脚本从 `Airy.cpp` 抽出而不是手抄。**没做**：ITU 区域地面电导率图（没有可程序化引用的数据，推荐书 PDF 也是 All rights reserved，所以让用户填）、海陆混合路径、地形起伏——原件本身也只做平滑球面 |
| 流星雨时刻表（IMO） | `core/src/meteor_showers.rs` · `components/meteor_shower_section.rs` · `/events` · `/meteor-scatter` | IMO《Meteor Shower Calendar 2026》表 5 的 37 条（不含全年弥散的 Antihelion Source 与日间前向散射用的表 7）：代号、中英文名、活动期、峰值、λ⊙、赤经赤纬、进入速度、星等指数、ZHR。**许可**：IMO 允许署名、不暗示背书地「use, reproduce and share」年历数据，这里只取数值字段做站内呈现，页面与卡片都有署名行。按「正在活动」或「30 天内到峰值」筛选、按倒计时排序（逻辑在 `core` 的 `timetable()`，页面只渲染）；峰值已过但活动期未结束的写「峰值已过」；活动期跨年的按年末 / 年初两段判定。**边界**：峰值日**只对 2026 年精确**（峰值由太阳黄经决定，换年会差一天上下）；没有收 IMO 的爆发预报、月球干扰、表 6 逐日辐射点与表 7 日间射电流星雨。中文名走 `core_text_tracked` 词典（en / es 译名各 37 条）；e2e 固定 UTC 时钟，需在带 postbuild 词典的 release 产物上跑 |
| 铁粉芯（Micrometals）补进磁环库 | `core/src/toroid.rs` · `core/src/common_mode_choke.rs` | 补 12 个铁粉芯（`-2` 材料 5 个、`-6` 材料 7 个），AL / Ae / Ie / 尺寸取自 Micrometals 官方 product finder，公差取官方 RF 目录的 MAGNETIC TOLERANCE 表；不用 Amidon 的型号做料号（同一批磁芯的分销型号，两套编号各错一半不如只留一套）。两家厂商都没有数据使用条款，规格数据按 Fair-Rite 先例标「厂商页面 + 料号 + 核对日期」，不说「有许可」。粉芯的校验改查几何恒等式 `Ae ≈ H·(OD−ID)/2`、`Ie ≈ π·(OD+ID)/2`（`AL ≈ µ0·µi·Ae/le` 只对铁氧体成立；`AL ∝ Ae/le` 在大环上同材料就有 ±10% 散布，查不出抄错反而误伤）。**边界**：粉芯不进共模扼流圈（没有复磁导率表，页面按 `material().is_some()` 过滤）；没有 Q 曲线与磁通饱和 |
| `Select` 重开后的 `aria-activedescendant` | `ui/select/select_root.rs` · `select_item.rs` · `e2e/tests/select.spec.ts` | 选中一项后在退场动画内立刻重开，高亮 id 指向已卸载的旧行。**根因不是 `NodeRef` 残留**（最初的假设，补上守卫后仍红）：`SimpleSelect` 的选项是响应式闭包，选项随当前值变化时（`/log` 的「模式」会把当前值补进选项）整批 `SelectItem` 被重建、换新 id，而高亮 id 只在打开时算一次。修法：高亮行卸载时 `SelectItem` 清掉 `active` 并自增 `SelectCtx::reprime`，根组件按代际号重新定位到当前选中行。新用例「选中后再次打开」每种用法 × 两套皮肤各连开合 3 轮，断言指向的 id 与当前选中行一致且真实存在；修复前 5 个组合全红、修复后全绿。此前 `select.spec.ts` 都在「首次打开」或「等收起后再开」的路径上，所以没拦住。**没做**：打开着的列表被重建时，用户用方向键移动过的高亮会回到选中行（旧行已不在，无处可留） |
| 像素风「16 位电台前面板」 | `style/pixel/radio.css` · `components/radio/` · `ui/{led,readout,knob}.rs` · `core/src/rig_panel.rs` | 按 canvas「Pixel Rig」逐项落地并验收：恒暗屏幕层与 LED 四义（11 套配色派生）、七段读数 / S 表（S9 = 合格线，带峰值保持）/ 刻度尺；通用控件换皮（拨杆开关 + 绿灯、波段键每键一灯、按键灯位、24 格调谐推子、80px 旋钮 + 读数屏、统计格七段小屏、L2 与对话框螺丝、Toast 电报条）；外壳（手机顶栏电台站标 + LV 读数、底部 Tab 灯 + 文字、桌面顶栏换台刻度尺 + HUD）；页面（首页主显示屏、练习 LOCK / QRM 与连对 S 表与解析上屏、考试 ON AIR 头部与手机端铺开的答题卡、成绩 QSL 卡、搜索扫描面板与匹配度信号格、404 无信号、抗干扰双屏）；叙事改成电台语言（含曾用名搜索）。样式表预算因此从 55,000 B 放到 57,400 B（原因与回收尝试见 [`docs/engineering/performance.md`](docs/engineering/performance.md) §5.2）。与 canvas 冲突的五处决定与「只写真的」的改写见 [`docs/ui/decisions.md`](docs/ui/decisions.md) §11.6，组件见 [`docs/ui/pixel.md`](docs/ui/pixel.md) §3.4 |
| GB 8702 公众暴露距离（D6） | `/tools#rf-exposure` · `core/rf_exposure.rs`（`assess_gb8702_public`）· `/safety` | 只收 GB 8702-2014 公众曝露 30–3000 MHz 一行（0.4 W/m²，与 `/safety` 正文同值，`knowledge_consistency` 对拍），远场 S = P·G/(4πd²)，输入按 6 分钟平均功率；段外（含 HF）与非法输入返回 `None`，页面明说「不给国内结论」，不退回 FCC 的数。FCC 结果仍在，排到后面并标「仅作对照」。**验证**：期望值来自独立 Python（100 W / 0 dBi → 安全距离 4.46 m、10 m 处 0.0796 W/m²）；安全距离代回密度等于限值；与 FCC 的距离比**按频段分别钉死**（146 MHz √5、435 MHz √7.25、2.4 GHz √25）；变异验证过（把 0.4 改成 2.0，三个测试变红）；e2e 钉死默认 HF 不给结论、145 MHz 的数、3 m 超限、30 MHz 含端点、5.8 GHz 回到不给结论。**顺带更正**：`/safety` 原文把「差 5 倍」写成 30–3000 MHz 的通则，实际只在 30–300 MHz 成立（435 MHz 为 7.25 倍、1.5 GHz 以上 25 倍），已改并同步 en / es 译文。**没做**：职业曝露、豁免条件、多部发射机叠加、近场修正（GB 8702 在 30 MHz 以下与 3 GHz 以上另有分段，没有逐字核对过的限值表，不外推）；没有占空比输入，SSB / CW 请先用「占空比与平均功率」折算再填 |
| Olivia 文本发端（D10 的 Olivia 部分） | `/tools#mode-encoder` · `core/mode_encoder.rs`（`olivia_text`）· `crates/olivia`（`encode_audio`） | 四个子模式（4/125、8/250、16/500、32/1000），8 kHz 单声道、默认中心频率取子模式表，导出 `olivia.wav`；只发可打印 ASCII 与换行，其余跳过（库对 >127 的字符会悄悄换成 NUL，所以先过滤），过滤后为空或合成超过 `mode_audio::MAX_SAMPLES` 都按「无法编码」报错。**验证**：e2e 对四个子模式钉死精确字节数（期望值由独立脚本按前导 + 块数算出），并把下载的文件交给 `/olivia-decode`（8/250 与 32/1000）读回原文；变异验证过（发端中心频率偏 100 Hz，往返用例死在「解码页读回原文」，文件大小断言照样通过）。**体积**：A/B 实测主包 wasm br +4.2 KiB（2322.9 → 2327.1 KiB，其余编码器库在链接时被裁掉）。**许可**：Olivia 是 MIT，所以能直接链进主包；DominoEX / MFSK / THOR 是 GPL-3.0-only，不能照此接（见「未完成」D10） |
| NAVTEX 发端挪进 worker、主包不再链 GPL（L1） | `crates/navtex`（`encode_message`）· `crates/navtex-worker`（`encode`）· `public/decode-worker.js` · `app/decode_worker.rs`（`encode_once`）· `tools/structure_check.rs`（许可边界） | 此前 `ham-web-app` 直接依赖 GPL-3.0-only 的 `ham-web-navtex`（`/tools#mode-encoder` 的 NAVTEX 发端），与 `licensing.md`「GPL crate 与主包没有链接关系」矛盾。**协议**：信封加 `op: "encode"`（无 `bytes`），worker 额外导出 `encode(params)` 返回 `{ samples: Float32Array, sampleRate }`；没有该导出的 codec 回 `encode-unsupported:<codec>`，未知 `op` 回 `bad-request:op`；`Float32Array` 与 `Uint8Array` 一样整块转移。**校验只在核心一处**（`encode_message`：原生单测覆盖每个字段的拒绝与边界），入参不合法回 `encode-params:<字段>`，每个字段在页面上各有一条指出怎么改的提示。**门禁**：`check-structure` 新增「许可边界」——非 GPL 的 crate 不得在 `[dependencies]` / `[build-dependencies]` 依赖 GPL crate（`dev-dependencies` 放行），认不出任何 GPL crate 时按空转报错；六种依赖写法有正例、放行形态有反例，变异验证过（把 `ham-web-navtex` 加回 `app` 即红）。**验证**：`cargo tree -p ham-web-app` 不再出现任何 GPL crate；e2e 钉死协议层的成功与各字段错误码，并把 worker 合成的 WAV 交给 `/navtex-decode` 读回 `GD 42` 与正文，变异验证过（worker 把序号加 1，往返用例变红）。**体积**：主包 wasm br 2327.1 → 2324.7 KiB，navtex-worker 22.7 KiB（上限 64 KiB）。**行为变化**：台站 / 类型字母以前只取输入的第一个字符（`FF` 悄悄当 `F`），现在要求恰好一个字母。**顺带修了** `scripts/build-decode-worker.sh`：产物路径写死 `target/`，设了 `CARGO_TARGET_DIR` 的环境里 cargo 编到别处、脚本却取旧目录的上一次产物，wasm-bindgen 不报错、worker 悄悄停在旧代码上；现在遵守 `CARGO_TARGET_DIR`，默认不变 |
| MFSK / THOR / DominoEX 文本发端（D10 的 worker 部分） | `/tools#mode-encoder` · `crates/mfsk/src/send.rs`（共用校验）· `crates/{mfsk,thor,dominoex}`（各自的 `encode_message`）· 三个 `*-worker`（`encode`）· `app/codec_modes.rs`（子模式名单） | 照 NAVTEX 的 `op: "encode"` 协议接入：MFSK 11 个、THOR 15 个、DominoEX 6 个子模式（含 FEC 开关），导出 `mfsk.wav` / `thor.wav` / `dominoex.wav`。采样率取**各模式的标称值**（THOR 22 是 11025、THOR 56 是 16000，页面写 WAV 头时用 worker 回包里的值），MFSK / THOR 的信号中心缺省 1500 Hz，DominoEX 固定 1000 Hz。**校验只在一处**：`ham_web_mfsk::send`（可发字符 = 可打印 ASCII 与换行，长度 ≤ 1024，合成 ≤ 8 Mi 样本，中心放不下就报错、不悄悄挪），三个 crate 共用；错误码沿用解码侧已有的 `unsupported-submode` / `center-hz-out-of-range`，另有 `encode-params:text`。THOR 的 `\x01` 是二次信道开关，用户文本里带它会被过滤。**子模式名单只此一份**：主包不能依赖 GPL crate，所以名单在 `crates/app/src/codec_modes.rs`，解码页与发端共用（原先三个解码页各抄一份，已改掉）；条数由单测钉死，漂移由协议 e2e 把全部名字逐个送进 worker 守着。**验证**：核心单测遍历每个子模式（缺省中心在标称采样率下都放得下）并用各自的解码器读回；e2e 协议层逐个子模式钉死采样率与 FEC 更长，页面层四条往返（MFSK32、THOR 22、DominoEX 16 开 / 关 FEC）都在对应解码页读回原文；变异验证过（THOR worker 忽略所选子模式 → WAV 头采样率不对；DominoEX worker 忽略 `fec` → 文件长度不变，两处都变红）。**体积**：mfsk-worker 51.3 KiB、thor-worker 49.9 KiB（上限 64 KiB，余量约 13 KiB），主包 +1.5 KiB。**没做**：见下一行（D10 补完）还差什么。**验证范围的边界**：每个子模式都验证了「能合成、采样率正确」，但往返读回只覆盖代表模式——核心单测里 MFSK 的 16 / 32 / 8 / 11 / 64、THOR 的 16 / 8 / 22 / 100 / 56、DominoEX 全部 6 个（FEC 开 / 关），页面层是 MFSK32、THOR 22、DominoEX 16；MFSK 的 4 / 22 / 31 / 128 / 64L / 128L 与 THOR 的其余模式没有逐个读回 |
| MFSK / THOR 发端补完：中心频率、THOR ID 信标、图片发端（D10 补完） | `ham_web_mfsk::send` · `crates/thor/src/send.rs` · 两个 worker 的 `encode` · `core/picture_tx.rs` · `app/pages/tools/picture_tx.rs` · `app/photo.rs`（`file_to_rgba`） | **中心频率**：一个输入框管 MFSK 与 THOR（留空 = 1500 Hz；填了就照它发，放不下报 `center-hz-out-of-range`、不悄悄挪，填非数字报 `NaN`）。**THOR ID 信标**：走二次信道，排在正文之后、`EOT` 之前；字符限 `' '`–`'z'`（THOR 二次信道码表只覆盖这一段），至多 64 字符，过长回 `encode-params:id`；解码页把它与正文分开显示；主信道文本里的 `\x01` 仍被过滤，ID 只能走 `id` 参数。**图片发端**：选一张图，MFSK（16 / 32 / 64 / 128，按「最大边长」80 / 160 / 240 / 320 等比缩放，每像素 8 / 4 / 2 样本）与 THOR（11 / 16 / 22 / 25 / 32 / 44 / 56，六种固定尺寸，比例对不上时铺满裁剪）都能发彩色或灰度；透明区域按白色；报文内容作为报头前的引导文本，可以为空。像素前处理（缩放尺寸、铺满裁剪矩形、透明铺白、BT.601 灰度）在 `ham-web-core` 并带单测，浏览器只做图片解码与 canvas；worker 只收已经是目标尺寸的 RGB。新增两个错误码：`encode-params:picture`（子模式没有图片模式 / 尺寸不被支持 / 像素数据对不上 / `spp` 不合法）与 `encode-params:length`（合成后超过 8 Mi 样本，约 17 分钟，例如 THOR 640×480 彩色）；后者原先与「报文为空 / 过长」混用一个 `text` 码，现在分开，提示也不同（图片太大时应换尺寸 / 灰度 / 快速档，而不是缩短报文）。**验证**：核心单测（MFSK 14 个、THOR 13 个、`picture_tx` 6 个）含图片往返（四象限颜色逐象限比对，FM 容差 ±4）、灰度比彩色少两个平面、快速档更短、THOR 六种尺寸与图片模式名单、同步音掉到 0 Hz 以下的中心被拒、过长回 `length`；协议 e2e 逐个子模式 / 尺寸送进 worker；页面 e2e 四条（ID 与中心往返并读回检测到的中心、不合法提示、MFSK 彩色 + 灰度与 THOR 的图片往返、各类错误提示）。**变异验证过**：THOR worker 忽略 `id` → 往返用例红；核心灰度转换失效 → 红；THOR 取图矩形改成整张图（拉伸）→ 红。**其中灰度那条第一次没红**：发端自己就只取 R 通道，「三个通道相同」单独成立不了检验，改成断言解出的灰度值等于四个象限的 BT.601 亮度（175 / 142 / 110 / 77）后才抓得住；同理，只有四象限的图拉伸和裁剪解出来一样，所以测试图左右各加了 8 像素洋红边来区分。**体积**：mfsk-worker 52.9 KiB、thor-worker 51.9 KiB（上限 64 KiB，余量约 11–12 KiB），主包 wasm br +5.7 KiB（2331.1 → 2336.8 KiB，上限 2441.4 KiB）。**顺带改掉**：`FileInput` 自己会显示所选文件名，组件里原先又画了一份（重复）；「是不是图片」改到发送时再查，这样界面上显示的文件与手里持有的文件始终是同一个。**没做**：发送前预览缩放后的图片与预计耗时；THOR 的图片报头里的 `pic%A`（59×74 头像）等同义码不单独暴露；MFSK `p3` 之类非标准每像素样本数；图片发端的采样率只能是该模式的标称值（图片的样本数是按它给的）。 |
| CAT 频率护栏（S10） | `core/rig_guard.rs` · `components/rig_guard.rs` · `components/cat_control.rs`（`/log` 与 `/contest-log` 共用） | 连上电台后按读到的频率与模式、用户选的操作证类别亮一盏灯，**只读**（e2e 断言整个过程电台只收到过 `FA;` / `MD;` 查询）。**灯的口径**：红 = 该类别无权使用该频率（`license_compliance`）或话务落在不许话务的子段（`bandplan::phone_out_of_segment`，与日志体检同一判定）；黄 = 需频率协调、或 CW / 数据落在话务专用子段（「偏离波段规划」只提醒、不升红，与 `bandplan` 的「宁可漏报也不误报」一致）；绿 = 没发现问题并给出该类别的功率上限（已与 ITU 脚注 EIRP 取较小者）；灰 = 不在业余频段 —— 常见于只收听，**不报警**（这是对路线图原写法「证外报红」的一处取舍：证外指类别无权使用的业余频段，不在任何业余频段则灰）。没选类别时只做与类别无关的检查，不编「证外」；模式还没读到时跳过与模式相关的检查。**类别存放**：放进已有的、设备专属的 `cat-settings`（`class` 字段），没有新开存储 key —— 新开一个会同步的 key 要同时改合并、用量、增量与服务端测试，对一个设置不划算；代价是类别不随账号同步，换设备要重选。**验证**：核心 8 个单测（灰 / 红 / 黄 / 绿各口径、没选类别、没读到模式、红灯排前、功率上限含 60 m 脚注），e2e 用假 Kenwood 串口走完整旅程（没连无护栏条 → 未选类别绿灯 → A 类 20 m 红 → 2 m 绿并显示 25 W → C 类 14.030 MHz 话务红 → CW 绿 → 3.8 MHz CW 黄且无红 → 7.3 MHz 灰 → 只读 → 刷新后类别还在 → 断开后消失）；变异验证过（让「证外」永不触发 / 把「偏离规划」升成红灯，两处都变红）。**版式**：护栏条是这页里文字最长的一块，而全站的溢出扫描不会连电台、覆盖不到这个状态，所以另有 320 px × 三语 × 两套皮肤共 6 档的溢出用例，并配了检测器自测（往页面和护栏里塞 900 px 宽的元素，必须量得出溢出）。`aria-live` 只放在灯与发现上，不包住类别下拉。**边界**：读到的是电台当前显示的那个 VFO，分频（split）与卫星模式下发射频率可能是另一个；只按波段规划的话务 / CW 口径判断，不管数据模式在窄带段是否合规；**没有真机验证**（读数路径是原有的 CAT 读取，本条没有新增任何串口写入，所以不在 `hardware-verification.md` 新增条目） |
| SSTV 发端（D9） | `/tools#mode-encoder` · `crates/sstv/src/encode.rs`（`encode_image`）· `app/pages/tools/picture_tx.rs` | Martin M1 / M2、Scottie S1 / S2 / DX、Robot 36 / 72 共七个模式，输入是 RGB，输出 8 kHz 单声道（`WORK_RATE`）。与解码器同在 MIT 的 `ham-web-sstv`，所以直接链进主包、不走 worker；页面复用 MFSK / THOR 图片发端的选图与灰度 / 彩色开关，图片铺满裁剪到模式的宽高（`cover_rect`），导出 `sstv.wav`。VIS、同步脉冲、色彩顺序与时长按公开的模式规格（文字描述）独立写出，**不是**照抄解码器；色彩转换用定点 BT.601 视频范围（Robot 的 Y / R-Y / B-Y 与解码器同口径）。尾部固定补 300 ms 静音。**验证**：库内往返（每个模式「彩色图 → 编码 → 解码」读回尺寸与四象限颜色）；与测试里**独立重写的编码器**逐像素对拍（RGB 模式，第 4 到 宽-4 列，按每像素样本数分两档容差：≥ 3 样本 / 像素最大差 ≤ 6，其余 ≤ 16，p99 ≤ 8）；音频时长对上各模式公布的秒数；输出幅度为干净的单位幅度；坏输入（尺寸不对 / 不支持的模式）被拒绝。e2e：上传带 8 px 品红边条的四象限图，导出的 WAV 在 `/sstv-decode` 读回模式名与颜色，并钉死「铺满裁剪而非拉伸」（边条被裁掉）；变异验证过。**边界**：Robot 72 的分隔音（1500 / 2300 Hz）没有用第三方接收机验证；8 kHz 下 M2 / S2 / Robot 每像素只有约 1.8–2.2 个样本，色彩过渡沿比 M1 / S1 糊（所以对拍容差分档）；**解码器的一个已知行为**：音频恰好在最后一行扫描结束处截断时会少读最后一行（Scottie 上读成 255 行），发端靠 300 ms 尾部规避、没有改解码器；不做 PD 系列（解码器也没有）、不做 FSKID / 呼号条；没有真实电台或第三方 SSTV 软件的收发验证。 |
| 数字模式时隙钟（S11） | `core/slot_clock.rs` · `components/slot_clock.rs` · `/ft8` 与 `/tools#mode-encoder` | FT8 15 s、FT4 7.5 s、WSPR 120 s，按 Unix 纪元对齐（即 UTC 整点对齐）。每行显示本时隙起点（UTC）、剩余时间、进度条；FT8 / FT4 另标偶 / 奇时隙（CQ 一方发偶数、回呼一方发奇数），WSPR 不画奇偶、只写「发射从周期第 1 秒开始」。剩余时间按 0.1 s **向上取整**，所以 `14.999 s` 显示 `0.1`、整点瞬间回到整周期而不是显示「0.0」。计算在 `ham-web-core`（9 个单测，固定 2026-11-25T10:00:00Z）、组件每 100 ms 读一次 `Date.now()`，`role="timer"`。**验证**：e2e 用 `page.clock.setFixedTime` 钉死 10:00:07 / 07.6 / 14.999 / 15 / 60 s 的剩余秒数、奇偶与 67.5 s 处 FT4 进度 50 %，发端页多一行 WSPR，英文 / 西语无中文残留，320 px × 三语 × 两套皮肤的溢出矩阵并配检测器自测；变异验证过（向上取整改向下取整、奇偶取反，两处都变红）。**这次顺带抓到并修掉**：上一轮的图片发端块在 320 px 的英文 / 西语下把整页撑出视口 37–44 px —— 窄屏的 `grid` 没写 `grid-cols-1`，隐式列是 `auto`，下拉里 "Standard (8 samples / pixel)" 这类长文案撑宽了整列；改为 `grid-cols-1 sm:grid-cols-3` 并给列容器加 `min-w-0`，补跑 `mobile_overflow` / `i18n_layout` 两套皮肤都通过。**边界**：用的是设备时钟，需先对时（NTP）；只做时隙剩余时间，**不做**播放自动对齐与 PTT 联动（发端 WAV 仍是整时隙长度、由用户自己对时播放，见 FT8 发端的「没做」）；不显示时钟偏差估计。 |
| APRS 位置上地图（S12） | `core/aprs_position.rs` · `app/pages/kiss_tnc/position_map.rs` · `core/kiss.rs`（`UiFrame::source_ssid`） | `/kiss-tnc` 收到的 UI 帧，信息字段按 APRS 数据类型分类：`!` `=` `/` `@` 的**未压缩位置**按固定偏移取位（纬度 8 + 符号表 1 + 经度 9 + 符号码 1）解出并按站（含 SSID）画到世界地图、列出坐标，每站只留最近一次位置、最多 200 站；**压缩位置与 Mic-E 没有解码器**，只计数（页面写明「未解码」）、不猜坐标；位置类型但被截断 / 含模糊空格 / 数值越界的计为「格式不合」；消息、状态、物件等没有本台位置的类型不计。**顺带修掉两处**：① `decode_lat` / `decode_lon` 原先不做范围校验（`9959.99N` 会解成 99.99°、分钟 99 也放行，`parse::<f64>` 还会收下 `+` / `-`），现在要求纯数字、分钟 < 60、总值 ≤ 90° / 180°；② `decode_position` 把符号表固定当成 `/`，真实报文里常见的备用符号表 `\` 会整条丢掉，所以分类另按固定偏移取位；`UiFrame` 原先丢掉源地址的 SSID，现在带 `source_ssid`，否则 `BG1AAA-7` 与 `-9` 会被并成一个站。**验证**：核心单测以 APRS 协议规范 1.0.1 的示例报文（`!4903.50N/07201.75W-`、压缩 `=/5L!!<*e7>7P[`、Mic-E `` `(_fn"Oj/ ``）为外部事实，覆盖四种位置类型、备用符号表 / 叠加字符、南 / 西半球、8 字符时间戳错位被拒、各类损坏字段、站点簿的更新 / 计数 / 限容；e2e 用可喂数据的假串口走完整链路（KISS 解码 → AX.25 → 分类 → 地图），圆点位置按投影约定反算回经纬度比对，并钉死压缩 / Mic-E / 越界 / 消息四类不画点、同站更新后旧点消失、收帧时地图 `<svg>` 不被重建（保住缩放与平移）、320 px × 三语 × 两套皮肤不溢出并配检测器自测；变异验证过（只认 `/` 符号表、更新时不替换位置、站名丢 SSID，三处都变红）。**边界**：没有真实 TNC / 电台的收帧验证（与 KISS 页其它部分同一边界，见 `hardware-verification.md`）；不画符号图标，只画点；不做物件 / 条目（`;` `)`）位置；不做压缩位置解码——有可对拍的规范示例与往返单测后再开。 |
| 中继台无线电地平线（S15） | `core/repeater_horizon.rs` · `core/grid.rs`（`circle_points`）· `app/pages/repeater_horizon.rs` · `repeater_lookup.rs` | `/repeater` 的中继表多一列「画出」，选中后在表格上方出面板：填**天线离地高度**（数据源没有这一项，默认留空、不从备注里猜），在世界地图上画中继点和一圈地平线，面板给出半径。半径只调现有的 `fresnel::radio_horizon_km`（标准大气 K = 4/3），不另写视距公式；圆是球面正解的 72 个点，**经度不归一化**，跨日期变更线时连续、不会拦腰拉线。服务端把缺失的坐标补成 `0 / 0`，所以这组值当「没有坐标」：该行显示「没有坐标」、不给按钮。高度要在 (0, 9000] m，其余按原因分别提示；换一台中继时填过的高度保留。`MapView` 新增两个可选属性 `focus_zoom` / `max_zoom`（缺省 8 / 16，其他页面不变）：缺省聚焦只放大到约 45° 宽，几十公里的圆不到一个像素，这里取 120 / 400。**验证**：核心 10 个单测（`circle_points` 每点到圆心的距离等于半径、方位角按 5° 均匀排开、手算的「1° 纬度 = 111.19 km」、跨日期变更线连续、非法输入返回空；`horizon` 半径对 4.12·√h 口算、高度翻两番半径翻一倍、高度字符串的严格解析、缺坐标优先于高度错误）；e2e 以物理公式 `√(2·K·R·h)` 与独立 haversine 反算：圆上 72 个点到圆心的距离等于半径（精确到 0.005 km）、换高度 / 换中继 / 日期变更线（RU0FE，9000 m 越过 180° 东侧）/ 缺坐标 / 不合法高度 / 关闭与重新查询、三语译文、320 px 溢出与检测器自测；变异验证过（K 改成 1、接受 0 / 0 坐标、经度归一化，三处都变红）。**边界**：这是单副天线对地面（高度 0）接收点的**几何**地平线，不含地形遮挡、绕射与增益；对方天线更高时两端各算一段再相加（页面只提示，不做第二个输入）；天线高度没有数据来源，全靠用户填；一圈只在世界地图的放大范围内看得清（最大 400 倍）。 |
| 6 m 开口：spot 的方位与方向分布（S13） | `core/spot_bearing.rs` · `app/components/{spot_heading,six_meter_summary}.rs` · `/dx-spots` | `/dx-spots` 原本就能筛 6 m；这条补的是**方向**：6 m（50–54 MHz）的 spot 行多一行「方位 52° NE · 5393 km」，筛到 6 m 时顶部出一条按八方位数的方向分布，回答「现在 6 m 开向哪几个方向」。**终点怎么定**：默认取 DXCC 实体中心（与 RBN 同一口径，页面标「粗定位」）；备注里**恰好有一个**网格才改用它（行内写明「按备注里的网格 IO91」，并提示它也可能是报告者的位置）；两个以上（`FN41<F2>EM63` 这类两端各一个的写法）分不出谁是 DX 台，不猜、退回实体中心；FT8 的结束报文 `RR73` 恰好符合网格格式（会被当成北极附近的 83.5°N 175°E），所以单独排除。原点是当前台站档案里的网格，没填 / 不合法时只提示去哪里填，不显示方位。方位复用 `grid::distance_bearing`，扇区复用 `spot_coverage::sector_of_bearing`，没有另写一份。**验证**：核心 9 个单测，参考值由独立脚本按网格中心点 + haversine 算出（FN31 → IO91 为 52.2° / 5392.7 km）；e2e 对五条带网格的 spot 逐条钉死方位 / 距离文字，并让汇总的每个方位数与各行方位字母的出现次数两条路径互相对账，另有 RR73 的距离区分（5693 km 对 6525 km）、没填网格、三语译文、320 px × 三语 × 两套皮肤溢出与检测器自测；变异验证过（不排除 RR73、多个网格取第一个、6 m 范围放宽到 1 MHz、方位与距离互换，四处都变红）。**边界**：实体中心在大国内部的误差可达上千公里（美国、俄罗斯、巴西、澳大利亚），方向只能当粗略参考；只列已经出现的 spot，不是突发 E 层预报，也不做路径可靠度；spot 没有网格字段，所以也没有按报告者位置反推的办法。 |
| 设台申请核对清单（K4） | `core/license_checklist.rs` · `app/components/license_checklist/` · `/license` | `/license` 的步骤概览之后多一张可勾选的核对清单：6 组 23 项（设台条件 / 向谁申请 / 提交的材料 / 频率、功率与执照载明事项 / 受理与审批 / 领证之后），每项指到《业余无线电台管理办法》的条号（链到 `/radio-law#办法-N`），能用站内工具核对的再链到工具（`/compliance`、`/license-classes`、`/regulations`、`/tools#rf-exposure`、本页的到期提醒）。未成年人与单位申请的项带「仅……」标记。**「办法里没有的不写」是机器检查的**：每一项带条号加**条文里的一句原话**，核心单测逐条核对这句话真的在被引的条文里（改了法规数据而没改清单会红；写这批出处时就抓到一处漏字，原文是「逾期不告知**的**，自收到……」）；另有单测钉死「提交的材料」一组只引第十一、十二条、清单里没有天线 / 平面图 / 购买凭证一类的项。**路线图原写「天线形式」，办法里没有这项材料，所以没有写**；不代填各省的申请表，页面也写明各地可能另有办理指引、以所在地管理机构为准。勾选状态存本机 `ui:license-checklist`（`ui:*` 本来就是设备专属、不同步的 key，没有碰同步逻辑），清单改版后本机里不再存在的旧 id 不占计数。**验证**：核心 7 个单测（出处原话、id 唯一与分组连续、工具路由真实存在、锚点格式、不编材料项、受众标记）；e2e 覆盖渲染（无裸 id）、勾选 / 刷新记忆 / 清除、旧 id、点条号落到原文且原文含该项出处、全部条号链接对到法规库里真实存在的锚点、工具链接可点、三语译文、320 px × 三语 × 两套皮肤溢出与检测器自测；变异验证过（出处原话改错、工具路由写错、勾选不存盘、锚点 key 写错、不过滤旧 id，五处都变红）。**边界**：各项说明是条文的摘要，英文 / 西语是非官方转述（条文本身不译，页面写明以原文为准）；清单只管办法，不含各地的办理流程与收费；设备的型号核准是否有效、自制设备是否合格，页面不判断。 |
| FT8 通话练习（K2） | `core/ft8_practice.rs` · `app/components/ft8_practice/` · `/ft8` · `crates/ft8`（`packgrid` 修复） | `/ft8` 页多一张练习卡：对方刚发了这句，你下一句该发什么。只练 WSJT-X 的标准序列（CQ → 网格 → 报告 → R 报告 → RR73 / RRR → 73），**我先呼叫 CQ** 与 **我回应对方的 CQ** 两种角色各三次发射；呼号与网格取自日志的台站信息（没填就用示例 `BG1AAA` / `OM89`），对方的呼号、网格、报告与收尾方式（RR73 / RRR）由种子随机生成。每一步可以点选（七种报文都写成「我发给对方」的完整形式，留给用户判断该发哪一种），也可以自己输入（大小写、多余空格都行）。**判错说明按原因分九类**：空输入、不是标准报文、收件人与发件人写反（新手最常见）、收件人不对、发件人不是我、报告越界或写法不对、网格不是我的、这一步该发另一种（说出「该发 X、你发的是 Y」）、整轮已结束；答错不推进、不进记录，累计进成绩（「3 步里 N 步一次选对，共答错 M 次」）。收尾一步 RR73 与 RRR 都对，记录里写用户发的那一句。步骤、判分与成绩全在 `ham-web-core`（17 个单测，纯函数、种子可复现），页面只渲染。**报文格式由 `ham-web-ft8` 的打包逻辑兜底**：核心把 ft8 作为 dev-dependency，对 1500 个种子 × 双角色 × 七种报文 × 双方，逐条断言「能打包成**标准**消息（不是回退的自由文本）并原样解回」；网格 `RR73`（恰好符合网格格式的结束报文）在生成与判分里都被排除。**做这条时在 `crates/ft8` 里发现并修了两个真问题**：① `packgrid` 对报告载荷做 `35 + (负数 as u16)`，debug 构建（含 `cargo make dev-full`）里任何负数报告（如 `K1ABC W9XYZ -12`）直接溢出 panic，release 只是靠回绕「碰巧」对；且任何不是网格 / RRR / RR73 / 73 的载荷（`HELLO`、越界的 `-99`）都被悄悄打包成 `+00` 报告，现在非法载荷返回 `None`、回退成别的消息类型，有效输入的 77 位载荷逐位不变（新增按协议位布局手算的单测）；② 解码把 `-05` 显示成 `-5`、`+05` 显示成 `+5`，ft8_lib / WSJT-X 是固定两位带符号，已改。两处都做了变异验证。**验证**：核心 17 个单测 + ft8 新增 3 个；e2e 从页面读出随机场景，再用独立写的规则（收件人在前、发件人在后）核对每一步，覆盖两个角色的全程、九类判错说明、成绩（含答错后才答对不算一次对）、新一轮 / 换角色重置、七种选项、示例呼号、三语译文、320 px × 三语 × 两套皮肤溢出与检测器自测；变异验证过（不识别写反、收尾不接受 RRR、答错后也算一次对、不检查网格是不是我的、结束后输入框不禁用、切角色不重置，六处都变红）。**还踩了一个坑**：用回车提交最后一步时，结束态把正在处理按键的输入框卸掉，按键的默认动作落到了别的控件上、整场被重置——现在结束后控件不卸载、只禁用。**边界**：只练标准序列，不含 CQ 修饰符（`CQ DX`）、复合 / 非标准呼号、`/P` 后缀、自由文本与远征 / 竞赛类报文；练习不发声也不解调，与时隙钟和发端页没有联动；报告只检查格式与范围，不比对「真实信号强度」。 |
| 话音通联脚本（K3） | `/voice-qso`（新路由）· `core/voice_qso.rs` · `app/pages/voice_qso/` · `app/mic_recorder.rs` | HF 话音的一整段练习：对方（浏览器语音合成）叫过来——用字母解释法拼读双方呼号、给你 RS 报告、说他的名字、QTH、设备与天线、最后 over；你在 **60 秒**内回一整段：**双方呼号、给对方的报告、你的名字、QTH、设备、天线，再以 73 收尾**（七项，按建议顺序）。脚本有**中文与英文两套**（脚本语言与界面语言无关，西语界面走译文、默认英文脚本）；对方是 14 个人物之一，呼号前缀与所在地对得上（K→波士顿、JA→大阪、BG→武汉……），设备与天线随机，报告 R 恒为 5、S 取 5–9；我的呼号取自日志的台站信息（没填用示例 `BG1AAA`）。**不做语音识别**：本机录音（`MediaRecorder`）只用来结束后**回放自己的声音**，不识别、不上传、不存盘；「说到了哪几项」由用户自评打勾，评判列出漏项（按建议顺序）与超时秒数。计时规则在核心且有单测：恰好 60 秒不算超时，多 1 毫秒算超 1 秒（向上取整）；倒计时与评判的超时秒数同一口径。没有麦克风 / 没授权 / 浏览器不支持时只计时、给出提示，其余照常；授权弹窗开着时用户已经点了结束或换了对手，这次录音会被丢弃并放掉麦克风。结束后自动亮出对方的文字与**参考答案**（七项齐全；名字、QTH、设备、天线是示例，不是用户的真实资料）。**验证**：核心 13 个单测（漏项逐项判、重复勾选只算一次、60 秒边界与取整、倒计时与评判口径一致、对方来电用**测试里独立写的** ITU 字母表逐个核对两套语言的呼号拼读、来电含全部要抄的信息并以 over / 请回答收尾、参考答案七项齐全、前缀与所在地对应、种子可复现）；e2e 用桩记录语音合成的文本与语言标签（英文 `en-US` / 中文 `zh-CN`，朗读的正是页面上的文字），把英文拼读反推回呼号（第一个是我、第二个前缀与所在地对得上），用 `page.clock` 钉死 0 / 50 / 60 / 61 秒的显示与评判，Chromium 假麦克风走通「开始 → 结束 → 出现 `blob:` 回放 → 换对手后清掉」（**不断言录到什么**），另用 `getUserMedia` 被拒的桩走通降级，三语译文，320 px × 三语 × 两套皮肤溢出与检测器自测；变异验证过（恰好用完算超时、用时向下取整、9 读 Nine、日本呼号配大阪改成德国前缀、参考答案漏天线、朗读语言标签写死、结束后不亮出文字、换对手不清回放，八处都变红）。**边界**：不识别语音，所以说没说对、顺序对不对都靠用户自评；语音合成的音色与断句因浏览器而异，没有语音包时退回默认语音；只有一种固定剧本（对方叫你 → 你回），不含「你先 CQ」「对方追问」「重复一遍」等分支；限时固定 60 秒不可调；名字与 QTH 的示例人物不是真实电台。 |
| 通联录音挂到日志（S14） | `core/qso_audio.rs` · `app/pages/log/qso_audio.rs` · `app/audio_blob.rs` · `app/util.rs`（备份导入 / 导出）· `BackupModule::QsoAudio` | 日志里编辑一条**已保存**的通联时多一块「通联录音」：**站内录一段**（复用 K3 的 `mic_recorder`）或**选一个音频文件**，存 IndexedDB 的 `qso-audio:<通联 id>`（与影像一样只有权威层、写完才放出播放器），localStorage 里只留一个 id 索引 `qso-audio-index` 当提示；可换、可删（删除要确认）、刷新后还在；新记录先提示「保存后再挂」。类型白名单（WebM / Ogg / MP3 / WAV / M4A / AAC / FLAC，不收 `text/*` 与 SVG）、单段 ≤ 8 MiB、空文件拒绝；存储前把 `data:audio/webm;codecs=opus;…` 规范成不带参数的写法。**不上传**：本体与索引都是设备专属 key（`is_device_local_key`），不进同步内容、不进增量同步范围，账号 / 远端同步的模块里恒不含录音——即使勾了「同步 QSL 影像」。**默认不进备份**：备份工具多一个「通联录音」模块，**默认不勾**（QSL 影像默认勾）；勾上才带本体、索引与日志上下文（导入时按通联身份映射 id，同一份上下文与影像共用）。**导入与影像同一套规则**：覆盖导入时 id 对不上的旧录音延后清理、索引按实际存在的重建；合并导入按通联身份重映射 id、本机已有的保留、再合并一次幂等；不合格的 key / 值（前导零、非音频、非 base64）被拒。为此把备份导入里「影像」那段逻辑抽成 `Attachment` 描述（影像、录音各一份）后循环处理，而不是复制一遍；影像的计数口径保持不变（既有的备份 / QSL / 账号同步 / 日志 e2e 共 82 条无一改动、全过）。删除通联或清空日志时一并清掉录音：`next_id()` 会复用 id，不清的话新通联会挂上旧录音。**验证**：核心 8 个单测（key 逐字钉住、前导零 / 非数字 key 拒绝、类型→空文件→体积的校验顺序与边界、白名单逐项、dataURL 规范化与存储值校验、录音 key 永远不进增量同步）；e2e 覆盖选文件（存的字节与原文件逐字节一致）/ 站内录音（Chromium 假麦克风，**不断言录到什么**）/ 麦克风被拒 / 类型、体积、空文件提示 / 替换 / 删除 / 刷新后在 / 删通联清录音且 id 复用不挂旧录音，备份默认不带与勾选才带、只勾录音也能导出、覆盖导入恢复且拒绝不合格项、合并导入重映射且幂等、覆盖换日志清旧录音、没用过录音不多出空索引，以及同步内容里没有录音；变异验证过（录音 key 不算设备专属、归错模块、允许前导零、规范化保留参数、默认勾选录音、删通联不清录音、合并不映射 id、覆盖导入不清旧录音，八处都变红；同步「不上传」是**两层防线**，只破 `for_sync` 一层 e2e 不会红，两层同时破才红）。**边界**：只挂在**已保存**的通联上；一条通联一段（重新挂接即替换）；单段 ≤ 8 MiB（站内录音每分钟约 0.4 MB，约二十分钟），超出请先剪短；录音只在这台设备上：换设备要靠手动备份（勾选「通联录音」），自动同步永远不带；文件类型取自浏览器给出的 MIME（个别 `.m4a` 之类没有 MIME 的文件会被判为不支持）；列表里**没有**「有录音」的标记（影像有），只在编辑表单里看；备份里的录音走 JSON 的 base64，体积约为原文件的 4/3，受备份总大小上限约束。 |
| 现在守哪一段（S8） | `core/watch_windows.rs` · `app/pages/dashboard/{watch_card,watch_window_row}.rs` · `core/astro.rs` · `core/voacap.rs` | `/dashboard` 多一张「现在守哪一段」卡：选操作证类别（A / B / C，**与 CAT 频率护栏共用 `cat-settings.class`**，只改这一个字段、不动串口参数；再点一下取消）后列出 13 个波段（160 m–10 m、6 m、2 m、70 cm）里**证允许且有功率上限**的窗口——功率、业余业务的模式分段（CW / 数据 / 话音）、需协调标记各按 `license_compliance` 与 `bandplan` 的表来，A 类只有 30 MHz 以上。填了本台网格 + 对方网格 + 有太阳黑子数时，每个 HF 窗口附该小时的 `voacap::predict_at` 可靠度并**按可靠度降序**，缺任何一项就不排序、不编「好 / 差」；另有传播等级（`solar::live_level`，缺 K 写「—」）、本台与晨昏圈的大圆距离（`|D−90°|·111.19 km`，≤ 1500 km 标「贴近晨昏圈」，黄昏 / 黎明两侧）、到对方的方位与距离。**验证**：核心 13 个单测（含与 `astro::terminator_lat` 互相印证）；e2e 23 条（A 类只有 VHF、B / C 窗口齐全且 60 m ≤ 15 W、类别刷新后在且与 CAT 共用设置、各项缺失时的留空、可靠度与服务端 `/api/voacap` 逐波段一致、小时与黑子数确实起作用、K ≥ 4 不折减只改等级、灰线用独立公式核距离、en / es 无中文、320 px × 三语 × 两套皮肤 + 检测器自测）；变异验证过（类别过滤的两道守卫一并破、存设置时丢其它字段、目标网格用错等，均变红）。**边界**：灰线只是几何，不含电离层日夜过渡的细节；VHF / UHF 与缺网格 / 黑子数时不给可靠度；K 指数只影响等级提示，不折减可靠度；不合成总分 |
| 这条 DX 值不值得叫（S9） | `core/dx_facts.rs` · `core/antenna_coverage.rs`（`gain_toward`）· `app/pages/callsign/dx_facts_block.rs` · `app/pages/callsign/callsign_lookup.rs` | `/callsign` 输入呼号后结果区多一块「这条 DX」（只此一处，`/dx` 不再写一份）：到该实体的大圆方位与距离（**以实体中心点为准，是粗略值**）、该小时 HF 十个波段的可靠度（要本台网格 + 黑子数，缺了只说明）、路径是否贴着晨昏圈（沿 49 个路径点，≥ 50% 落在晨昏圈 1500 km 内算「贴着」）、日志里是否新实体 / 新波段与联过的波段（日志为空不判）、已保存的 NEC 设计在该方位的增益（选设计后点计算，`solve_with_lines` + `gain_toward`，**BestElevation 口径**即各仰角取最大，假定 +X 为东、+Y 为北；换呼号后旧结果清掉）。为此把 NEC 方向表的取值抽成 `gain_toward`，表与这里同一实现。认不出实体时只说认不出；不合成总分。**验证**：核心 11 + 3 个单测；e2e 21 条（与呼号页原有方位同一个数、缺项留空、可靠度与 `/api/voacap` 一致、小时与黑子数起作用、贴 / 不贴晨昏圈、日志新实体 / 新波段、空日志、无设计只指路、东西向偶极子朝南北宽边 / 朝东西零点、换呼号清结果、en / es 无中文、320 px × 三语 × 两套皮肤 + 检测器自测）；变异验证过（核心 B–E、日志不交给核心、换呼号不清增益，均变红）；过程中发现并修掉「块随每个按键重建」（现用 `has_call` Memo 做门），对应回归用例是否对该缺陷敏感未能用变异证明。`new_entity` 的 any / all 写法行为等价，属等价变异体，不算漏测 |

### 踩过的坑（避免重犯）

**FT8 / FT4 转写**

- `bfly4` 漏了 `a += c` 一步（对照 C 的 `C_ADDTO`），漏则 3840 点 FFT 全错；
- 实数 FFT 把浮点版 `C_FIXDIV`（NOOP）当成「除以 2」，导致差 2 倍；
- `bp_decode` 的软信息约定是 `log(P(1)/P(0))`（正 = 位 1），ft8_lib 注释写反了，照注释会译出垃圾；量级必须先归一化到方差 24（约 ±5），拿 ±50 去跑会因 `fast_tanh` 饱和而译不回来；
- 乘法哈希 `47055833459 * n58` 在 C 里靠 u64 回绕，Rust 需 `wrapping_mul`；
- `encode` 入口用 `split_whitespace` 会把 `CQ POTA` 这类 **CQ 修饰符**拆成两个字段、误判成 4-token 自由文本，要先 `parse_cq_modifier`；
- Worker 导出名 `decode` 与 `ham_web_ft8::decode` 撞名；Worker 文件未发布时 `importScripts` 可能拿到 SPA 回退的 HTML（「curl 200 但加载失败」的典型），按[胶水契约](docs/domain/decode-worker-protocol.md#wasm-胶水契约)核对发布钩子与文件对。

**卫星联动与旋转器**

- 旋转器命令原本不带回车（Hamlib 的 `EOM`）、仰角又写成单独的 `W045`，一直没人发现，是因为该组件此前**没有任何 e2e**；
- 方位 359.6° 要先回绕再取整（照抄 Hamlib 会写 `W360`，超出 0–359）；
- 「有人手动转走」不能用「离目标远」判定（刚写完目标时离几十度是正常转动），改用「离目标连续约 8 拍没变近」；
- 换转发器时忘了同步 NORAD，会拿错卫星的轨迹算多普勒，页面看起来一切正常；
- 变异验证的教训：判据改坏后 e2e 仍然绿，是因为用例只观察 6 秒、而误判要 8 拍才触发。

**MFSK / THOR 接收前端**

- **别按能量挑「最响的窗口」去估中心频率**：MFSK / THOR 是恒包络信号，每个窗口的能量几乎一样，差别只来自音调频率与窗口整周期的关系，按能量排序等于偏向某几个音调，梳会偏好几个音调（真实录音上实测：中心偏了 3–5 个音调）。改成「有信号的窗口里沿时间均匀抽」；
- **粗网格的步长要取波特率（窗口分辨力），不是音调间隔**：THOR 的音调间隔是波特率的 2 / 4 倍，音调若恰好落在两个网格点正中，到两边都差整整一个分辨力，矩形窗在那里是零点 —— 干净的合成信号靠泄漏侥幸检出，加一点点噪声就选到 Nyquist 附近（THOR8 / THOR4 加幅度 0.1 的噪声就复现）；
- 中心频率检测放在符号对齐**之前**时，窗口常跨在两个符号上、证据被冲淡；对齐之后再在 ±2 个音调内核对一遍（`polish_base`）；
- **梳评分只罚「梳外邻位比梳内更强」，所以短报文（只用少数音调）上整梳偏低几个音调没有任何惩罚**：MFSK 用发射开头 / 结尾的恒定前导（最低音调）当锚（`idle_tone_shift`）。「并列时取最高」与「向上多核对几个音调」都试过：短报文好了，但周期重复的长报文（前导只占 1% 的窗口）会被错误地推高；
- **在两次解码之间择优，别用绝对分数**：乱码往往比正确文本更长，可读性绝对分数偏向乱码（深度 5 的 `TEST ` 输给深度 10 的 `llll…`）。交织深度用平均路径度量，重采样重来用可打印字符占比；
- **时钟误差会把音调频率一起缩放**（3000 ppm 下 1000 Hz 落在 997 Hz），而中心频率检测在跟踪之前：估出大误差就把录音重采样回名义时钟再解一遍。差分编码的 THOR 不受影响；
- **含图像的 THOR 录音整段 Viterbi 会因「非法半字节占比」直接判无信号**：先找图像前的同步音，用它的频率反推中心频率（比文本里的音调梳检测准得多）；
- 图片测试里「预期图」的左右半判法要和参考实现一致：`x < 宽 / 2` 在 fldigi-web 里是浮点比较，Rust 里写成整数除法会让整幅图误差多 1.5，曾因此误判成解码问题；
- 同名 example 放进不同 crate（`decode_sample` / `generate_sample`），在共享的 `CARGO_TARGET_DIR` 里会**互相覆盖二进制**，直接跑 `target/.../examples/decode_sample` 可能跑到别的 crate 的；用 `cargo run -p <crate> --example`；
- fldigi 的 GitHub 镜像（`w1hkj/fldigi`）停在 4.1.23，比线上的 4.2.13 老：THOR25 / 32 / 44 / 56 在镜像里没有。对拍用的 WebAssembly 版是 4.2.13，两边在共有的模式上完全兼容。

**通用**

- 对防抖 / 异步刷新的输出做快照，要先等它落定再读，别把上一次的值当基准；
- 没有可见标签的输入框，靠 e2e 找不到才暴露；
- `getByText` / `getByLabel` 是子串匹配，短文案要 `exact` 或改用固定 id；
- **增量缓存会掩盖坏代码**：dev 用旧 rlib 能过的改动（缺常量、引用已删除字段、测试缺辅助函数），`wasm-release` 全量构建才会红；改完 core 里被 app 依赖的东西，提交前跑一次 release 构建；
- **长文案会撑破 320 px**：下拉里最长的选项是不换行的一整行，要给容器 `[&>*]:min-w-0`；给 `Table` 外再套 `div.sm:col-span-2` 会让网格子项的最小宽度取表格的 `min-w`，跨列要写进 `wrapper_class`（让 `Table` 自己的滚动容器当网格子项）；
- **对拍网格要覆盖「截断 / 取整 / 取模」这类运算的非整数输入**：网格全是整倍数时，运算顺序写反也测不出来（P.372 本地时折算，见「已完成」大气噪声一行）。出了「逐位一致」的结论后，回头问一句：网格里有没有让每个 `trunc` / `floor` / `%` 真正舍掉小数的点；
- e2e 里「注释写了期望值、断言却只数表格」是空洞断言：改坏内核它照样绿。期望值要么由独立路径（Python）算出来，要么直接来自官方程序，并落到页面读数上。

---

## 工程门禁

新增页面 / 模块必须满足（仓库内已有自动化守护，新增内容自动受益）：

1. **只改两处**：`crates/core/src/registry.rs` 的 `MODULES` 追加一条 + `crates/app/src/app/main_content.rs` 加一行 `<Route>`。
   导航菜单、`sitemap.xml` 均由注册表派生，`registry_check.rs` 断言「注册表 ↔ 导航 ↔ 路由」一致，漏注册会让 `cargo make check` 直接失败。README 的「共 N 个路径」与 [`docs/reference/routes.md`](docs/reference/routes.md) 的完整表都按注册表列出，`cargo make readme-check` 会对账数量。
2. **内核下沉**：不依赖浏览器的逻辑放 `ham-web-core` + 单元测试；技术性数值在 `knowledge_consistency.rs` 加回归断言。
3. **大内核走 Worker**：DSP / 求解器按 `ham-web-apt` 的模式拆 Worker，遵循 [`docs/domain/decode-worker-protocol.md`](docs/domain/decode-worker-protocol.md)，注意 `wasm-bindgen` CLI 版本与 `Cargo.lock` 一致。
4. **文案与翻译**：界面文案同步补 `data/i18n/{lang}/{domain}.json`（语义 key `域.词条`，`cargo make i18n-check` 校验重复 key、占位符、死条目与语言包新鲜度，改完跑 `cargo make i18n-pack`），正文译文放 `data/knowledge-i18n/`（`knowledge-i18n-check` 钉住漂移）。
5. **测试**：新增交互补 Playwright 用例，并把旅程追加到 `e2e/coverage-targets.json`（`grep` 子串需唯一命中）。
   工具 / 考试类路由没有任何功能用例字面量 `page.goto` 过时，`registry_check` 直接失败。依赖 `/api/*` 的页面用 `fixtures.ts` 的 `stubApi` 打桩，时间相关断言用 `page.clock` 固定。
6. **体积**：`cargo make ci` 末尾跑 `size-check`，任何产物超出 `perf-budget.json` 即失败。
   上调上限前先回答「这次增量换来了什么、能不能拆进 Worker」：纯计算且依赖重的放服务端或拆 Worker（像 `/api/sat-track` 那样），只有薄薄一层界面的才进主包。
   预算、现状数字、已评估并排除的方向与工具坑都在 [`docs/engineering/performance.md`](docs/engineering/performance.md) §5（上限怎么定的写在 §5.2，不在这里逐轮记流水）。

---

## 验证方式

```bash
cargo test -p ham-web-core            # 领域逻辑 + knowledge_consistency 回归
cargo test -p ham-web-app             # registry_check（注册表 ↔ 路由一致性、交互页 e2e 门禁）
cargo make check                      # 提交前门禁（组成见 docs/engineering/code-quality.md §2）
cargo make e2e                        # 构建 release + Playwright 全站冒烟与无障碍
cargo make e2e-coverage               # 覆盖率报告 e2e/test-results/coverage.md
cargo make size-check                 # 性能预算（需先 build-web）

# 需要本地样本的测试（样本不进仓库，未设置变量时自动跳过）
LRPT_REAL_IQ=/path/to/meteor-m2.wav cargo test -p ham-web-lrpt --release --test real_iq
```

---

## 相关文档

全部文档的目录与「何时看」见 [`docs/README.md`](docs/README.md)（唯一索引）。与本文直接相关的：

- [`README.md`](README.md) —— 上手、功能一览、常用任务与部署
- [`docs/reference/features.md`](docs/reference/features.md) —— 已实现功能的完整清单（本文「已完成」只留结论与指针）
- [`docs/engineering/code-quality.md`](docs/engineering/code-quality.md) —— 新增内容必须过的门禁（§2）
