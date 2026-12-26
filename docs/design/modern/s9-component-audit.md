# 跨页组件复用与设计一致性整改

审核基线：2026-12-25，`751075ae`。本清单跟踪产品两套皮肤、S9 和 PIXEL PRESS 的共性问题。
上一轮[共享面板与巴伦复审](s9-balun-page-redesign.md#shared-views)的验收仍有效。组件选型见
[现代风规范](../../ui/modern.md)与[控件清单](../../../crates/app/src/ui/README.md)，本页只记录问题和验收证据。

## 1. 审核口径

产品、S9、Press 路由清单各 186 项；两板各另有 11 个组件 / 规范入口。默认态检查 390、480、640、720、900、1024、1440px。
临界差异只算同路由、同名网格、可见子项数量一致、实际分列不同且阈值前后各 1px 一致的组合；不把子网格的线名、跨格图元或设计说明当成列。
手机壳另与真实 390px 视口对照，不把两类差异直接相加。Press 是派生版，不重复计入实现份数。
另测了无效 WAV、复盘的短 / 长分类、热图重算及三语 NEC；未穷举所有数据快照和交互排列。

基线正常项：55 页共享正文在 390 / 1440px 分别量到 214 / 215 个，脚注 102 / 106 个。普通正文四边 14px，
`flush` 四边 0，脚注左右和底距 14px。整改保持这些契约，不把图示、领域编号和必要的通栏分隔线强改成同一版式。

## 2. 整改清单

勾选表示已落地并有复验依据；尚未通过的项目保持未勾选。编号供回归用例和后续评审引用。

- [x] **A01 · P1 · 解码失败恢复**。14 页双皮肤输入无效 WAV，只有 `/psk-decode` 失去重选入口。`DecodeIntake` 仅在处理中或有结果时隐藏入口，错误后可保留载波值并再次选文件，成功态仍能重置。
- [x] **A02 · P1 · NEC 溢出**。`/nec` 640px 三语整页多出 26px，639px 正常。`align-items: start` 限于宽屏双栏，窄屏拉伸让表格在容器内滚动，不裁切页面。
- [x] **A03 · P1 · 提示引用**。像素风 `/muf` 240 格初次已有 240 个悬空 ID，改三次网格后达到 960 个。`Tooltip` 仅替换自己上次登记的 ID，保留外部说明。
- [x] **A04 · P1 · 表格名称**。390px 未具名滚动区：现代风 15 页 19 处、像素风 26 页 35 处。表格和滚动组件都要求 `aria_label`，表名常驻，实际溢出才设区域名；设备评测五张表按型号区分。
- [x] **A05 · P1 · 临界断点**。41 页、149 个不同网格、158 个「网格 × 宽度」组合；480 / 640 / 720 / 900 / 1024px 分别为 17 / 6 / 101 / 21 / 13 处。两板与产品实际分列对照，等于断点取宽档。
- [x] **A06 · P1 · 手机预览**。31 页 47 处实宽与模拟分列不同（其中 45 处 Press 与实宽相同）。按列型统一手机预览规则，修正 `/dsp` 规格读数、`/bandplan` 频段架、S9 外壳四页长标题和两页手机读数越界。
- [x] **A07 · P1 · 表头与焦点**。`/exam-comparison`、`/license-classes` 窄屏保留读屏列头；`/satellites`、`/exam-review`、地图、矩阵、DXCC 申请、瀑布底噪与信号覆盖表按实际溢出停靠；两板 `/regulations` 标题引用已补齐。
- [x] **B08 · P2 · 标题与正文**。`/browse`、`/mistakes`、`/bookmarks` 各 5 处，`/cards` 3 处、`/progress` 1 处及两种公共页尾改用 `SectionCard` 和 `ModernPanelBody`。保留 h2 / h3、结果播报、动作和焦点。
- [x] **B09 · P2 · 规模读数**。`/antennas` 与 `/antenna-array` 同形却分别是 10/14/11 和 9/14/10，现共用 10/14/10（间距走 token，底边不再用未登记的 11px）。`/bands`、`/bandplan` 也改用 `ModernReadoutBand`，单位、标签顺序与断点通过变体表达；两板用 `F.readoutStrip`。合并样式时阵列小注误继承 1.55 倍行高，Press 又缺少 S9 的中文字号修正。两板现共用 12px 中文小注，阵列保留 1.4 倍行高，型式册的 dBi 范围保留 10.5px。[读数回归](../../../e2e/tests/design_board_a11y.spec.ts)在 479、480、719、720px 逐格核对两页。
- [x] **B10 · P2 · 操作要点**。ATV 清单桌面侧距 16、手机 13，改用 `ModernTipsPanel` 的 14。RTTY / SSTV 复用 `ModernDomainTipsPanel`，Packet 复用要点字段，频率协调与分区图复用编号列表，极化与 WSPR 复用带读法键的行。保留通栏 / 内收差别。
- [x] **B11 · P2 · 测验反馈**。前缀、字母解释法与 RST 共用 `ModernJudgeFeedback` 与下一题、计分组件。波段复用计分和下一题，简语共用 `ChoiceDrill`，莫尔斯保留自动换题与专属判分。设计板统一判定、计数和下一题焦点。
- [x] **B12 · P2 · 概念卡**。极化与 WSPR 的字形、MUF 的 OWF 比例尺走 `ModernConceptCard` 插槽，编号 / 英文 / 标题 / 释义 / 读法键复用；不合并异构的图示卡。
- [x] **B13 · P2 · 解码状态**。THOR、MFSK、DominoEX、Olivia、NAVTEX、LRPT 六页手写错误块改用 `ErrorState`。14 页共用输入和状态部件，后台解码保留取消和已用时，PSK31 只提供真实的本地状态。
- [x] **B14 · P2 · 控件与计数**。两套皮肤的收藏筛选和呼号模式分别使用 `ChipTag`、`ChipGroup`；莫尔斯信道用 `Tabs` 保留方向键和延迟挂载。通用条数、概念数、两种要点计数集中到 `knowledge_parts`，序号用 core 的 `format_ordinal`。两板共用[分组选择和删除](../bookmark-groups.js)。
- [x] **G15 · 守卫**。[结构守卫](../../../crates/tools/src/structure_check/shared_views.rs)覆盖混写页面、公共组件和 S9 模板；补查拦截旧测验判定带、计分行和产品手写页签组、单选组，保留波段专属反馈与独立开关。[界面守卫](../../../crates/tools/src/ui_check.rs)限制页面直接调用 `button_class`，防止互斥模式退回只换颜色的按钮。`press-parity` 只验证样式拆分，不替代跨端对照。

## 3. 影响范围

**A04** 两套皮肤都有：`antenna-diy`、`practical-antennas`、`antenna-modeling`、`electronics`、`filters`、`power`、`receiver`、`rig-reviews`、`microwave`、`awards`、`portable`、`grid`、`logging-software`、`organizations`、`beginner`。
像素风另有：`tools`、`modes`、`cw-operating`、`exam-comparison`、`license-classes`、`analog-modes`、`rtty`、`gnuradio`、`sstv`、`weather-sat`、`feedline`。

**A05** 按断点列举，同页可能出现在多档。`cw-operating` 未通过严格差异判据，不计入 41 页。

- 480：`morse eme frequencies coordination beacons aurora polarization bands muf feedline`
- 640：`rst polarization balun feedline`
- 720：`formulas morse eme cheat-sheet confusables prefixes rst exam-comparison license-classes analog-modes modern-digital-modes modulation digital-comms lora dsp dv-network rtty ft8 sdr gnuradio aprs frequencies coordination beacons special-prop meteor-scatter aurora sstv weather-sat packet antennas antenna-array balun bands bandplan muf feedline radio-law`
- 900：`morse phonetic wspr packet antennas antenna-array balun bands bandplan feedline`
- 1024：`morse eme confusables phonetic wspr polarization balun feedline`

**A06** 手机壳：`exam waveform-lab log smith dxcc-map ui-spec atv vna-reader muf feedline antenna-topics antenna-analyzer gear amplifier bands bandplan microwave cabrillo iota dxpedition logging-software grounding learning-path compliance sstv-decode qsl-labels contest-calendar dx-spots solar sdr-map callsign-copy`。
与 A05 去重后共 68 页。面包屑越界：`lora radiogram china-ham iota`；手机读数越界：`eqsl callsign`。

## 4. 验收

执行入口见[测试规范](../../engineering/testing.md)和[性能预算](../../engineering/performance.md)。复验时分别记录静态守卫、交互、默认态宽度扫描、设计板与发布体积；不以编译成功代替浏览器结果。

- **A01–A04、A07、B08、B13**：[解码恢复](../../../e2e/tests/decoder_recovery.spec.ts)、[NEC 与提示引用](../../../e2e/tests/component_regressions.spec.ts)、[表名与键盘](../../../e2e/tests/table_names.spec.ts)、[面板契约](../../../e2e/tests/section_card_contract.spec.ts) 首批 93 项。整改前的发布包能复现三语 NEC 越界和 240 格悬空说明；整改后全部通过。另加表名原地切换语言的用例，检查收回横滚后表名不丢失。
- **A05–A07**：[跨端部件清单](../../../e2e/tests/board_layout.ts)与[设计板回归](../../../e2e/tests/design_board_a11y.spec.ts)。每个已登记网格分别比对三端的断点前、断点处、断点后列数；手机壳对照逐路由检查 390px 真实宽度、模拟宽度、标题引用和越界。
- **A07 日历补查**：两块设计板分别用 `.s9-stats-cal-week` 和 `.s9-pk-cal-head`。产品两处 `.md-cal-week` 现按父容器隔离，统计周列从受星期标题影响的 24px 恢复为 95px（7 × 11px + 6 × 3px），日期选择器的星期标题仍高 24px。修复前两条尺寸 / 排列断言均失败，修复后日历与翻月 4/4，统计、倒计时和学习日历双皮肤三语布局各 6/6。
- **A07 限高长表补查**：旧发布包两套皮肤都在[卫星过境长表](../../../e2e/tests/satellites.spec.ts)漏掉纵滚停靠，两板则由内层表身滚动、外层判断溢出。现由同一容器按两个方向的实际溢出管理焦点，NEC 方向表也不再固定停靠。发布包相关回归 89/89，另测传播预测、操作证、题库对照 12/12。已验证从表前控件按 Tab 进入、方向键实际滚动及筛短后退出 Tab 序。
- **B08、B14 面板与收藏补查**：发布包回归 63/63，含 8 项面板契约。覆盖 14px 正文内距、公共页尾自测的 `flush`、筛选与删除的独立焦点、取消收藏后保留其他卡片的笔记草稿，以及换卡后的焦点交接。
- **B10、B12 补查**：S9 极化、WSPR、频率协调、分区地图与 Packet 删除本地卡片或要点模板，改用 [F.conceptCard 与 F.tipRow](s9-console-kit-mapping.md)。比较两个工厂的 18 个调用页，13 页输出逐字一致，5 页只差标签间空白；九个知识页的 43 处卡片与要点逐项对照 Press 快照，结构、属性与内容一致。
- **B11、B14、G15 补查**：工具包单测 250/250，含新增守卫的正反例；`check-ui`、`check-structure` 与工具包 Clippy 通过。测验判分与计数、呼号方向键切换、莫尔斯信道状态保留和悬停等 12/12。
- **组件与交互**：扩展回归检出莫尔斯切换到 `Tabs` 后，悬停样式仍读取旧的 `data-on`。改为只匹配未禁用的 `data-state="inactive"`。修正后发布包两批回归 149/149、284/284（含上述 93 项），另测相邻调用方 59/59。发报时值测试固定按下 / 松开间隔 60ms，验证读数为 20 WPM。
- **布局与设计板**：`mobile_overflow`、`i18n_layout` 分别按两套皮肤跑完 186 条路由 × 中英西三语（各 6/6）。设计板 26/26，含全路由手机壳对照、临界网格、过境表六列对齐与窄屏列头、测验判定带间距与焦点、收藏分组；`press-check` 与 `press-parity` 的 185 页样式对照通过。
- **最终包复测**：表名切换、卫星降级、区域地图、解码、卡片和莫尔斯等 156/156；跨端断点与两套皮肤全站布局均再次通过。卫星接口降级直接查常驻表及数据行，不再依赖宽屏不存在的横滚区。语言检测使用同一次读数判定和报告；[浮点判据自测](../../../e2e/tests/layout_audit.spec.ts)覆盖题库原始选项和同一行的计算结果，后者仍须格式化。各批次有交集，不相加。
- **工程门禁**：`cargo make check`、`cargo make build-web`、`cargo make size-check` 全部通过。统一计数词形后再将 71 个纯词条表名改用 `TextValue::i18n`，保留依赖型号、数量等数据的动态绑定；68 项资源均在原预算内，实测见[性能记录](../../engineering/performance.md) §5.1–§5.2。

## 5. 未提交变更复审与修复追踪（2026-12-26）

> 对象：相对 `751075ae` 的已暂存工作区（复审时 958 文件；R9–R14 修复后 960 文件，新增 `heading_tag.rs` 与 `ModernPanel` 兼容别名所在文件）。对照本文 §2–§4、[`docs/ui/modern.md`](../../ui/modern.md) 与提交前门禁。
> 口径：逐项核对逻辑、规范、安全、性能与错误处理。状态 `待修` → `已修` / `已登记`（不改，写明理由）。
> 全部关闭后本节保留作落地记录。

| ID | 级别 | 位置 | 问题 | 处理 | 状态 |
| --- | --- | --- | --- | --- | --- |
| R1 | P0 | `docs/design/pixel/press/s9-embed-*.css`、`s9-pages/*.css` | `press-check` 失败 178 项：Press 生成物与当前 S9 源不一致，`cargo make check` 红 | 已跑 `cargo make press-build`；`press-check` 通过。Press 读数内距随 S9 源回到 8/14/12 | 已修 |
| R2 | P1 | `80-instrument-parts.css`、`docs/ui/modern.md` §4.3、B09、产品 e2e | `/antennas` 与 `/antenna-array` 读数 CSS 为 token 的 10/14/10，文档、B09 与 e2e 仍写 10/14/11；§2.4 禁止未登记的 11px | 四处统一为 10/14/10。浏览器实测两页均为 top/bottom 10px、左右 14px。`getComputedStyle().padding` 在上下相等时收成 `10px 14px`，e2e 按这个序列化断言 | 已修 |
| R3 | P1 | 提交前门禁 | 复审时 `check` 未通过；`build-web` / `size-check` 与产品 e2e 未在本轮复跑 | `cargo make check` 已通过。解码恢复 28/28；中文读数版式 2/2；设计板读数与两板全路由手机壳 3/3。en / es 译文用例在 `trunk serve` 下因缺 `postbuild` 知识库词典失败，属测试规范记载的环境限制，release 口径未在本轮重跑 | 已修 |
| R4 | P2 | `e2e/tests/decoder_recovery.spec.ts` | A01 写「成功态仍能重置」；引用用例只覆盖失败重选与取消。`psk_decode.spec.ts` 解出文本后也未点重置 | PSK31 成功出字后点「重新选择」，断言入口回来、结果消失。浏览器实测解出 `CQ TEST` 后重置成功 | 已修 |
| R5 | P2 | `e2e/tests/design_board_a11y.spec.ts` | A06 验收写全路由手机壳对照；现有用例只遍历 S9 | 已补 PIXEL PRESS 全路由 390px 实宽 / 模拟宽、标题引用与越界扫描，与 S9 全路由一并 2/2 | 已修 |
| R6 | P3 | `kit_modern/knowledge_parts/mod.rs` | C3.2：文件夹模块的 `mod.rs` 应只放声明与重导出，这里还有计数函数和单测 | 共享函数与测试挪到 `shared.rs`，`mod.rs` 只保留模块声明与重导出 | 已修 |
| R7 | P3 | `panel_foot.rs` 与各调用页 | `PanelFootStyle::Spaced` 与 `Plain` 同为 8px 顶距，继续传递会误导间距 | 已删除 `Spaced`，调用点改回默认脚注。`/feedline` 实测脚注顶距仍为 8px | 已修 |
| R8 | P3 | `tips_panel.rs`、`packet/modern/discipline_panel.rs` | 要点字段已共用，外层行循环仍各写一份 | **已登记**：Packet 用 `ol`/`li`、`data-tone` 与知识库标签，TipsPanel 用 `article` 与界面词典；外壳不同，不合并 | 已登记 |
| R9 | P3 | 本节开头 | 复审范围仍写「917 文件」，当前暂存工作区实际为 958 文件（修复后 960） | 口径按 `git status` 对账更新为 960 文件 | 已修 |
| R10 | P3 | `pages/wefax_decoder/wefax_decoder_page.rs` | 格式分支的响应式闭包内每次重算都生成 `wefax-lpm` / `ioc` / `modulation` 的 DOM id，切换格式时 `<label for>` 与控件 id 抖动 | 三个 id 建在分支闭包外、分支内 clone 使用；切换格式不再改写 id | 已修 |
| R11 | P3 | `kit_modern/tips_panel.rs`、`kit_modern/knowledge_parts/domain_tips_panel.rs` | 组件渲染路径用 `assert_eq!` 校验静态元数据长度，发布 WASM 失配时会运行时 panic；ATV 与现代数字模式的标签数组未在编译期固化等长 | 双列组件改 `debug_assert_eq!` 并保留全部要点（缺标签 / 域信息时退化为空值，不再 panic）；ATV 与数字模式补 `const _: () = assert!(…)`，其余调用方已由 `[&str; TIPS.len()]` / `[TipMeta; TIPS.len()]` 类型或既有测试约束 | 已修 |
| R12 | P3 | `ui/table/scroll_overflow.rs` | `ResizeObserver` 只观察挂载瞬间的直接子元素，后续替换 / 追加直接子元素会漏观察 | 增挂 `MutationObserver`（直接子节点变化）并把新子元素并入观察、取消已移除节点的观察、立即重算溢出；卸载时一并断开 | 已修 |
| R13 | P3 | `ui/tooltip.rs` | Tooltip 卸载时不清理由它写入目标元素的 `aria-describedby` 与 `data-tip-description`，目标元素保留时会留下悬空引用 | 记录绑定的目标元素；`on_cleanup` 仅在 `data-tip-description` 仍指向本实例时移除自身 id 并删除该属性，保留调用方与其它说明 | 已修 |
| R14 | P3 | `components/common/section_card.rs` | 通用 `SectionCard` 直接依赖 `kit_modern::PanelTitleTag`，形成 `common → kit_modern` 的跨皮肤反向耦合 | 标题层级类型抽到 `components/common/heading_tag.rs`（`HeadingTag`），`kit_modern` 保留 `PanelTitleTag` 兼容别名；现有 317 处引用无需改动 | 已修 |

### 5.1 提交前验证

1. `cargo make press-build` 后 `cargo make check` 已通过。正式提交仍用 `cargo make ci`（含 release 构建与体积预算）。
2. 产品读数：中文「各档版式」2/2；浏览器实测 `/antennas` 与 `/antenna-array` 内距 10/14/10。en / es 档需 release 口径，因 trunk 缺知识库词典未作为本轮红灯。
3. 解码：`decoder_recovery.spec.ts` 28/28；浏览器实测 PSK31 成功后「重新选择」回到上传区。
4. 设计板：读数带断点 1/1；S9 与 PIXEL PRESS 全路由手机壳 2/2。
5. `/feedline` 默认脚注顶距 8px，无 `data-join`。
6. 本轮二次复审（R9–R14）：`cargo make check` 复跑通过；`cargo make size-check` 68 项资源仍在预算内。浏览器 e2e 未在本轮重新起服务复跑，涉及 Tooltip / 滚动观察器的回归沿用上一轮结果，提交前按 §5.1 第 1、3、4 条复跑。
