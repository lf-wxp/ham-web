# S9 · 收发信机页面重设计方案

> **性质**：**设计提案 + 设计板落地 + 现代风产品页落地**。描述 `/transceiver` 在 S9 CONSOLE 视觉语言下的重新设计；方案已落成页面级板
> `pg_transceiver`（`docs/design/modern/s9/src/pages/pg_transceiver.js` + `s9/style/page-specific.css` 的 `.s9-trx-*` 段 +
> `s9/src/core.js` 的 `OVR-/transceiver` + `s9/src/constants.js` 的提升登记）；
> 2026-12-28 已按 §11 落成现代风产品页（`crates/app/src/pages/transceiver/modern/`），像素风保留旧版
> 「接收机指标表 + 核心概念 + 选购要点」（`pages/transceiver/pixel.rs`）。下面「产品页未改」是提案时的基线记录
> （`crates/app/src/pages/transceiver.rs` 当时仍是三张卡；像素风与现代风同样未改）。
> **功能基线**：`crates/app/src/pages/transceiver.rs` 的**现行全部功能**——页头标题「收发信机」/ 副标题
> 「接收机指标 · 超外差架构 · 选购要点」；`crates/core/src/receiver.rs::RECEIVER_METRICS` 的 6 行 × 3 字段
> （指标 / 含义 / 影响），经 `TableSection` 渲染成「接收机关键指标」表；`crates/core/src/transceiver.rs::TRANSCEIVER_CONCEPTS`
> 的 4 条核心概念（术语 / 说明），经 `ConceptsSection` 渲染成两列；`BUYING_TIPS` 的 4 条选购要点，经 `BulletSection`
> 渲染成无序列表。路由外壳在页尾追加「自测 3 题」（`/transceiver → 设备`，A 类题库）与「相关主题」4 条
> （接收机指标 / 功率放大器 / SDR / 设备评测与选购）。`/transceiver` 的 `PageSignature` 是 **`Read`**
> （`crates/core/src/interaction.rs`），注册表图标 `radio`，分组 `GROUP_EQUIPMENT`；`core::search` 收录 8 条
> （4 条概念 + 4 条要点；接收机指标由 `/receiver` 统一索引）；**没有** `ProvenanceNote`、页内搜索、筛选、排序、
> 收藏、详情、计算、存储或第二个题库。逐项对照见 §1.1 与 §7。
> **视觉基线**：[`s9-console-design-spec.md`](s9-console-design-spec.md) §3–§7 与 `docs/design/modern/s9/` 的运行中源码；
> 取值以源码为准（规范 §1.3）。本文的 `s9-trx-*` 类名与 S9 的 `--*` token **不进入产品代码**（规范 §1.1）。
> **设计板位置**：`/transceiver` 已由 7 行路由骨架板**原位替换**为页面级板 `pg_transceiver`（`key: 'equipment'`、
> 签名 `read`、数据契约 `OVR-/transceiver`）；`constants.js` 把它登记进 `PROMOTED_PAGE_BOARDS`，并在
> `PG_SIG_OVERRIDES` 里把板头签名从族的 `tools` 纠正为产品真实的 `read`。`S9.pages` 仍为 **198** 张；
> 验证时页面级 **186**、骨架 **0**（以运行时为准）；
> 板号 **124 / 198**。落板方式见 §8，验收见 §8.3。
> **不适用范围**：`crates/app/` 的现代风 / 像素风规范（`docs/ui/*.md`）。本文只描述 S9 设计；产品如何按 token 重写、
> 像素风是否同步，由后续产品决策。

---

## 0. 结论速览

把「三张平铺的文本卡」改成一座**收发双链台（DUAL-CHAIN RIG）**：

1. **页头先给一条双链**。旧页第一屏只有标题、副标题和表格第一行；新页页头右侧是一只 **380px 的双链仪**：
   接收链 5 站（解调 / 中频 / 混频 / 镜像 / 前端）、发射链 4 站（话筒 / 驱动 / 功放 / 保护），
   两条链共用一根天线；4 个概念以 C1–C4 标记挂在链位上。读者在读到正文前就知道这页在讲**一条收发共用天线的双链路**。
2. **01 把 6 行表拆成 6 张指标行卡**。每张卡只回答「看什么（含义）」与「由什么决定（影响）」；
   动态范围与三阶截点两条原句自带关系，各配一张**关系图**：
   动态范围画「下端 噪底 / MDS ↔ 上端 1dB 压缩点 / 三阶截点，两端之差才是动态范围」；
   IP3 画「输入 +1 dB → 三阶产物 +3 dB」的 1 : 3 条。两张图都只画关系，**不标数值、量程或测试条件**。
3. **02 把 4 条概念放回链路**。旧页两列定义列表；新页 4 张落点卡：C1 超外差落在「混频 → 中频（IF）」、
   C2 镜像频率落在「混频前的对称频率」、C3 末级功放落在「发射链 · 末级」、C4 驻波保护落在「天线口 · 失配检测」。
   卡上仍是术语 + 说明两段原文；RX / TX 与站名只是呈现派生。
4. **03 把 4 条要点做成决策卡**。按「先定用途，再看接收，然后留扩展，最后保天线」排列；
   每张卡给一个短名（用途 / 指标 / 扩展 / 预算）、一行关键摘词、chips 与完整原句。不补型号、价格、功率档或推荐清单。
5. **04 页尾与页面分开**。自测 3 题与相关主题 4 条仍是路由外壳追加的块，但被移进独立的「04 页尾」面板：
   三格各自给出大号 `3 题` / `4 条` / `—`，并写明 `TransceiverPage` 未挂 `ProvenanceNote`。
6. **数字有出处**。`6 / 4 / 4` 取三个集合的长度；`30 段` = 6 × 3 + 4 × 2 + 4；站内搜索 `8 条` = 4 概念 + 4 要点；
   页尾 `3 题` 来自 `topic_quiz::TOPIC_TOPS` 的 `/transceiver → 设备`；`4 条` 相关主题来自 `related::RELATED`。
   改数据不用改版面读数。
7. **能力一条不多**。仍是 6 项指标 + 4 条概念 + 4 条要点 = **30 段原文**（30 个唯一字符串）；不新增搜索、筛选、
   排序、收藏、已读、掌握度、详情抽屉、复制、分享、导出、打印或第二个题库；不接电台、不测功率、不读存档、
   不发请求、不写 URL。双链仪、C1–C4 落点、两张关系图、决策短名与关键行都是呈现派生。
8. **未渲染的常量仍不引入**。`transceiver.rs` 另再导出 `NOISE_CONCEPTS`（6 条）与 `NOISE_BASICS`（7 条），
   `receiver.rs` 另有 `RECEIVER_TIPS`（4 条）；它们属于 `/noise` 与 `/receiver`，本页不画噪声表、不给读数。

一句话：**从「三张同构文本卡」变成「一条双链仪 + 六张指标行卡 + 两张关系图 + 四张概念落点卡 + 四张选购决策卡 + 三格页尾」——
原文仍是唯一事实，链位、关系图、短名与摘词都只是呈现派生。**

> **实测口径**（详见 §1.2、§6 与 §8.3）：
> - 旧页现代风 1440×1000：文档 **2,428px**；接收指标 **511px**、核心概念 **255px**、选购要点 **272px**；
>   自测 3 题 **797px**、相关主题 **101px**；正文段（页头 + 三块）**1,234px**；横向溢出 **0**。
> - 旧页现代风 390×844：文档 **2,961px**；接收指标 **607px**、核心概念 **450px**、选购要点 **331px**；
>   自测 3 题 **904px**、相关主题 **139px**；正文段 **1,548px**；横向溢出 **0**。
> - 旧页默认像素风 1440 / 390：文档 **2,043 / 2,787px**；三块 **366 / 197 / 185px** 与 **474 / 389 / 249px**；
>   自测 3 题 **776 / 1,046px**；相关主题 **113 / 153px**；横向溢出 **0**。
> - 新设计板 `pg_transceiver` 1440：页面板 **1,114 × 4,872px**；产品正文段（页头至页尾）**2,427px**；
>   页头 **312px**；4 项读数 **88px**；01 指标 **788px**；02 概念 **438px**；03 选购 **423px**；04 页尾 **308px**；
>   板专用五块 **608 / 339 / 751 / 383 / 245px**；横向溢出 **0**。
> - 1200：页面 **874 × 5,273px**；正文六块 **354 / 105 / 851 / 481 / 486 / 327px**。
> - 1024：页面 **698 × 6,413px**；正文 **533 / 105 / 1,399 / 501 / 486 / 345px**。
> - 900：页面 **586 × 6,970px**；正文 **553 / 105 / 1,443 / 545 / 559 / 627px**。
> - 720：页面 **642 × 7,558px**；正文 **533 / 174 / 1,456 / 773 / 723 / 627px**。
> - 640：页面 **562 × 7,908px**；正文 **553 / 174 / 1,521 / 817 / 764 / 647px**。
> - 480：页面 **430 × 8,974px**；正文 **598 / 192 / 1,690 / 881 / 867 / 684px**。
> - 390：页面 **340 × 10,322px**；正文 **706 / 209 / 1,794 / 1,004 / 999 / 773px**。
> - 360：页面 **310 × 11,114px**；正文 **757 / 209 / 1,832 / 1,024 / 1,073 / 773px**。
> - 手机预览 360 / 390 / 480：页面 **312 × 10,270 / 342 × 9,751 / 432 × 8,776px**；三档均 **0 横向溢出**。
> - 正文段相对旧现代风：桌面 **+96.7%**（2,427 vs 1,234）；移动端 **+258.9%**（5,555 vs 1,548）。
>   桌面正文段与旧页**整页**（2,428px）几乎等高；移动端增长来自六张指标行卡、两张关系图与四张决策卡（§9）。
> - 本次验证：`node --check` 通过（`pg_transceiver.js` / `core.js` / `constants.js`）；运行时
>   `S9.pages.length = 198`、页面级 **186**、骨架 **0**、板号 **124 / 198**、`/transceiver` 精确落板到
>   `pg_transceiver`（签名 `read`，板头无「· 骨架」）；core 的 **30 / 30 段原文、30 个唯一串**在数据层逐字命中；
>   浏览器 console **0 error / 0 pageerror**；暗色 1440 的 axe（WCAG 2.1 AA，`#board` 范围）**0 违规**
>   （2 类 incomplete：`aria-valid-attr-value` 1 节点、`color-contrast` 14 节点；亮色为 1 + 6 节点）；
>   1440 / 1200 / 1024 / 900 / 720 / 640 / 480 / 390 / 360 与 360 / 390 / 480 手机预览均 **0 页面横向溢出**。

---

## 1. 设计目标与现状诊断

### 1.1 现有功能盘点（唯一基线）

先固定「有什么」，后文所有版式都只能重排这些内容，不能凭空增加能力。

| 模块 | 现行实现 | 数据 / 状态 |
| --- | --- | --- |
| 页面身份 | `KnowledgePage`：标题「收发信机」、副标题「接收机指标 · 超外差架构 · 选购要点」 | `shell.transceivers`、`knowledge.receiver-specs-superheterodyne-architecture` |
| 页面签名 | `PageSignature::Read`（`interaction.rs` 的 `/transceiver`） | 只影响页面级过渡，内容仍是静态速查 |
| 接收指标 | 一张 `TableSection`：标题「接收机关键指标」，表头 指标 / 含义 / 影响，6 行 | `RECEIVER_METRICS`（6 行 × 3 字段，`receiver.rs`） |
| 核心概念 | `ConceptsSection`：标题「核心概念」，两列 4 条（术语 + 说明） | `TRANSCEIVER_CONCEPTS`（4 条 × 2 字段） |
| 选购要点 | `BulletSection`：标题「选购要点」，4 条无序列表 | `BUYING_TIPS`（4 条） |
| 页尾自测 | `TopicQuiz`：`/transceiver → 设备`，A 类题库抽 3 题；可「换一组」，作答即判分 | `topic_quiz::TOPIC_TOPS` + 本地题库；可为空 |
| 页尾相关 | `RelatedTopics`：接收机指标 / 功率放大器 / SDR / 设备评测与选购 | `core::related::RELATED`（4 条） |
| 站内搜索 | 8 条：4 条概念 + 4 条要点（接收机指标由 `/receiver` 统一索引） | `core::search::pairs / tips` |
| 多语言 | 30 段正文经 `kt_tracked()` 挂知识库词典；标题 / 副标题 / 区块标题走 `t()` | `transceiver.json` 12 键 + `receiver.json` 18 键 |
| 加载 / 空 / 错误 | **没有**：6 行、4 条与 4 条都是编译期常量，恒非空 | 不请求、不读存档 |
| URL / 存储 | 不写 URL、不落盘、不发请求 | 刷新回到默认；无状态 |
| 页尾溯源 | **没有**：`TransceiverPage` 不含 `ProvenanceNote` | 不画「依据 / 核对日期」 |
| 站内搜索框 | **没有**：页面不画搜索框；搜索是外壳能力 | 页内不出筛选 / 搜索控件 |
| 站点页脚 | 页面未调用 `use_no_site_footer`，由站点外壳承担 | 设计板不画页脚 |

**基线口径**：本页是「6 项接收指标 × 4 个核心概念 × 4 条选购要点」的**静态整机速查**。它**没有**搜索、筛选、
排序、收藏、已读、掌握度、进度存档、详情页 / 抽屉、复制、分享、导出、打印或第二个题库；也没有页内锚点、
机型库、价格表、功率读数或仪器连接。`/receiver`（指标详解与噪声链）、`/amplifier`（功率放大器）、
`/sdr`（软件定义无线电）、`/gear`（设备评测与选购）、`/meters`（测量仪表）是相邻页；本页不引用它们的任何读数。

**30 段原文（逐字基线）**：

| # | 指标 | 含义 | 影响 |
| --- | --- | --- | --- |
| 01 | 灵敏度 | 能接收的最弱信号电平（dBm / μV） | 由噪声系数与带宽共同决定，数值越小越灵敏。 |
| 02 | 选择性 | 区分相邻频率信号的能力 | 取决于中频滤波器带宽与矩形系数。 |
| 03 | 动态范围 | 同时处理强信号与弱信号的能力 | 下端是噪底 / MDS，上端是 1dB 压缩点或三阶截点 —— 两者之差才是动态范围。阻塞动态范围 ≈ P1dB − MDS；双音无杂散动态范围 ≈ (2/3)·(IP3 − MDS)。只提 P1dB / IP3 会漏掉「收窄带宽、降低 NF 同样能提高动态范围」这一半。 |
| 04 | 三阶截点 IP3 | 衡量互调失真抑制能力 | IP3 越高，强信号下互调产物越小。输入每升高 1dB，三阶互调产物升高 3dB；由此得到 IIP3 ≈ Pin + IMD/2（IMD 为三阶产物相对单音的 dBc）。 |
| 05 | 阻塞 | 强邻道信号压制弱信号的现象 | 取决于前端滤波与 AGC 性能。 |
| 06 | 镜像抑制 | 抑制镜像频率假响应的能力 | 超外差指标，二次变频可明显改善。 |

| # | 概念 | 说明 |
| --- | --- | --- |
| C1 | 超外差 | 把接收信号与本振混频，变频到固定中频（IF）再处理，选择性高。 |
| C2 | 镜像频率 | 与本振相差一个中频的对称频率，抑制不足会产生假响应。 |
| C3 | 末级功放 | 发射机的功率放大级，决定输出功率，需良好匹配天线。 |
| C4 | 驻波保护 | 天线失配时自动降低功率，保护功放不被反射功率损坏。 |

四条选购要点：按用途选择（本地 VHF/UHF / 远距离 DX HF）／关注接收指标（灵敏度、选择性、动态范围比发射功率更重要）／
考虑扩展（内置天调、CAT/USB、SDR 频谱显示）／预算内优先天线与馈线质量。

### 1.2 现状实测

旧页（现代风 `ui:uiStyle = modern`；默认像素风同构）在 1440×1000 / 390×844 的实测：

| 项 | 现代风 1440 | 现代风 390 | 像素风 1440 | 像素风 390 |
| --- | --- | --- | --- | --- |
| 文档总高 | **2,428px** | **2,961px** | **2,043px** | **2,787px** |
| 接收指标 | **511px** | **607px** | **366px** | **474px** |
| 核心概念 | **255px** | **450px** | **197px** | **389px** |
| 选购要点 | **272px** | **331px** | **185px** | **249px** |
| 自测 3 题 | **797px** | **904px** | **776px** | **1,046px** |
| 相关主题 | **101px** | **139px** | **113px** | **153px** |
| 横向溢出 | **0** | **0** | **0** | **0** |

> 自测块高度随抽中的 3 道题变化，上表是单次实测；旧页表格在 390 下用 `min-w-[640px]` 在 `ScrollRegion`
> 内横向滚动，页面本身不溢出。

### 1.3 诊断

1. **三块同构、编号重复**。三张卡的区块序号都写作「01」，读者无法从版式判断先读哪块；指标表、概念列表与
   要点列表在视觉上等权，而它们的读法完全不同（查表 / 认链 / 选机）。
2. **概念没有落点**。「超外差」「镜像频率」「末级功放」「驻波保护」四个词分属接收链与发射链，旧页只把它们
   平铺成两列，读者不知道哪个概念在链路的哪一段。
3. **长句没有视觉出口**。动态范围与 IP3 的「影响」是六行里最长的两段，自带「两端」与「1 dB : 3 dB」的关系，
   却和「取决于前端滤波」一样挤在表格单元格里。
4. **页尾比正文更重**。旧页自测 797px（桌面）/ 904px（移动），比三块正文的总和还高；相关主题只有 101 / 139px。
5. **首屏没有回答「这页有什么」**。标题与副标题只列了三个主题词，没有总数、没有链路、没有读法。

---

## 2. 设计概念：收发双链台 / DUAL-CHAIN RIG

**概念**：把收发信机画成一条**共用天线的双链路**，再把 6 项指标、4 个概念与 4 条要点分别落到「指标牌 / 链位 / 决策卡」。

1. **双链（DUAL CHAIN）**：接收链 5 站（解调 / 中频 / 混频 / 镜像 / 前端），发射链 4 站（话筒 / 驱动 / 功放 / 保护），
   两条链共用右侧的「天线」竖栏。站名是设计标注，不是 core 字段；链位只表达概念落在哪一段。
2. **指标牌（SPEC SHEET）**：6 项指标按 core 行序排成六张行卡；每张只保留「含义 / 影响」两列，编号与英文微标签
   放在行首。动态范围与 IP3 两张卡多一块关系图。
3. **落点（STATION）**：C1–C4 与双链仪的标记一一对应；每张概念卡给 `RX / TX` 与站名，
   但概念本身只有「术语 + 说明」两段原文。
4. **决策卡（DECISION）**：4 条要点按「用途 → 指标 → 扩展 → 预算」排；短名、关键行与 chips 都是摘词，
   原句完整保留在卡底。
5. **关系图（RELATION）**：动态范围用左右两端 + 中间横条表达「两者之差」；IP3 用 1 格 : 3 格的条形表达
   「输入 +1 dB → 产物 +3 dB」。两张图都只画关系，不标数值、量程、频率或测试条件。

**边界**：双链仪、站名、C1–C4 落点、关系图、决策短名与 chips 都是**版式层**；30 段原文一字不改。
本页不引入 `NOISE_CONCEPTS` / `NOISE_BASICS` / `RECEIVER_TIPS`，也不画噪声链、S 表读数或仪器面板。

---

## 3. 信息架构与版式

### 3.1 桌面骨架（≥ 1025px）

```
页头（左文 + 右 380px 双链仪）
  ├─ 身份：EQUIPMENT / TRANSCEIVER · 收发信机 · TRANSCEIVER
  ├─ 计数：6 项接收指标 · 4 个核心概念 · 4 条选购要点 · 30 段原文
  ├─ 副标题 / 导读 / 三步读法（A 读指标 · B 认链路 · C 按用途选）
  ├─ 标签：STATIC · 编译期 / SIG · READ / NO INPUT · 只读
  ├─ SCOPE：指标详解 → /receiver，功放 → /amplifier，SDR → /sdr，选购 → /gear
  └─ 双链仪：RX 5 站 + TX 4 站 + 共用天线 + C1–C4 标记
4 项读数（6 项 / 4 个 / 4 条 / 30 段）
01 接收指标（6 张行卡；动态范围与 IP3 各一张关系图）
02 概念落点（2×2 四张卡）
03 选购（2×2 四张决策卡）
04 页尾（自测 3 题 / 相关 4 条 / 溯源未挂载）
状态与空态 / 版式状态 / 数据契约 / 改版对照 / 族级参考
```

### 3.2 模块顺序与旧页对应

| 新页 | 内容 | 旧页对应 |
| --- | --- | --- |
| 页头 | 身份 + 双链仪 + 读法 + 边界 | 页头标题 / 副标题 |
| 4 项读数 | 6 / 4 / 4 / 30 | 无（设计板派生） |
| 01 接收指标 | 6 张行卡 + 2 张关系图 | 「接收机关键指标」6 行表 |
| 02 概念落点 | 4 张 C1–C4 卡 | 「核心概念」两列定义列表 |
| 03 选购 | 4 张决策卡 | 「选购要点」无序列表 |
| 04 页尾 | 自测 / 相关 / 溯源 | 路由外壳追加的两块 |
| 元面板 | 状态 / 版式 / 契约 / 改版 / 族级 | 无（设计板口径） |

### 3.3 状态与空态

页面主体（6 + 4 + 4 条）是编译期常量，恒非空；没有加载 / 错误态。唯一的可见性分支来自外壳：

- **自测**：题库无候选时整块不出现；候选不足 3 道时按实际条数显示。
- **相关主题**：4 条静态登记，恒显示；不在本页做空态。
- **溯源**：`TransceiverPage` 未挂 `ProvenanceNote`，设计板明确标「未挂载」。
- **窄屏**：单列重排，双链仪按容器缩放，不横向溢出。

---

## 4. 各功能模块的呈现

### 4.1 页头

- **左文**：kicker `EQUIPMENT / TRANSCEIVER`；标题「收发信机」+ 英文小标 `TRANSCEIVER`；
  计数 `6 项接收指标 · 4 个核心概念 · 4 条选购要点 · 30 段原文`；副标题逐字保留
  「接收机指标 · 超外差架构 · 选购要点」。
- **导读**：说明「先读指标 → 再放回链路 → 最后按要点选机」，并明确「不接电台、不测功率、不列型号与价格」。
- **读法**：`READ PATH` + `A 读指标` / `B 认链路` / `C 按用途选`，与正文顺序一致。
- **标签**：`STATIC · 编译期` / `SIG · READ` / `NO INPUT · 只读`。
- **SCOPE**：本页只做整机速查；接收机指标详解 → `/receiver`；功率放大 → `/amplifier`；SDR → `/sdr`；
  设备评测与选购 → `/gear`。
- **双链仪**：380px 面板；RX 5 站、TX 4 站、右侧「天线 / 收发共用」竖栏；C1–C4 用 9px 等宽角标挂在
  混频 / 镜像 / 功放 / 保护四站上；底部注「只画链路位置；站名是设计标注，不标频率、增益与功率」。

### 4.2 4 项读数

| 格 | 值 | 标签 | 说明 |
| --- | --- | --- | --- |
| 1 | 6 项 | 接收指标 | 指标 / 含义 / 影响 三字段 |
| 2 | 4 个 | 核心概念 | 超外差 / 镜像 / 末级功放 / 驻波保护 |
| 3 | 4 条 | 选购要点 | 用途 → 指标 → 扩展 → 预算 |
| 4 | 30 段 | 原文 | 6 × 3 + 4 × 2 + 4 |

四项都是派生读数：6 / 4 / 4 来自集合长度，30 来自字段数求和。

### 4.3 01 接收指标（6 张行卡 + 2 张关系图）

**行卡结构（桌面四列）**：

```
01  SENSITIVITY   灵敏度        含义  能接收的最弱信号电平（dBm / μV）   影响  由噪声系数与带宽共同决定…
```

- 编号照 core 行序（01–06）；英文微标签只作类型扫读，不替代中文名。
- 「含义」用次要色、「影响」用正文色：前者是定义，后者是判断依据。
- 六张卡统一用接收侧蓝色；不按内容再分族，避免造出 core 没有的分组。

**两张关系图**：

| 指标 | 图形 | 图上文字 | 不画什么 |
| --- | --- | --- | --- |
| 动态范围 | 左端「下端 / 噪底 / MDS」+ 横条 + 右端「上端 / 1dB 压缩点 / 三阶截点」 | 「两端之差才是动态范围」 | 不标 dB 值、量程、测试带宽 |
| 三阶截点 IP3 | 两行条形：输入 1 格 / 三阶产物 3 格 | 「输入 +1 dB」「+3 dB」「只画 1 : 3 的关系」 | 不标 dBm、IP3 数值、测试音功率 |

**窄屏重排**：≤ 720px 时行卡改为「编号 + 英文 → 指标名 → 含义 → 影响 → 关系图」单列；
关系图的左右两端在 ≤ 480px 改为上下排列，横条整宽。

### 4.4 02 概念落点（C1–C4）

| 卡 | 概念 | 落点（呈现派生） | 关键行 |
| --- | --- | --- | --- |
| C1 | 超外差 | RX · 混频 → 中频（IF） | 混频 → 固定中频 |
| C2 | 镜像频率 | RX · 混频前的对称频率 | 相差一个中频 |
| C3 | 末级功放 | TX · 发射链 · 末级 | 决定输出功率 |
| C4 | 驻波保护 | TX · 天线口 · 失配检测 | 失配降功率 |

- 卡头：C 编号 + 术语 + 英文微标签；卡身：`RX / TX` 角标 + 站名，说明逐字照录，底部关键行用最深底色。
- 四条按 core 行序，不按 RX / TX 重排；颜色只区分「接收侧蓝 / 镜像紫 / 发射橙 / 保护绿」。
- 段末注：RX / TX、站名与关键行是呈现派生，不新增架构、器件或指标；概念卡不展开电路图，也不给元件值。

### 4.5 03 选购（4 张决策卡）

| # | 短名 | 关键行 | chips |
| --- | --- | --- | --- |
| 01 | 用途 | 本地 VHF/UHF · 远距离 DX HF | 本地通联 / VHF / UHF / 远距离 DX / HF |
| 02 | 指标 | 接收指标 > 发射功率 | 灵敏度 / 选择性 / 动态范围 / 发射功率 |
| 03 | 扩展 | 天调 · CAT/USB · SDR 频谱 | 内置天调 / CAT / USB / SDR 频谱显示 |
| 04 | 预算 | 天线与馈线优先 | 天线 / 馈线 / 比电台更关键 |

- 卡头左侧编号、右侧短名（描边标签）；关键行 15px 加粗；chips 只取原句里的词；卡底是完整原句。
- 四条按 core 顺序（用途 → 指标 → 扩展 → 预算），不改写、不增补型号或价格。
- 段末注：短名与 chips 是摘词，完整意思以原句为准；本页不列具体机型、价格、功率或购买渠道。

### 4.6 04 页尾

| 格 | 读数 | 口径 | 行为 |
| --- | --- | --- | --- |
| 01 自测 | 3 题 | `/transceiver → 设备`，A 类题库；单选 / 多选，作答即判分，显示已答 / 答对，可「换一组」 | 候选不足 3 道按实际条数；题库无候选时整块不出现 |
| 02 相关主题 | 4 条 | `core::related::RELATED`：接收机指标 / 功率放大器 / SDR / 设备评测与选购 | 跳转后离开本页；不复制目标页内容 |
| 03 溯源 | — 无 | `TransceiverPage` 未挂 `ProvenanceNote` | 不画「依据 / 核对日期」 |

> 页尾块由 `main_content.rs` 追加，不属于本页数据契约；本板只标位置，不复制题库题目，也不画假按钮。

### 4.7 状态、版式、契约、改版与族级

- **状态与空态**：14 条（6 项指标 / 4 条概念 / 4 条要点 / 30 段原文 / 双链仪 / C1–C4 落点 / 两张关系图 /
  自测 / 相关 / 溯源 / 搜索 / 译文 / 窄屏 / 加载错误），逐条标「单测钉住 / 原文照录 / 呈现派生 / 示意样本 /
  本地题库 / 静态数据 / 缺席 / 外壳能力 / 译文层 / 必须保持」。
- **版式状态**：桌面 / 平板 / 窄屏 / 手机预览四张卡，写清各档的列数与页尾位置。
- **数据契约**：17 行（元数据、6 行 × 3 字段、4 条 × 2 字段、4 条要点、区块标题、计数、双链仪、C1–C4 落点、
  两张关系图、自测、相关、搜索、多语言、空态、写入、未渲染常量），来源写到 `OVR-/transceiver`、
  `RECEIVER_METRICS`、`TRANSCEIVER_CONCEPTS`、`BUYING_TIPS`、`transceiver.json` / `receiver.json`、
  `TOPIC_TOPS`、`RELATED`、`core::search`。
- **改版对照**：10 条（第一屏 / 结构 / 指标 / 概念 / 选购 / 页尾 / 手机 / 视觉 / 能力 / 边界）。
- **族级参考**：共享骨架、组件规范、差异清单、相邻页面、覆盖路由。

---

## 5. 视觉样式

### 5.1 取值

| 项 | 取值 |
| --- | --- |
| 页面底 / 面板 | `--surface` / `--surface-2`（S9 暗色）；面板 1px `--line`、圆角 `--r4`（板）/ `--r2`（卡） |
| 文字 | 标题 `--fg`；说明 `--muted`；微标签 `--font-mono` |
| 链色 | RX 蓝 `--blue`；TX 橙 `--accent`；镜像紫 `--violet`；保护绿 `--green`；状态金 `--gold` |
| 指标 | 统一蓝；关系图描边用 `--blue-wash` + `--trx-tone` |
| 字号 | 页题 30px；卡名 16px；正文 12.5–15px；中文最小 12px；英文微标签 8.5–11px（仅英文） |
| 间距 | 页面纵向 gap 14px；面板内 12–16px；卡片 gap 10px |
| 动效 | 只继承 S9 的进场 `--i` 阶梯；页面内没有无限循环动画、没有自动播放 |

### 5.2 链路语言

- **站（NODE）**：1px 边框 + 顶部 2px 链色；图标 20×16 线性字形；标签 12px；C 角标 9px 等宽。
- **镜像（IMAGE）**：镜像站用虚线边框，提示「对称频率」不是一条实体支路；不画第二条本振。
- **共用天线（ANTENNA）**：右侧竖栏 + 虚线分隔 + 「收发共用」；不画双工器或切换开关。
- **关系图（RELATION）**：只用横条、端帽与 1 : 3 的格数；不引第三方图表库，不用波形冒充读数。

### 5.3 可访问性

- 双链仪是 `role="group"` + 中文 `aria-label`（「接收链五站、发射链四站、共用天线」）；装饰性 SVG 全部
  `aria-hidden="true"`。
- 「含义 / 影响」「落点 / 说明」「关键行」都是可见文字，不靠颜色单独承载语义；C1–C4 同时有编号与文字。
- 关系图用 `aria-hidden="true"` 的条形 + 可见文字注记；读屏只读「两端之差才是动态范围」等说明。
- 中文叶子最小 12px；正文行高 ≥ 1.5；对比度按 S9 token（axe 0 违规，见 §8.3）。
- 页面无输入、无按钮、无焦点陷阱；双链仪、读数、卡片都只做语义分组。

---

## 6. 响应式与实测

### 6.1 断点

| 断点 | 页头 | 读数 | 01 指标 | 02 概念 | 03 选购 | 04 页尾 |
| --- | --- | --- | --- | --- | --- | --- |
| ≥ 1025 | 左文 + 380px 双链仪 | 4 格 | 四列行卡，图跨后两列 | 2×2 | 2×2 | 3 格 |
| 721–1024 | 纵排，双链仪 ≤ 460px | 4 格 | 编号/名 + 两格上下叠 | 2×2 | 2×2 | 3 格（≤ 900 单列） |
| 641–720 | 纵排 | 2×2 | 单列，图整宽 | 1 列 | 1 列 | 单列 |
| ≤ 640 | 纵排；面板头纵排 | 2×2 | 单列 | 1 列 | 1 列 | 单列 |
| ≤ 480 | 标题 24px；双链仪天线转横排 | 2×2 | 单列；关系图两端上下排 | 1 列 | 1 列 | 单列 |
| 手机预览 360 / 390 / 480 | `#board[data-view='mobile']` 规则按容器重排 | 2×2 | 1 列 | 1 列 | 1 列 | 1 列 |

### 6.2 实测

| 视口 | 页面板 | 页头 | 读数 | 01 指标 | 02 概念 | 03 选购 | 04 页尾 | 横向溢出 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1440 | **1,114 × 4,872** | 312 | 88 | 788 | 438 | 423 | 308 | **0** |
| 1200 | **874 × 5,273** | 354 | 105 | 851 | 481 | 486 | 327 | **0** |
| 1024 | **698 × 6,413** | 533 | 105 | 1,399 | 501 | 486 | 345 | **0** |
| 900 | **586 × 6,970** | 553 | 105 | 1,443 | 545 | 559 | 627 | **0** |
| 720 | **642 × 7,558** | 533 | 174 | 1,456 | 773 | 723 | 627 | **0** |
| 640 | **562 × 7,908** | 553 | 174 | 1,521 | 817 | 764 | 647 | **0** |
| 480 | **430 × 8,974** | 598 | 192 | 1,690 | 881 | 867 | 684 | **0** |
| 390 | **340 × 10,322** | 706 | 209 | 1,794 | 1,004 | 999 | 773 | **0** |
| 360 | **310 × 11,114** | 757 | 209 | 1,832 | 1,024 | 1,073 | 773 | **0** |
| 手机预览 390 | **342 × 9,751** | — | — | — | — | — | — | **0** |
| 手机预览 360 | **312 × 10,270** | — | — | — | — | — | — | **0** |
| 手机预览 480 | **432 × 8,776** | — | — | — | — | — | — | **0** |

> 1024 的跳高来自页头纵排与 01 指标改双列（含义 / 影响上下叠）；720 再跳到单列。
> 390 / 360 的正文段约 5.5k，主要是六张指标行卡与两张关系图；这是「每项指标一张卡」的必然代价，见 §9。

---

## 7. 与旧页面的差异

| 维度 | 旧页 | 新页 |
| --- | --- | --- |
| 第一屏 | 标题 + 副标题 + 表格第一行 | 页头 + **双链仪 5 + 4 站** + 4 项读数 + 三步读法 |
| 结构 | 三张同构文本卡（接收指标 / 核心概念 / 选购要点） | **01 指标 → 02 概念 → 03 选购 → 04 页尾** |
| 编号 | 三块都写「01」 | 01 / 02 / 03 / 04 与正文顺序一致 |
| 指标 | 一张 6 行三列表，长句挤在单元格 | **6 张指标行卡**；动态范围与 IP3 各配一张关系图 |
| 概念 | 两列定义列表，没有链路位置 | **4 张落点卡**：术语 / 说明 / RX·TX 站名 / 关键行 |
| 选购 | 4 条无序列表 | **4 张决策卡**：短名 / 关键行 / chips / 原句 |
| 页尾 | 自测 + 相关主题，与正文视觉等权 | 位置与行为不变，收进「04 页尾」并补「溯源未挂载」 |
| 手机 | 表格 `min-w-[640px]` 块内横滚 | 单列卡片；双链仪按容器缩放，**无横向滚动** |
| 视觉 | 通用知识页表格与定义列表 | 收发链路语言：RX / TX 站名、本振、镜像、驻波检测；全部带「示意」口径 |
| 能力 | 30 段原文 | **一条不多**：无输入 / 筛选 / 排序 / 详情 / 收藏 / 导出 / 计算 / 存储 |
| 边界 | core 另再导出 NOISE_CONCEPTS / NOISE_BASICS | 仍不渲染；页头指向 `/receiver` `/amplifier` `/sdr` `/gear` |

**不变**：页面标题、副标题、30 段原文、译文、页尾自测 3 题与相关 4 条、签名 `Read`、
不写 URL / 不读存档 / 不发请求、产品页与两套皮肤都不动。

---

## 8. 数据契约与落板

### 8.1 数据契约

| 契约项 | 内容 | 来源 / 判定 | 状态 |
| --- | --- | --- | --- |
| 页面元数据 | 路径 `/transceiver` / 标题 收发信机 / 副标题 / 图标 `radio` / 签名 `read` | `registry.rs` · `shell.json` · `knowledge.json` · `interaction.rs` | 已登记 |
| 接收指标 | 6 行 × 3 字段逐字 | `ham_web_core::receiver::RECEIVER_METRICS` | 静态数据 |
| 核心概念 | 4 条 × 2 字段逐字 | `ham_web_core::transceiver::TRANSCEIVER_CONCEPTS` | 静态数据 |
| 选购要点 | 4 条逐字 | `ham_web_core::transceiver::BUYING_TIPS` | 静态数据 |
| 区块标题 | 接收机关键指标 / 核心概念 / 选购要点；表头 指标 / 含义 / 影响 | `data/i18n/{zh,en,es}/knowledge.json` · `common.*` | 界面词典 |
| 页面头计数 | 6 项 · 4 个 · 4 条 · 30 段 | 设计板派生（集合长度 / 字段数） | 派生 |
| 双链示意 | RX 5 站 + TX 4 站 + 共用天线 | 按 4 条概念原文画链路位置；站名是设计标注 | 示意样本 |
| C1–C4 落点 | 混频 → 中频 · 混频前 · 发射末级 · 天线口 | 呈现派生 · 不新增器件与架构 | 呈现派生 |
| 动态范围图 | 下端 噪底 / MDS；上端 1dB 压缩点 / 三阶截点 | 原文摘词；不标数值与测试条件 | 示意样本 |
| IP3 斜率图 | 输入 +1 dB · 三阶产物 +3 dB（1 : 3） | 原文摘词；不标数值与测试条件 | 示意样本 |
| 页尾自测 | `/transceiver → 设备`，A 类题库 3 题 | `topic_quiz::TOPIC_TOPS` + `TopicQuiz` | 本地题库 · 可空 |
| 相关主题 | 4 条：接收机指标 / 功率放大器 / SDR / 设备评测与选购 | `core::related::RELATED` | 静态数据 |
| 站内搜索 | 8 条：4 条概念 + 4 条要点 | `core::search::pairs / tips` | 外壳能力 |
| 多语言 | 30 段：`transceiver.json` 12 键 + `receiver.json` 18 键 | `data/knowledge-i18n/{en,es}` | 译文层 |
| 空态策略 | 常量恒非空（`receiver_data_populated` / `transceiver_data_populated`）；题库无候选时自测整块不出现 | `crates/core` 常量 + 单测 | 必须保持 |
| 写入边界 | 不写 URL / 不落盘 / 不发请求 | 页面只读 | 只读 |
| 未渲染常量 | `NOISE_CONCEPTS`（6）· `NOISE_BASICS`（7）· `RECEIVER_TIPS`（4） | 属 `/noise` 与 `/receiver`；本板不引入 | 边界 |

> 30 段 = 6 × 3 + 4 × 2 + 4；30 个唯一字符串。双链仪、C1–C4 落点、两张关系图、决策短名与关键行都是版式层，
> 不改写任何原文。页尾自测 / 相关主题由路由外壳追加，不属于本页数据契约；区块标题的英文小标
> （RX SPECS / CONCEPTS / BUYING）是设计标注，不是产品译文。

### 8.2 落板文件

| 文件 | 改动 |
| --- | --- |
| `docs/design/modern/s9/src/pages/pg_transceiver.js` | 7 行路由骨架板 → 页面级板（数据、字形、双链仪、读数、6 张行卡、2 张关系图、4 张概念卡、4 张决策卡、页尾、元面板） |
| `docs/design/modern/s9/style/page-specific.css` | 新增 `.s9-trx-*` 段（tone、页头、双链仪、读数、指标行、关系图、概念卡、决策卡、页尾、响应式、手机预览） |
| `docs/design/modern/s9/src/core.js` | 新增 `ROUTE_DATA_OVERRIDES['/transceiver']`（`OVR-/transceiver`） |
| `docs/design/modern/s9/src/constants.js` | `PROMOTED_PAGE_BOARDS` 加 `pg_transceiver`；`PG_SIG_OVERRIDES` 加 `'/transceiver': 'read'`；更新页面级 / 骨架计数注释 |
| `docs/design/modern/s9-console-page-coverage.md` | §6 的 `/transceiver` 行改为页面级（签名 `read`、`OVR-/transceiver`）；同步总计数 186 / 0 |
| `docs/README.md` / `docs/README.en.md` | 设计文档索引加本方案；同步 186 页面级 + 0 骨架的摘要计数 |
| `docs/design/modern/s9-transceiver-page-redesign.md` | 本文 |

产品代码 `crates/app/src/pages/transceiver.rs`、`crates/app/src/components/common/*`、`style/`、`kit_modern/` 均**未改**。

### 8.3 验收

| 项 | 结果 |
| --- | --- |
| 语法 | `node --check src/pages/pg_transceiver.js` / `src/core.js` / `src/constants.js` 通过 |
| 板注册 | `S9.pages.length = 198`；页面级 **186**、骨架 **0**；`pg_transceiver` 板号 **124 / 198**；`level = 'page'`、`sig = 'read'` |
| 精确落板 | `/transceiver` → `pg_transceiver`，板头无「· 骨架」；`routeBoard('/transceiver')` 命中 |
| 原文 | 30 / 30 段在 `#board` 文本中逐字命中；30 个唯一字符串；0 缺失 |
| 契约 | `routeDataContract('/transceiver','equipment')` 返回 `OVR-/transceiver` 的 6 项 / 4 条 / 4 条 / 页尾登记 |
| 控制台 | HTTP（repo root 静态服务）下 **0 error / 0 pageerror / 0 404** |
| axe | 暗色 1440、`#board` 范围、WCAG 2.1 AA：**0 违规**；2 类 incomplete（`aria-valid-attr-value` 1 节点、`color-contrast` 14 节点）；亮色 1 + 6 节点 |
| 横向溢出 | 1440 / 1200 / 1024 / 900 / 720 / 640 / 480 / 390 / 360 与 360 / 390 / 480 手机预览均 **0** |
| 中文叶子 | **0 个 < 12px**（页内全部中文叶子；英文微标签不在此列） |
| 产品页 | 未改；像素风与现代风的实际页面均未受影响 |

> 验证环境：`python3 -m http.server` 指向仓库根（`/docs/design/modern/s9-console-design.html`），
> 避免 `file://` 下字体与样式被 CORS 拦截；axe 只扫 `#board`，不把设计板外壳的浮层算进页面。

---

## 9. 已知取舍与不做

1. **正文变长**：桌面 2,427px、移动端 5,555px，比旧页正文段的 1,234 / 1,548px 长。这是把 6 行表拆成
   6 张行卡 + 2 张关系图、把 4 条概念与 4 条要点各做成卡片的代价；换来的是「每项指标有判断依据、每个概念有落点」。
   桌面正文段仍与旧页整页（2,428px）几乎等高，第一屏信息密度没有下降。
2. **双链仪不是电路图**：站名、链位与 C1–C4 标记只表达概念落在哪一段，不表示真实器件、阻抗、增益分配或切换逻辑；
   它不能替代原理图或整机手册。
3. **两张关系图不是读数**：动态范围图不标 dB 值、量程或测试带宽；IP3 图不标 dBm、测试音功率或 IP3 数值。
   它们只复述原句里的「两端」与「1 dB : 3 dB」。
4. **短名与关键行是摘词**：`用途 / 指标 / 扩展 / 预算`、`本地 VHF/UHF · 远距离 DX HF` 等都不是 core 字段；
   如果 core 改写原句，摘词需要重新判断。
5. **页尾仍是外壳**：自测 3 题与相关 4 条不属于本页数据契约；题库为空时自测块不出现，本页不做空态插画或补数。
6. **不做交互**：没有指标详情、机型对比、筛选、搜索、收藏、复制、分享、导出或第二题库；
   页尾自测与相关主题仍是外壳行为。
7. **不接电台**：不读功率、驻波、频率或音频，不连 CAT / SDR / 仪器；本页没有任何实时读数。
8. **不改产品页**：本方案只落设计板；产品如何按 token 重写、像素风是否同步，由后续产品决策。

---

## 10. 后续

- 若产品决定落地：按 `s9-console-kit-mapping.md` 把 `F.panel` / `F.tag` / `F.table` 映射到
  `crate::ui` 与现代风 / 像素风组件；双链仪需要产品侧的 SVG 资产与 alt 文案，两张关系图需要可见的
  「示意图，非读数」标注。
- 若 core 新增接收指标或概念：同步 `RECEIVER_METRICS` / `TRANSCEIVER_CONCEPTS` / `BUYING_TIPS`、
  `related`、`topic_quiz` 与本文的计数 / 链位口径。
- 若 `/receiver` 的噪声链扩展：保持边界，不在 `/transceiver` 复制噪声表或读数；本页只保留 SCOPE 指针。

---

<a id="landing"></a>

## 11. 产品落地记录（2026-12-28）

现代风 `/transceiver` 已按本方案落成 S9「收发双链台」（DUAL-CHAIN RIG）：页头（眉标 / 30px 标题 + 等宽后缀 + 4 组派生计数 `6 项接收指标 · 4 个核心概念 · 4 条选购要点 · 30 段文字` / 副标题 / 导语 / 三档读法索引 / 范围说明 + 380px 双链仪）→ 4 项读数 → 01 接收指标（6 张行卡 + 动态范围 / IP3 两张关系图）→ 02 概念落点（C1–C4 落点卡）→ 03 选购（4 张决策卡）。像素风保留旧版「接收机关键指标表 + 核心概念 + 选购要点」（`pixel.rs`）。维度与设计板一致：无搜索 / 筛选 / 排序 / 收藏 / 已读 / 详情 / 复制 / 导出 / 计算 / 存储 / 请求；页内没有按钮；页尾「自测 3 题」与「相关主题 4 条」仍由路由外壳追加、不画进页面；设计板专用的状态与空态 / 版式状态 / 数据契约 / 改版对照 / 族级参考面板、页头签名徽标与 04 页尾板注不进页面。

- **文件与划分**：`crates/app/src/pages/transceiver.rs` 拆为文件夹模块 `crates/app/src/pages/transceiver/`：`mod.rs` 按皮肤派发（`set_title("shell.transceivers")`；两套皮肤都渲染 core 中文原文，`data::use_knowledge_i18n()` 在派发前挂一次）；`pixel.rs`（`PixelTransceiverPage`，旧版 `KnowledgePage` + 三列表格 + 概念网格 + 要点清单不变）。现代风拆为 `crates/app/src/pages/transceiver/modern/` 的 16 个文件（13 个视图组件 + `mod.rs` / `labels.rs` / `tests.rs`）：`page.rs`（`ModernTransceiverPage`：页头、读数与 01 同步挂载；02 / 03 各包 `Deferred`，占位 25rem / 23.5rem）、`head.rs`（`ModernInstrumentHead` + 导语 + `ModernReadPath::Steps` 三步 + 范围说明）、`rig.rs` / `rig_node.rs` / `glyph.rs`（380px 双链仪：接收 5 站 + 发射 4 站 + 共用天线，站形符号 24×20）、`readouts.rs`（`ModernReadoutBand` `Inline` + 色序 蓝 / 行动橙 / 绿 / 紫）、`spec_panel.rs` / `metric_row.rs` / `figure.rs`（01 接收指标 + `range` / `slope` 两张关系图）、`concept_panel.rs` / `concept_card.rs`（02 概念落点）、`buy_panel.rs` / `buy_card.rs`（03 选购）、`labels.rs`（core 元数据 → 词条键映射与派生文案）。
- **组件 / 工具复用**：`ModernInstrumentHead`（`InstrumentCounts::Groups` 4 组）、`ModernReadPath`（`Steps`）、`ModernReadoutBand`（`Inline` + `tones`）、`ModernPanel`（`H2` + `title_id` / `aria_labelledby` / `id`，三块面板走 `flush` 版式、正文内距由页面给出）、`Deferred`、`TextValue`、`i18n::{t, tf, tp}`、`data::kt_tracked`、`util::set_title`、`kit::is_modern_at_mount()`。未新增页面级通用组件。
- **数据口径与 core 派生**（`crates/core/src/transceiver.rs`，均有单测）：`RECEIVER_METRICS`（6 条 × 3 字段）、`TRANSCEIVER_CONCEPTS`（4 条 × 2 字段）与 `BUYING_TIPS`（4 条）仍是唯一事实（30 段原文不变）；新增 `TRX_METRIC_META`（编号 / 英文微标 / 关系图键）、`TRX_CONCEPT_META`（编号 C1–C4 / 英文微标 / 色相 / 链路 RX·TX / 落点 / 关键行）、`TRX_TIP_META`（编号 / 色相 / 短名 / 关键行 / 摘词数组）、`TRX_RX_NODES`（解调 / 中频 / 混频 / 镜像 / 前端）、`TRX_TX_NODES`（话筒 / 驱动 / 功放 / 保护）与 `transceiver_segment_count`（6 × 3 + 4 × 2 + 4 = 30）。单测覆盖：元数据长度与编号 / 英文微标 / 图键顺序、30 段互不相同、双链仪站点 key 唯一且概念标记与链路一致、摘词非空且互不重复、段数 30。
- **i18n**：新增 70 条三语 `knowledge.trx-*` 词条（`i18n-pack` 重跑，zh / en / es 各 10,153 条；运行时语言包 en / es 各 10,153 条），复用既有词条（`shell.transceivers`、`knowledge.receiver-specs-superheterodyne-architecture`、`knowledge.meaning`、`common.impact`、`common.uses`、`knowledge.metrics`、`log.antenna`、`knowledge.fl-chain-feedline`、`knowledge.dcm-chain-rx`、`knowledge.dcm-chain-tx`、`knowledge.mdt-role-input`、`diy.band-vhf-uhf`、`knowledge.nvis-trade-far`、`home.prop-power`、`knowledge.wspr-segment-count`、`knowledge.bn-readout-segments`、`exam.formula-item-count`、`knowledge.anz-scope-label`、`knowledge.pol-readpath-label`、`knowledge.fl-readpath-aria`、`knowledge.fl-readout-aria`）。6 项指标名称 / 含义 / 影响、4 条概念与 4 条要点仍走 `kt_tracked`（`data/knowledge-i18n/{en,es}/{transceiver,receiver}.json` 30 段键不变）；`trx-count-*` / `trx-spec-meta` / `trx-spec-intro` / `trx-concepts-meta` / `trx-concepts-intro` / `trx-buy-intro` 在 en / es 配了 `one` / `other` 复数变体。
- **样式与共享规则**：新增 `crates/app/style/modern/kit/102-transceiver.css`（56 个 `md-trx-*` 类 + 共用 `md-trx-title-en`，共登记 57 个），在 `kit.css` 注册；`09-page-head.css` 19 + 1 + 2 处、`12-instrument.css` 6 处名单加入 `.md-trx-page` / `.md-trx-title-en` / `.md-trx-count`；同步 `docs/ui/modern-classes.md`（6,400 → 6,457 个类，268 → 269 组）。断点归一化为 `(width >= 1024px)` / `(width < 1024px)` / `(width < 720px)` / `(width < 640px)` / `(width < 480px)`；标题沿用共享仪器页 30 / 26 / 24px（设计板 30 / 24 / 20px）。色相只走 token（`--trx-tone` 染线 / 图形、`--trx-ink` 染文字，文字取 `-ink` 档）；圆角走 `--md-r-*`；符号按 24:20 的 `viewBox` 比例锁盒（站宽 20 / 天线宽 22，`height: auto`）。
- **设计期说明清理**（按[逐页清单](s9-product-copy-cleanup.md)）：删除页头 `STATIC · 编译期` / `SIG · READ` / `NO INPUT · 只读` 签名徽标；01–03 面板的来源 / 派生 / 逐字照录脚注与「原文照录」meta 尾巴；设计板专用面板（状态与空态 / 版式状态 / 数据契约 / 改版对照 / 族级参考）与 04 页尾板注；双链仪注里的「站名是设计标注」改写为「只画链路位置…」；导语与范围说明改为读者向「只做整机速查…」；面板 meta 只留可读计数（`6 项 · 含义 / 影响`、`4 个 · RX C1–C2 / TX C3–C4`、`4 条`）；保留读图提示（双链仪只画链路位置、不标频率 / 增益 / 功率；两张关系图只画关系、不标数值与测试条件）。
- **产品映射与取舍**：
  - **页头**：`ModernInstrumentHead` 承载眉标 / 30px 标题 / 等宽后缀 `TRANSCEIVER`（11px） / 4 组派生计数 `6 项接收指标 · 4 个核心概念 · 4 条选购要点 · 30 段文字`（设计板写 `30 段原文`，按既有「段文字」先例） / 副标题；导语、三步读法索引（`01 读指标 → 02 认链路 → 03 按用途选`，蓝 / 行动橙 / 绿，设计板 A / B / C 改用共享 `ModernReadPath` 的编号）与范围说明放 `children` 的 `.md-trx-head-main`；右栏 380px 为双链仪 + 读图注（`<1024` 落到读法与范围说明之后铺满整宽，栏距 24px / `<720` 14px）。
  - **双链仪**：`role="group"` + 三语 `aria-label`（站数由 `TRX_RX_NODES` / `TRX_TX_NODES` 长度派生）；站点 `data-kind` / `data-concept` / `data-dashed`，镜像站虚线；C1–C4 角标 `aria-hidden` 外探 3px（与设计板一致）；链名复用 `knowledge.dcm-chain-rx`（收端）/ `knowledge.dcm-chain-tx`（发端），避免与既有「接收」「发射」中文释义重复；符号按 `viewBox` 比例锁盒（设计板 20×16 / 22×18 微调为 20×16.7 / 22×18.3）。
  - **4 项读数**：`ModernReadoutBand` 的 `Inline` 版式，`tones` 指定 `蓝 → 行动橙 → 绿 → 紫`；量词并进标签词条（`项接收指标` / `个核心概念` / `条选购要点` / 复用 `bn-readout-segments` 的 `段文字`）；`<1024` 2 × 2、`<480` 8px 内距与 22px 数字。
  - **01 接收指标**：`TRX_METRIC_META` 的 `en` 固定英文微标（8.5px，不翻译）；含义 / 影响标签复用 `knowledge.meaning` / `common.impact`；`range` / `slope` 两张关系图纯 CSS 绘制（`aria-hidden` 图形 + 可见文字注记），`<480` 动态范围两端上下排、横条铺满，斜率条按 `repeat(3, minmax(0, 1fr))` 首行 1 格 / 第二行 3 格。
  - **02 / 03**：概念卡与决策卡按 `TRANSCEIVER_CONCEPTS` / `BUYING_TIPS` 源顺序排列；落点 / 关键行 / 短名 / 摘词通过 `labels.rs` 映射表到三语词条（`every_core_label_is_registered` 逐条核对，未知值有兜底）；`发射功率` 摘词复用 `home.prop-power`（英文侧取 `Power`，同卡片整句已写明 transmit power）。
  - **面板正文内距**（2026-12-29 统一）：三块面板都用 `ModernPanel` 默认正文内距（四向 14px 一致，不写 `flush`），说明 / 指标列表 / 概念卡 / 决策卡只留上间距 12px，不再自带左右与底部内距；e2e 版式用例三语 × 13 档断言三块 `.md-panel-body` 内距 14px 与内块 padding 0。
  - **占位实测**（2026-12-29 面板改默认正文内距后复测）：`Deferred` 占位 24.5rem（392px）/ 23rem（368px），低于三语 × 13 档实测下限（02 概念落点最低 400.4px · zh 1440，en / es 461.0px；03 选购最低 373.3px · zh 1440，en 413.3 / es 433.9px）；记录见 [performance.md](../../engineering/performance.md) §2；`transceiver_modern.spec.ts` 用 `MutationObserver` 守卫首帧挂页头 / 读数 / 01 与 02–03 分批挂载。
  - **设计板未改**：设计板 `pg_transceiver` 与 `.s9-trx-*` 已与产品一致（无 SVG 重绘或 CSS 尺寸变更），本轮不改 `docs/design/modern/s9/`，也不重生成 press 快照；双链仪符号按固定比例小图口径在两侧各自锁盒。
  - **页尾边界**：`/transceiver` 在 `topic_quiz::TOPIC_TOPS`（`设备`）与 `core::related::RELATED` 有登记，路由外壳照常追加自测 3 题与相关主题 4 条；页面在 03 选购之后自然结束。无页面级循环动画。
  - **验证结果（2026-12-28）**：见 §11.1。

### 11.1 落地验证（2026-12-28）

- **静态守卫**：`cargo fmt --all --check` 零差异；`cargo make check-ui`（现代风圆角只走 `--md-r-*`、反向类名索引）；`cargo make check-structure`（6,457 个 `md-*` 类与索引一致、102 个 kit 分片与 `@import` 一一对应、断点白名单、文档内链通过）；`cargo make i18n-pack`（en / es 各 10,153 条）；`cargo make i18n-check`（三语各 10,153 条、覆盖率 100%、中文释义唯一、无死条目、无多计数文案）；`cargo make e2e-check`（505 条 journey 唯一命中）。
- **clippy 与单测**：`cargo clippy -p ham-web-core -- -D warnings` 零告警；`cargo test -p ham-web-core --lib transceiver::` 5/5；`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings` 零告警；`cargo test -p ham-web-app transceiver` 6/6。
- **行为验证（开发服 3000）**：把 `data/knowledge-i18n/{en,es}/*.json` 合并进 `target/dev-dist/data/knowledge-i18n/{en,es}.json` 后，`E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/transceiver_modern.spec.ts --workers=1` **13/13**（结构 / 符号与关系图几何 / 原地切换语言 / Deferred 分批挂载与占位 / 三语 × 13 档版式 / 5 组 axe 0 违规 / 像素风旧版冒烟）；首轮 10 通过、3 条版式用例红于 C 角标外探 3px（设计板有意的外探，修规格的裁切容差后通过）；`table_names.spec.ts -g "/transceiver"`（像素风宽表）1/1。
- **终检与体积**：`cargo make ci` 通过（check 全绿 + release 前端构建 + `size-check` 68 项均在预算内）。实测：主包 wasm raw 13,702,848 → **13,731,592 B（+28,744 B）**、br 3,408,845 → **3,414,243 B（+5,398 B ≈ +5.3 KiB）**；样式表 raw 2,033,161 → **2,050,382 B（+17,221 B）**、br 165,482 → **166,474 B（+992 B ≈ +1.0 KiB）**；JS 胶水 br 16,810 → **16,826 B（+16 B）**；`sw.js` br 5,323 → **5,314 B（−9 B）**；`decode-worker.js` br **2,896 B** 不变。预算上限保持 wasm 3,430,000 B（余 15,757 B ≈ 0.46%）与样式表 167,000 B（余 526 B ≈ 0.31%），`perf-budget.json` 基线与 [performance.md](../../engineering/performance.md) §5.1 / §5.2 已同步。
- **编写期发现并修复**：
  - 首轮 e2e 版式用例把双链仪 C 角标刻意 `right: -3px` 的外探记成裁切 → 规格按「节点 / 双链仪轨道允许 ≤3px 有意溢出」处理（不改样式，保持设计板一致）。

### 11.2 终检实测（2026-12-28）

- `cargo make ci` 全绿：check（fmt / clippy / 全量单测 / i18n / check-ui / check-structure / e2e-check / press-check / data-sync 等）+ release 前端构建（postbuild 生成 knowledge-i18n 5,585 条、sw.js 148 项预缓存）+ `size-check` 68 项资源均在预算内。
- 终检产物：主包 wasm raw **13,731,592 B** / br **3,414,243 B**（预算 3,430,000 B，余 15,757 B ≈ 0.46%）；
  样式表 raw **2,050,382 B** / br **166,474 B**（预算 167,000 B，余 526 B ≈ 0.31%）；
  JS 胶水 br **16,826 B**；`sw.js` br **5,314 B**；`decode-worker.js` br **2,896 B** 不变；单个解码 Worker wasm 仍低于 64 KiB 上限。
- `perf-budget.json` 基线与 [performance.md](../../engineering/performance.md) §5.1 / §5.2 已同步到终检产物；设计板与 press 快照未改。

---

<a id="review"></a>

## 12. 落地自查与取舍（2026-12-28）

> 对象：本次 `/transceiver` 现代风落地变更（`crates/app/src/pages/transceiver/`、`102-transceiver.css`、`crates/core/src/transceiver.rs`、三语词条、e2e 与文档）。按 `s9-product-copy-cleanup.md` §5 自查清单与 `docs/ui/modern.md` 逐项过一遍。

| 项 | 取舍 / 结论 | 依据 |
| --- | --- | --- |
| 页头计数 | 写作 `6 项接收指标 · 4 个核心概念 · 4 条选购要点 · 30 段文字`（设计板 `30 段原文`），复用既有计数词条 `wspr-segment-count` | `s9-product-copy-cleanup.md` §2 同类先例 |
| 页头徽标 | `STATIC · 编译期` / `SIG · READ` / `NO INPUT · 只读` 整块不进产品 | 同上 §5 第 3 条 |
| 导语与范围说明 | 导语改写为「只做整机速查…」并把计数放进占位符（由源表长度派生）；`SCOPE` 段保留并指向 `/receiver`、`/amplifier`、`/sdr`、`/gear` | 保留范围说明 |
| 面板 meta | 留 `6 项 · 含义 / 影响`、`4 个 · RX C1–C2 / TX C3–C4`、`4 条`；去掉「原文照录」 | 同上 §5 第 5 条 |
| 双链仪注 | 去掉「站名是设计标注」，改成读者语言「只画链路位置：不标频率、增益与功率；C1–C4 对应下方四条概念。」 | 读图提示保留、设计措辞删除 |
| 读数带量词与标签 | 复用 `ModernReadoutBand` 的 `Inline`，标签把量词并进文案（`项接收指标` / `个核心概念` / `条选购要点` / `段文字`），与 `/power-supply` 同口径；页面规则把读数格收紧成设计板的上下排、圆角 8px（`--md-r-ctl`）与数字 / 标签字号 | `docs/ui/modern.md` `.md-pws-*` 先例 · 设计板 `.s9-trx-readout` |
| 面板标题章节号 | 三块面板 `ModernPanel` 用 `H2`，标题自带 `01 / 02 / 03`；`.md-trx-page` 写入 `interaction.css` 的 `read` 章节编号排除名单，e2e 断言三块标题 `::before` 为 `none` | `docs/ui/modern.md` `.md-ai-*` / `.md-ath-*` 同规则 |
| 双链仪链名 | 复用 `dcm-chain-rx`（收端）/ `dcm-chain-tx`（发端），不新增与既有「接收」「发射」重复的中文释义 | `i18n-check` 中文释义唯一 |
| 符号锁盒 | 24×20 的站形符号按 `viewBox` 比例锁盒（站 20px / 天线 22px 宽，`height: auto`），不铺满拉伸 | `docs/ui/modern.md` §3 固定比例小图规则 |
| 关系图 | 纯 CSS 条形 / 端帽，`aria-hidden` 图形 + 可见文字注记；`<480` 两端上下排、横条铺满；斜率条按 3 列网格 1 格 : 3 格 | 方案 §4.3 / §5.2 |
| C 角标外探 | 与设计板一致保留 `right: -3px` 外探；e2e 对节点 / 轨道允许 ≤3px 有意溢出 | 设计板 `.s9-trx-node b` |
| 标题与断点 | 标题沿用共享仪器页 30 / 26 / 24px（设计板 30 / 24 / 20）；`<1024` 页头纵排且右栏铺满整宽（设计板 ≤1024 同样纵排）；读数带 `<1024` 2 × 2 | 共享仪器页 / 读数带规则 |
| 面板正文内距 | 三块面板都用 `ModernPanel` 默认正文内距（四向 14px 一致，不写 `flush`）；页面内部只留上间距 12px（2026-12-29 统一） | `docs/ui/modern.md` §4.3 仪器面板的边距（14px 规则） |
| 跨页通用组件 | 未新增页面级组件（复用 `ModernInstrumentHead` / `ModernReadPath` / `ModernReadoutBand` / `ModernPanel` / `Deferred`） | `AGENTS.md` 复用优先 |
| 页尾与存储 | 无存储 / URL / 请求；页尾自测与相关主题由外壳追加 | 方案 §9 |

### 12.1 已知差异（相对设计板）

- 设计板页头签名徽标、04 页尾、状态 / 版式 / 契约 / 改版 / 族级面板是设计期说明，按清理口径不进产品。
- 产品标题 30 / 26 / 24px、设计板 30 / 24 / 20px；产品读数带 `<1024` 折 2 × 2（与共享 `Inline` 规则一致），设计板 `≤720` 才 2 × 2。
- 产品读数格把量词并进标签（`6 项接收指标` / `4 个核心概念` / `4 条选购要点` / `30 段文字`），设计板是「数字 + 量词」分列 + 标签 `接收指标` / `核心概念` 等；第 4 格标签复用 `bn-readout-segments`（`段文字`）。
- 产品读法索引写 `01 / 02 / 03`（共享 `ModernReadPath`），设计板写 `A / B / C`。
- 双链仪链名产品用 `收端 / 发端`（复用 `dcm-chain-rx` / `dcm-chain-tx`），设计板写 `接收 / 发射`；`RIG` 头右计数与语义名由 core 站点长度派生。
- 双链仪符号产品按 `viewBox` 24:20 锁盒（站 20×16.7、天线 22×18.3），设计板写死 20×16 / 22×18；C 角标外探在窄屏由 `.md-trx-rig` 的 `overflow: hidden` 裁掉 1–2px，视觉不变。
- 摘词 `发射功率` 复用 `home.prop-power`，英文 / 西语显示 `Power` / `Potencia`（同卡片整句写明 transmit power / potencia de emisión）。
- 英文微标（`SENSITIVITY` 等）与面板标题后缀（`/ RX SPECS` 等）保持设计板英文大写；面板标题正文与导语、说明、口径走三语词条。

---

<a id="refactory-review"></a>

## 13. 产品审核与修复跟踪（2026-12-28）

> 对象：相对 HEAD 的 `/transceiver` 现代风落地变更。对照设计板 `pg_transceiver` + `.s9-trx-*` 源码、[modern.md](../../ui/modern.md) §5.3 与 [s9-product-copy-cleanup.md](s9-product-copy-cleanup.md) 逐项核对 1:1 结构 / 数据 / 设计期文案清理 / 复用 / 无障碍 / 性能与门禁。

- [x] **TRX-R1 · P3** e2e 首轮版式用例把双链仪 C 角标的设计性外探 3px 记成裁切（3 条版式用例红）。→ 规格对 `.md-trx-node` / `.md-trx-rig-lane` / `.md-trx-rig-nodes` 允许 ≤3px 有意溢出，其余节点严格 ≤1px；样式不改，三语 × 13 档通过。

### 复审（2026-12-29）

> 同一批未提交变更的独立复审：对照设计板 `pg_transceiver` + `.s9-trx-*` 源码、`docs/ui/modern.md` §5.3 与 `s9-product-copy-cleanup.md`，并在开发服 3000 实测（1440 / 1024 / <1024、三语、深浅色、axe）与复跑相关门禁。初判「暂不建议提交，需修 P1 / P2」，下列各项已全部修复并复验。

- [x] **TRX-R2 · P1｜未登记偏离原型** `read` 签名 CSS 计数器给三块 `H2` 面板标题再叠 `01 / 02 / 03`（≥1024px 视觉渲染为 `01 01 接收指标 / RX SPECS`、`02 02 …`、`03 03 …`，三语皆受影响；`toHaveText` / `textContent` / 可访问名均不含 `::before`，原 e2e 未捕获）。→ `crates/app/style/modern/interaction.css` 两处 `:is(...)` 排除名单加入 `.md-trx-page`；`docs/ui/modern.md` `.md-trx-*` 行补「`read` 签名不计章节号（面板标题自带 01–03，`.md-trx-page` 写入 `interaction.css` 的排除名单）」。
- [x] **TRX-R3 · P2｜测试** e2e 缺 `::before` 自动编号守卫（兄弟 spec 均有）。→ `e2e/tests/transceiver_modern.spec.ts` 版式循环对三块 `.md-panel-head-title` 的 `getComputedStyle(el, "::before").content` 断言 `["none", "none", "none"]`；已做变异验证（未修 CSS 时 1440px 档变红，修后转绿）。
- [x] **TRX-R4 · P3｜逻辑** `TrxFigure` 对非 `range` 的 `kind` 一律画成 `slope` 图。→ 改为 `match kind`（`range` / `slope` / 未知键返回空视图），避免未来图键变化时静默画错图。
- [x] **TRX-R5 · P3｜规范（三语）** en / es `knowledge.trx-intro` 的占位符落在括号首位（`chains (4: …)` / `(4)`）可读性差。→ 改写为 `the {} key concepts (…)` / `the {} buying points` 与 `los conceptos clave … ({} en total: …)` / `los consejos de compra ({} en total)`，保留 6 / 4 / 4 三个占位符顺序且不触发「一句话多个可数名词」检查；已重跑 `i18n-pack` 并核对三语。
- [x] **TRX-R6 · P3｜未登记偏离原型** ① C3 角标描边用 `--md-accent`（设计板 `--accent-ink`）；② 读数带沿用共享 `Inline` 的数字 / 标签同行与 10px 圆角（设计板分列、8px）。→ ① `102-transceiver.css` 的 `[data-concept='C3']` 改为 `--trx-tone: var(--md-accent-ink)`；② 页面规则把读数格改为上下排、圆角 `--md-r-ctl`（8px），§12 表登记为共享 Inline 收紧到设计板。
- [x] **TRX-R7 · P3｜规范（文档）** 设计文档与 `performance.md` 写现代风 17 个文件（14 个视图组件），实际 16 个文件（13 个视图组件 + `mod.rs` / `labels.rs` / `tests.rs`）。→ 两处计数已更正。
- [x] **复审验证（2026-12-29）**：`cargo fmt --all --check`；`cargo make check-ui`、`check-structure`、`i18n-pack`、`i18n-check`、`e2e-check`；`cargo clippy -p ham-web-core -- -D warnings` 与 `cargo test -p ham-web-core transceiver::` 5/5；`cargo clippy -p ham-web-app --target wasm32-unknown-unknown -- -D warnings` 与 `cargo test -p ham-web-app transceiver` 6/6；开发服 3000：`E2E_BASE_URL=http://127.0.0.1:3000 npx playwright test tests/transceiver_modern.spec.ts --workers=1` 13/13、`table_names.spec.ts -g "/transceiver"` 1/1。未重跑 `cargo make ci`（release 构建 / `size-check` 交收口）。
