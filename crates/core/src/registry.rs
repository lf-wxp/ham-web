//! 能力注册表：全站页面 / 工具与导航分组的**唯一事实来源**。
//!
//! 新增页面的流程收敛为两步：
//! 1. 在 [`MODULES`] 追加一条（路径、标题、图标、分组、是否依赖后端）；
//! 2. 在 `crates/app/src/app/main_content.rs` 加一行 `<Route>` —— Leptos 的
//!    `<Route view=…>` 需要具体组件类型，无法由数据驱动，这一步无法省略。
//!
//! 其余全部由本表派生：顶部导航三个菜单（`crates/app/src/components/navigation/`）、
//! `sitemap.xml`（`ham-web-tools postbuild`）、以及后续的 `/developers` 接口清单。
//! 一致性由 `crates/app/src/registry_check.rs` 的测试把守：注册表路径 ↔ 导航 ↔
//! 实际 `<Route>` 三者集合必须完全相同，漏注册或写错路由会直接让 CI 失败。
//!
//! [`MODULES`] 的条目由原导航与工具清单一次性迁移而来（`path` / `title` / `icon`
//! 逐字复制），此后由本文件手工维护，不再在别处保留第二份清单。

/// 模块归属的一级模块。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ModuleKind {
  /// 考试中心（练习、模拟考、错题…）。
  Exam,
  /// 知识库专题页。
  Knowledge,
  /// 工具与实时数据页。
  Tool,
}

/// 一级菜单名：考试中心（三个下拉之一）。
///
/// 它不再是任何模块的 `group`（条目都挂在下面的子分组上），只作为菜单标题与图标的 key；
/// `kind_of` 仍把它归为 [`ModuleKind::Exam`]，保持拆分前的契约。
pub const GROUP_EXAM: &str = "考试中心";
/// 子分组：练题（练习 / 分类浏览 / 闪卡 / 听题 / 每日挑战）。
pub const GROUP_EXAM_PRACTICE: &str = "练题";
/// 子分组：模拟考。
pub const GROUP_EXAM_MOCK: &str = "模拟考";
/// 子分组：复习。
pub const GROUP_EXAM_REVIEW: &str = "复习";
/// 子分组：学习数据。
pub const GROUP_EXAM_DATA: &str = "学习数据";
/// 子分组：闯关。
pub const GROUP_EXAM_RPG: &str = "闯关";

/// 考试中心的子分组（按菜单展示顺序）。
pub const EXAM_GROUPS: &[&str] = &[
  GROUP_EXAM_PRACTICE,
  GROUP_EXAM_MOCK,
  GROUP_EXAM_REVIEW,
  GROUP_EXAM_DATA,
  GROUP_EXAM_RPG,
];
/// 分组：备考速查（知识库的第一组，不属于考试中心的 `EXAM_GROUPS`）。
pub const GROUP_REFERENCE: &str = "备考速查";
/// 分组：模式 · 数字。
pub const GROUP_MODES: &str = "模式 · 数字";
/// 分组：传播 · 频段。
pub const GROUP_PROPAGATION: &str = "传播 · 频段";
/// 分组：天线系统（含馈线、巴伦与架设）。
pub const GROUP_ANTENNAS: &str = "天线系统";
/// 分组：设备 · 测量。
pub const GROUP_EQUIPMENT: &str = "设备 · 测量";
/// 分组：通联 · 活动。
pub const GROUP_OPERATING: &str = "通联 · 活动";
/// 分组：进阶 · 关于。
pub const GROUP_ADVANCED: &str = "进阶 · 关于";
/// 分组：工具 · 计算 · 解码。
pub const GROUP_TOOL_CALC: &str = "计算 · 解码";
/// 分组：工具 · 日志 · 竞赛。
pub const GROUP_TOOL_LOG: &str = "日志 · 竞赛";
/// 分组：工具 · 实时数据。
pub const GROUP_TOOL_LIVE: &str = "实时数据";
/// 分组：工具 · 地图 · 卫星。
pub const GROUP_TOOL_MAP: &str = "地图 · 卫星";
/// 分组：工具 · 训练 · 辅助。
pub const GROUP_TOOL_TRAIN: &str = "训练 · 辅助";

/// 知识库分组（按导航展示顺序）。
pub const KNOWLEDGE_GROUPS: &[&str] = &[
  GROUP_REFERENCE,
  GROUP_MODES,
  GROUP_PROPAGATION,
  GROUP_ANTENNAS,
  GROUP_EQUIPMENT,
  GROUP_OPERATING,
  GROUP_ADVANCED,
];

/// 工具分组（按导航展示顺序）。
pub const TOOL_GROUPS: &[&str] = &[
  GROUP_TOOL_CALC,
  GROUP_TOOL_LOG,
  GROUP_TOOL_LIVE,
  GROUP_TOOL_MAP,
  GROUP_TOOL_TRAIN,
];

/// 一级模块下的子分组（按导航展示顺序）：[`kind_of`] 的反向。
///
/// 手机菜单的三大段、桌面的三个下拉都读它，不各自再存一份分组清单。
#[must_use]
pub const fn groups_of(kind: ModuleKind) -> &'static [&'static str] {
  match kind {
    ModuleKind::Exam => EXAM_GROUPS,
    ModuleKind::Knowledge => KNOWLEDGE_GROUPS,
    ModuleKind::Tool => TOOL_GROUPS,
  }
}

/// 按分组判断所属一级模块。
#[must_use]
pub fn kind_of(group: &str) -> ModuleKind {
  if group == GROUP_EXAM || EXAM_GROUPS.contains(&group) {
    ModuleKind::Exam
  } else if TOOL_GROUPS.contains(&group) {
    ModuleKind::Tool
  } else {
    ModuleKind::Knowledge
  }
}

/// 分组在菜单里的标题图标（Lucide 名称，映射到 `crates/app/src/icons`）。
#[must_use]
pub fn group_icon(group: &str) -> &'static str {
  match group {
    GROUP_EXAM => "timer",
    GROUP_EXAM_PRACTICE => "play",
    GROUP_EXAM_MOCK => "timer",
    GROUP_EXAM_REVIEW => "refresh-cw",
    GROUP_EXAM_DATA => "trending-up",
    GROUP_EXAM_RPG => "waypoints",
    GROUP_REFERENCE => "book-marked",
    GROUP_MODES => "binary",
    GROUP_PROPAGATION => "ionosphere",
    GROUP_ANTENNAS => "antenna",
    GROUP_EQUIPMENT => "gauge",
    GROUP_OPERATING => "messages-square",
    GROUP_ADVANCED => "landmark",
    GROUP_TOOL_CALC => "calculator",
    GROUP_TOOL_LOG => "logbook",
    GROUP_TOOL_LIVE => "activity",
    GROUP_TOOL_MAP => "map",
    GROUP_TOOL_TRAIN => "headphones",
    _ => "circle",
  }
}

/// 一个页面 / 工具。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Module {
  /// 路由路径（不含查询串），与 `main_content.rs` 的 `<Route>` 一一对应。
  pub path: &'static str,
  /// 导航链接；`None` 时即 `path`。
  ///
  /// 目前所有条目都是 `None`（「只练多选」这类入口已改由页面内状态 + 查询串处理），
  /// 字段保留为「导航必须指向带默认查询串的入口」时的通道；
  /// `crates/app/src/registry_check.rs` 的 `nav_hrefs_stay_on_their_route` 会保证
  /// 链接永远落在自己的路由上。
  pub href: Option<&'static str>,
  /// 页面标题（中文原文，同时是 i18n key，与页面里的 `set_title` 保持一致）。
  pub title: &'static str,
  /// 图标 key（Lucide 名称）。
  pub icon: &'static str,
  /// 所属导航分组；`None` 表示不在导航菜单中（仅通过站内链接进入）。
  pub group: Option<&'static str>,
  /// 是否依赖后端 `/api/*`：纯静态托管时该页会降级为「数据暂不可用」。
  pub backend: bool,
}

impl Module {
  /// 导航链接（无覆盖时等于 `path`）。
  #[must_use]
  pub fn nav_href(&self) -> &'static str {
    self.href.unwrap_or(self.path)
  }

  /// 所属一级模块；不在导航中返回 `None`。
  #[must_use]
  pub fn kind(&self) -> Option<ModuleKind> {
    self.group.map(kind_of)
  }

  /// 是否出现在顶部导航菜单。
  #[must_use]
  pub fn in_nav(&self) -> bool {
    self.group.is_some()
  }
}

/// 全部页面 / 工具（含不在导航菜单中的页面）。
pub const MODULES: &[Module] = &[
  Module {
    path: "/map",
    href: None,
    title: "通联路线",
    icon: "waypoints",
    group: Some(GROUP_EXAM_RPG),
    backend: false,
  },
  // 抗干扰只能带着 `?stage=` / `?mode=revenge` 进入（由路线与图鉴发起），不进导航与 sitemap。
  Module {
    path: "/battle",
    href: None,
    title: "抗干扰",
    icon: "shield-alert",
    group: None,
    backend: false,
  },
  Module {
    path: "/bestiary",
    href: None,
    title: "干扰图鉴",
    icon: "siren",
    group: Some(GROUP_EXAM_RPG),
    backend: false,
  },
  Module {
    path: "/practice",
    href: None,
    title: "练习",
    icon: "morse-key",
    group: Some(GROUP_EXAM_PRACTICE),
    backend: false,
  },
  Module {
    path: "/exam",
    href: None,
    title: "模拟考试",
    icon: "timer",
    group: Some(GROUP_EXAM_MOCK),
    backend: false,
  },
  Module {
    path: "/daily-challenge",
    href: None,
    title: "每日挑战",
    icon: "flame",
    group: Some(GROUP_EXAM_PRACTICE),
    backend: false,
  },
  Module {
    path: "/browse",
    href: None,
    title: "分类浏览",
    icon: "layout-grid",
    group: Some(GROUP_EXAM_PRACTICE),
    backend: false,
  },
  Module {
    path: "/flashcards",
    href: None,
    title: "闪卡刷题",
    icon: "zap",
    group: Some(GROUP_EXAM_PRACTICE),
    backend: false,
  },
  Module {
    path: "/listen",
    href: None,
    title: "听题模式",
    icon: "headphones",
    group: Some(GROUP_EXAM_PRACTICE),
    backend: false,
  },
  Module {
    path: "/cards",
    href: None,
    title: "知识卡片",
    icon: "credit-card",
    group: Some(GROUP_EXAM_REVIEW),
    backend: false,
  },
  Module {
    path: "/mistakes",
    href: None,
    title: "错题集",
    icon: "list-x",
    group: Some(GROUP_EXAM_REVIEW),
    backend: false,
  },
  Module {
    path: "/mistake-topics",
    href: None,
    title: "易错知识点",
    icon: "bookmark",
    group: Some(GROUP_EXAM_REVIEW),
    backend: false,
  },
  Module {
    path: "/bookmarks",
    href: None,
    title: "收藏集",
    icon: "bookmark",
    group: Some(GROUP_EXAM_REVIEW),
    backend: false,
  },
  Module {
    path: "/weekly",
    href: None,
    title: "学习周报",
    icon: "logbook",
    group: Some(GROUP_EXAM_DATA),
    backend: false,
  },
  Module {
    path: "/progress",
    href: None,
    title: "学习进度",
    icon: "trending-up",
    group: Some(GROUP_EXAM_DATA),
    backend: false,
  },
  Module {
    path: "/study-calendar",
    href: None,
    title: "备考日历",
    icon: "timer",
    group: Some(GROUP_EXAM_DATA),
    backend: false,
  },
  Module {
    path: "/exam-schedule",
    href: None,
    title: "考试日程",
    icon: "calendar",
    group: Some(GROUP_EXAM_DATA),
    backend: false,
  },
  Module {
    path: "/exam-review",
    href: None,
    title: "考后复盘",
    icon: "clipboard-list",
    group: Some(GROUP_EXAM_MOCK),
    backend: false,
  },
  Module {
    path: "/reference",
    href: None,
    title: "考试速查",
    icon: "book-marked",
    group: Some(GROUP_REFERENCE),
    backend: false,
  },
  Module {
    path: "/cheat-sheet",
    href: None,
    title: "考点速查手册",
    icon: "book-open",
    group: Some(GROUP_REFERENCE),
    backend: false,
  },
  Module {
    path: "/confusables",
    href: None,
    title: "易混淆辨析",
    icon: "scale",
    group: Some(GROUP_REFERENCE),
    backend: false,
  },
  Module {
    path: "/formulas",
    href: None,
    title: "公式速查",
    icon: "calculator",
    group: Some(GROUP_REFERENCE),
    backend: false,
  },
  Module {
    path: "/prefixes",
    href: None,
    title: "呼号前缀",
    icon: "globe",
    group: Some(GROUP_REFERENCE),
    backend: false,
  },
  Module {
    path: "/glossary",
    href: None,
    title: "术语表",
    icon: "book-open",
    group: Some(GROUP_REFERENCE),
    backend: false,
  },
  Module {
    path: "/q-code",
    href: None,
    title: "简语",
    icon: "messages-square",
    group: Some(GROUP_REFERENCE),
    backend: false,
  },
  Module {
    path: "/phonetic",
    href: None,
    title: "字母解释法",
    icon: "mic",
    group: Some(GROUP_REFERENCE),
    backend: false,
  },
  Module {
    path: "/rst",
    href: None,
    title: "RST 信号报告",
    icon: "signal",
    group: Some(GROUP_REFERENCE),
    backend: false,
  },
  Module {
    path: "/morse",
    href: None,
    title: "莫尔斯电码",
    icon: "morse-key",
    group: Some(GROUP_REFERENCE),
    backend: false,
  },
  Module {
    path: "/cw-operating",
    href: None,
    title: "CW 操作（等幅波）",
    icon: "radio",
    group: Some(GROUP_REFERENCE),
    backend: false,
  },
  Module {
    path: "/exam-comparison",
    href: None,
    title: "多国题库对照",
    icon: "globe",
    group: Some(GROUP_REFERENCE),
    backend: false,
  },
  Module {
    path: "/license-classes",
    href: None,
    title: "操作证权限",
    icon: "badge-check",
    group: Some(GROUP_REFERENCE),
    backend: false,
  },
  Module {
    path: "/analog-modes",
    href: None,
    title: "模拟模式",
    icon: "audio-lines",
    group: Some(GROUP_MODES),
    backend: false,
  },
  Module {
    path: "/atv",
    href: None,
    title: "业余电视",
    icon: "tv",
    group: Some(GROUP_MODES),
    backend: false,
  },
  Module {
    path: "/modern-digital-modes",
    href: None,
    title: "现代数字模式",
    icon: "binary",
    group: Some(GROUP_MODES),
    backend: false,
  },
  Module {
    path: "/modes",
    href: None,
    title: "数字模式",
    icon: "binary",
    group: Some(GROUP_MODES),
    backend: false,
  },
  Module {
    path: "/modulation",
    href: None,
    title: "调制理论",
    icon: "waves",
    group: Some(GROUP_MODES),
    backend: false,
  },
  Module {
    path: "/digital-comms",
    href: None,
    title: "数字通信原理",
    icon: "binary",
    group: Some(GROUP_MODES),
    backend: false,
  },
  Module {
    path: "/lora",
    href: None,
    title: "LoRa / Meshtastic / AREDN",
    icon: "network",
    group: Some(GROUP_MODES),
    backend: false,
  },
  Module {
    path: "/radiogram",
    href: None,
    title: "NTS Radiogram / ICS-213",
    icon: "file-text",
    group: Some(GROUP_OPERATING),
    backend: false,
  },
  Module {
    path: "/dsp",
    href: None,
    title: "数字信号处理基础",
    icon: "activity",
    group: Some(GROUP_MODES),
    backend: false,
  },
  Module {
    path: "/dv-network",
    href: None,
    title: "数字语音组网",
    icon: "network",
    group: Some(GROUP_MODES),
    backend: false,
  },
  Module {
    path: "/kiss-tnc",
    href: None,
    title: "KISS TNC",
    icon: "cpu",
    group: Some(GROUP_TOOL_CALC),
    backend: false,
  },
  Module {
    path: "/vna-reader",
    href: None,
    title: "VNA 读数",
    icon: "waterfall",
    group: Some(GROUP_TOOL_CALC),
    backend: false,
  },
  Module {
    path: "/navtex-decode",
    href: None,
    title: "NAVTEX 解码器",
    icon: "file-text",
    group: Some(GROUP_TOOL_CALC),
    backend: false,
  },
  Module {
    path: "/lrpt-decode",
    href: None,
    title: "LRPT 解码器",
    icon: "satellite",
    group: Some(GROUP_TOOL_CALC),
    backend: false,
  },
  Module {
    path: "/dominoex-decode",
    href: None,
    title: "DominoEX 解码器",
    icon: "audio-lines",
    group: Some(GROUP_TOOL_CALC),
    backend: false,
  },
  Module {
    path: "/mfsk-decode",
    href: None,
    title: "MFSK 解码器",
    icon: "audio-lines",
    group: Some(GROUP_TOOL_CALC),
    backend: false,
  },
  Module {
    path: "/thor-decode",
    href: None,
    title: "THOR 解码器",
    icon: "audio-lines",
    group: Some(GROUP_TOOL_CALC),
    backend: false,
  },
  Module {
    path: "/olivia-decode",
    href: None,
    title: "Olivia 解码器",
    icon: "audio-lines",
    group: Some(GROUP_TOOL_CALC),
    backend: false,
  },
  Module {
    path: "/rtty-decode",
    href: None,
    title: "RTTY 解码器",
    icon: "binary",
    group: Some(GROUP_TOOL_CALC),
    backend: false,
  },
  Module {
    path: "/hell-decode",
    href: None,
    title: "Feld Hell 解码器",
    icon: "activity",
    group: Some(GROUP_TOOL_CALC),
    backend: false,
  },
  Module {
    path: "/wefax-decode",
    href: None,
    title: "WEFAX 解码器",
    icon: "camera",
    group: Some(GROUP_TOOL_CALC),
    backend: false,
  },
  Module {
    path: "/ft8-decode",
    href: None,
    title: "FT8 / FT4 解码器",
    icon: "binary",
    group: Some(GROUP_TOOL_CALC),
    backend: false,
  },
  Module {
    path: "/rtty",
    href: None,
    title: "RTTY 无线电传 / PSK31",
    icon: "binary",
    group: Some(GROUP_MODES),
    backend: false,
  },
  Module {
    path: "/ft8",
    href: None,
    title: "FT8 / FT4（数字模式）",
    icon: "binary",
    group: Some(GROUP_MODES),
    backend: false,
  },
  Module {
    path: "/sdr",
    href: None,
    title: "SDR 软件定义无线电",
    icon: "waterfall",
    group: Some(GROUP_MODES),
    backend: false,
  },
  Module {
    path: "/gnuradio",
    href: None,
    title: "GNU Radio",
    icon: "workflow",
    group: Some(GROUP_MODES),
    backend: false,
  },
  Module {
    path: "/aprs",
    href: None,
    title: "APRS 自动位置报告",
    icon: "map",
    group: Some(GROUP_MODES),
    backend: false,
  },
  Module {
    path: "/frequencies",
    href: None,
    title: "常用频率",
    icon: "radio",
    group: Some(GROUP_PROPAGATION),
    backend: false,
  },
  Module {
    path: "/coordination",
    href: None,
    title: "频率协调",
    icon: "scale",
    group: Some(GROUP_PROPAGATION),
    backend: false,
  },
  Module {
    path: "/zone-map",
    href: None,
    title: "CQ / ITU 分区地图",
    icon: "globe",
    group: Some(GROUP_PROPAGATION),
    backend: false,
  },
  Module {
    path: "/propagation",
    href: None,
    title: "传播与电离层",
    icon: "ionosphere",
    group: Some(GROUP_PROPAGATION),
    backend: false,
  },
  Module {
    path: "/beacons",
    href: None,
    title: "国际信标网络",
    icon: "radio-tower",
    group: Some(GROUP_PROPAGATION),
    backend: false,
  },
  Module {
    path: "/special-prop",
    href: None,
    title: "特殊传播",
    icon: "sparkles",
    group: Some(GROUP_PROPAGATION),
    backend: false,
  },
  Module {
    path: "/meteor-scatter",
    href: None,
    title: "流星散射",
    icon: "ionosphere",
    group: Some(GROUP_PROPAGATION),
    backend: false,
  },
  Module {
    path: "/aurora",
    href: None,
    title: "极光通信",
    icon: "sparkles",
    group: Some(GROUP_PROPAGATION),
    backend: false,
  },
  Module {
    path: "/eme",
    href: None,
    title: "EME 月面反射（地月地）",
    icon: "moon",
    group: Some(GROUP_PROPAGATION),
    backend: false,
  },
  Module {
    path: "/muf",
    href: None,
    title: "传播预测",
    icon: "ionosphere",
    group: Some(GROUP_PROPAGATION),
    backend: true,
  },
  Module {
    path: "/wspr",
    href: None,
    title: "WSPR 弱信号传播",
    icon: "signal",
    group: Some(GROUP_PROPAGATION),
    backend: false,
  },
  Module {
    path: "/sstv",
    href: None,
    title: "SSTV 慢扫描电视",
    icon: "camera",
    group: Some(GROUP_MODES),
    backend: false,
  },
  Module {
    path: "/weather-sat",
    href: None,
    title: "气象卫星接收",
    icon: "satellite",
    group: Some(GROUP_MODES),
    backend: false,
  },
  Module {
    path: "/packet",
    href: None,
    title: "Packet 分组无线电",
    icon: "network",
    group: Some(GROUP_MODES),
    backend: false,
  },
  Module {
    path: "/antennas",
    href: None,
    title: "天线型式",
    icon: "antenna",
    group: Some(GROUP_ANTENNAS),
    backend: false,
  },
  Module {
    path: "/antenna-array",
    href: None,
    title: "天线阵列 / 相控阵",
    icon: "antenna",
    group: Some(GROUP_ANTENNAS),
    backend: false,
  },
  Module {
    path: "/polarization",
    href: None,
    title: "天线极化",
    icon: "arrow-up-down",
    group: Some(GROUP_ANTENNAS),
    backend: false,
  },
  Module {
    path: "/feedline",
    href: None,
    title: "天线匹配与馈线",
    icon: "plug-zap",
    group: Some(GROUP_ANTENNAS),
    backend: false,
  },
  Module {
    path: "/connectors",
    href: None,
    title: "线材与连接器",
    icon: "plug-zap",
    group: Some(GROUP_EQUIPMENT),
    backend: false,
  },
  Module {
    path: "/balun",
    href: None,
    title: "巴伦与不平衡变压器",
    icon: "plug-zap",
    group: Some(GROUP_ANTENNAS),
    backend: false,
  },
  Module {
    path: "/antenna-diy",
    href: None,
    title: "天线 DIY",
    icon: "wrench",
    group: Some(GROUP_ANTENNAS),
    backend: false,
  },
  Module {
    path: "/practical-antennas",
    href: None,
    title: "实用天线专题",
    icon: "antenna",
    group: Some(GROUP_ANTENNAS),
    backend: false,
  },
  Module {
    path: "/antenna-topics",
    href: None,
    title: "天线补充专题",
    icon: "antenna",
    group: Some(GROUP_ANTENNAS),
    backend: false,
  },
  Module {
    path: "/antenna-installation",
    href: None,
    title: "天线架设",
    icon: "radio-tower",
    group: Some(GROUP_ANTENNAS),
    backend: false,
  },
  Module {
    path: "/antenna-farm",
    href: None,
    title: "天线农场",
    icon: "radio-tower",
    group: Some(GROUP_ANTENNAS),
    backend: false,
  },
  Module {
    path: "/antenna-tuning",
    href: None,
    title: "天线调试",
    icon: "wrench",
    group: Some(GROUP_ANTENNAS),
    backend: false,
  },
  Module {
    path: "/antenna-analyzer",
    href: None,
    title: "天线分析仪",
    icon: "gauge",
    group: Some(GROUP_EQUIPMENT),
    backend: false,
  },
  Module {
    path: "/vna",
    href: None,
    title: "VNA 矢量网络分析仪",
    icon: "waterfall",
    group: Some(GROUP_EQUIPMENT),
    backend: false,
  },
  Module {
    path: "/antenna-theory",
    href: None,
    title: "天线理论",
    icon: "book-marked",
    group: Some(GROUP_ANTENNAS),
    backend: false,
  },
  Module {
    path: "/antenna-modeling",
    href: None,
    title: "天线建模",
    icon: "box",
    group: Some(GROUP_ANTENNAS),
    backend: false,
  },
  Module {
    path: "/nvis",
    href: None,
    title: "NVIS 近垂直入射天波",
    icon: "ionosphere",
    group: Some(GROUP_ANTENNAS),
    backend: false,
  },
  Module {
    path: "/electronics",
    href: None,
    title: "电子电路基础",
    icon: "cpu",
    group: Some(GROUP_EQUIPMENT),
    backend: false,
  },
  Module {
    path: "/filters",
    href: None,
    title: "滤波器与双工器",
    icon: "filter",
    group: Some(GROUP_EQUIPMENT),
    backend: false,
  },
  Module {
    path: "/measurement-lab",
    href: None,
    title: "测量实验室",
    icon: "activity",
    group: Some(GROUP_EQUIPMENT),
    backend: false,
  },
  Module {
    path: "/meters",
    href: None,
    title: "测量仪表",
    icon: "gauge",
    group: Some(GROUP_EQUIPMENT),
    backend: false,
  },
  Module {
    path: "/power",
    href: None,
    title: "电源与电池",
    icon: "battery-charging",
    group: Some(GROUP_EQUIPMENT),
    backend: false,
  },
  Module {
    path: "/power-supply",
    href: None,
    title: "电源供应",
    icon: "zap",
    group: Some(GROUP_EQUIPMENT),
    backend: false,
  },
  Module {
    path: "/transceiver",
    href: None,
    title: "收发信机",
    icon: "radio",
    group: Some(GROUP_EQUIPMENT),
    backend: false,
  },
  Module {
    path: "/receiver",
    href: None,
    title: "接收机指标",
    icon: "gauge",
    group: Some(GROUP_EQUIPMENT),
    backend: false,
  },
  Module {
    path: "/rig-reviews",
    href: None,
    title: "设备评测文章",
    icon: "radio",
    group: Some(GROUP_EQUIPMENT),
    backend: false,
  },
  Module {
    path: "/gear",
    href: None,
    title: "设备评测与选购",
    icon: "box",
    group: Some(GROUP_EQUIPMENT),
    backend: false,
  },
  Module {
    path: "/amplifier",
    href: None,
    title: "功率放大器",
    icon: "flame",
    group: Some(GROUP_EQUIPMENT),
    backend: false,
  },
  Module {
    path: "/bands",
    href: None,
    title: "波段表",
    icon: "trending-up",
    group: Some(GROUP_PROPAGATION),
    backend: false,
  },
  Module {
    path: "/bandplan",
    href: None,
    title: "波段规划",
    icon: "sliders-horizontal",
    group: Some(GROUP_PROPAGATION),
    backend: false,
  },
  Module {
    path: "/microwave",
    href: None,
    title: "微波通信",
    icon: "antenna",
    group: Some(GROUP_EQUIPMENT),
    backend: false,
  },
  Module {
    path: "/mobile",
    href: None,
    title: "车载 / 移动电台",
    icon: "radio",
    group: Some(GROUP_EQUIPMENT),
    backend: false,
  },
  Module {
    path: "/operating",
    href: None,
    title: "通联实务",
    icon: "messages-square",
    group: Some(GROUP_OPERATING),
    backend: false,
  },
  Module {
    path: "/sat-operation",
    href: None,
    title: "卫星通联操作",
    icon: "satellite",
    group: Some(GROUP_OPERATING),
    backend: false,
  },
  Module {
    path: "/china-ham",
    href: None,
    title: "国内业余卫星与 409 MHz 对讲机",
    icon: "satellite",
    group: Some(GROUP_OPERATING),
    backend: false,
  },
  Module {
    path: "/contest",
    href: None,
    title: "通联竞赛",
    icon: "trophy",
    group: Some(GROUP_OPERATING),
    backend: false,
  },
  Module {
    path: "/cabrillo",
    href: None,
    title: "竞赛日志 Cabrillo",
    icon: "logbook",
    group: Some(GROUP_OPERATING),
    backend: false,
  },
  Module {
    path: "/awards",
    href: None,
    title: "DX 奖状",
    icon: "award",
    group: Some(GROUP_OPERATING),
    backend: false,
  },
  Module {
    path: "/iota",
    href: None,
    title: "IOTA 海岛通联（空中岛屿）",
    icon: "anchor",
    group: Some(GROUP_OPERATING),
    backend: false,
  },
  Module {
    path: "/dx",
    href: None,
    title: "DX 远距离通信技巧",
    icon: "globe",
    group: Some(GROUP_OPERATING),
    backend: false,
  },
  Module {
    path: "/dxpedition",
    href: None,
    title: "DX 远征",
    icon: "plane",
    group: Some(GROUP_OPERATING),
    backend: false,
  },
  Module {
    path: "/most-wanted",
    href: None,
    title: "DXCC 世纪俱乐部",
    icon: "star",
    group: Some(GROUP_OPERATING),
    backend: true,
  },
  Module {
    path: "/qrp",
    href: None,
    title: "QRP 低功率",
    icon: "battery-low",
    group: Some(GROUP_OPERATING),
    backend: false,
  },
  Module {
    path: "/eqsl",
    href: None,
    title: "电子 QSL",
    icon: "qsl-card",
    group: Some(GROUP_OPERATING),
    backend: false,
  },
  Module {
    path: "/qsl-card",
    href: None,
    // 与 `/qsl-designer`（「QSL 卡片设计」）区分：这里是知识速查，那边是设计器，搜索里不能出现两个同名结果。
    title: "QSL 卡片设计速查",
    icon: "qsl-card",
    group: Some(GROUP_OPERATING),
    backend: false,
  },
  Module {
    path: "/ardf",
    href: None,
    title: "无线电测向",
    icon: "compass",
    group: Some(GROUP_OPERATING),
    backend: false,
  },
  Module {
    path: "/emcomm",
    href: None,
    title: "应急通信",
    icon: "siren",
    group: Some(GROUP_OPERATING),
    backend: false,
  },
  Module {
    path: "/winlink",
    href: None,
    title: "Winlink 无线邮件",
    icon: "mail",
    group: Some(GROUP_OPERATING),
    backend: false,
  },
  Module {
    path: "/events",
    href: None,
    title: "活动日历",
    icon: "calendar",
    group: Some(GROUP_OPERATING),
    backend: false,
  },
  Module {
    path: "/portable",
    href: None,
    title: "SOTA 山顶 / POTA 公园",
    icon: "mountain",
    group: Some(GROUP_OPERATING),
    backend: true,
  },
  Module {
    path: "/grid",
    href: None,
    title: "网格定位",
    icon: "map",
    group: Some(GROUP_OPERATING),
    backend: false,
  },
  Module {
    path: "/callsign",
    href: None,
    // 页面已从「查询一个呼号」扩成呼号知识总页（结构、类别、分区、斜杠后缀 + 查询），
    // 标题跟着改，否则导航里会低估这一页。
    title: "呼号知识",
    icon: "badge-check",
    group: Some(GROUP_OPERATING),
    backend: true,
  },
  Module {
    path: "/repeater",
    href: None,
    title: "中继台与网关",
    icon: "radio-tower",
    group: Some(GROUP_OPERATING),
    backend: true,
  },
  Module {
    path: "/repeater-build",
    href: None,
    title: "中继台建设",
    icon: "building-2",
    group: Some(GROUP_OPERATING),
    backend: false,
  },
  Module {
    path: "/logging-software",
    href: None,
    title: "日志与竞赛软件",
    icon: "logbook",
    group: Some(GROUP_OPERATING),
    backend: false,
  },
  Module {
    path: "/organizations",
    href: None,
    title: "国际组织与分区",
    icon: "landmark",
    group: Some(GROUP_ADVANCED),
    backend: false,
  },
  Module {
    path: "/safety",
    href: None,
    title: "射频安全",
    icon: "shield-alert",
    group: Some(GROUP_ADVANCED),
    backend: false,
  },
  Module {
    path: "/grounding",
    href: None,
    title: "接地与防雷",
    icon: "zap",
    group: Some(GROUP_ADVANCED),
    backend: false,
  },
  Module {
    path: "/rfi",
    href: None,
    title: "射频干扰排查",
    icon: "shield-x",
    group: Some(GROUP_ADVANCED),
    backend: false,
  },
  Module {
    path: "/noise",
    href: None,
    title: "接收环境与噪声",
    icon: "waves",
    group: Some(GROUP_ADVANCED),
    backend: false,
  },
  Module {
    path: "/beginner",
    href: None,
    title: "新手入门",
    icon: "graduation-cap",
    group: Some(GROUP_ADVANCED),
    backend: false,
  },
  Module {
    path: "/learning-path",
    href: None,
    title: "学习路径",
    icon: "waypoints",
    group: Some(GROUP_ADVANCED),
    backend: false,
  },
  Module {
    path: "/learning-resources",
    href: None,
    title: "学习资源",
    icon: "graduation-cap",
    group: Some(GROUP_ADVANCED),
    backend: false,
  },
  Module {
    path: "/swl",
    href: None,
    title: "SWL 短波监听",
    icon: "headphones",
    group: Some(GROUP_ADVANCED),
    backend: false,
  },
  Module {
    path: "/license.html",
    href: None,
    title: "许可与对应源码",
    icon: "file-text",
    group: None,
    backend: false,
  },
  Module {
    path: "/license",
    href: None,
    title: "执照申办",
    icon: "badge-check",
    group: Some(GROUP_ADVANCED),
    backend: false,
  },
  Module {
    path: "/spectrum-admin",
    href: None,
    title: "频谱管理",
    icon: "waterfall",
    group: Some(GROUP_ADVANCED),
    backend: false,
  },
  Module {
    path: "/radio-law",
    href: None,
    title: "法规原文库",
    icon: "landmark",
    group: Some(GROUP_REFERENCE),
    backend: false,
  },
  Module {
    path: "/regulations",
    href: None,
    title: "法规与管理",
    icon: "scale",
    group: Some(GROUP_ADVANCED),
    backend: false,
  },
  Module {
    path: "/history",
    href: None,
    title: "业余无线电历史",
    icon: "history",
    group: Some(GROUP_ADVANCED),
    backend: false,
  },
  Module {
    path: "/remote",
    href: None,
    title: "远程电台",
    icon: "globe",
    group: Some(GROUP_ADVANCED),
    backend: false,
  },
  Module {
    path: "/open-source",
    href: None,
    title: "开源项目与 DIY",
    icon: "wrench",
    group: Some(GROUP_ADVANCED),
    backend: false,
  },
  Module {
    path: "/community",
    href: None,
    title: "火腿社区",
    icon: "messages-square",
    group: Some(GROUP_ADVANCED),
    backend: false,
  },
  Module {
    path: "/diy-projects",
    href: None,
    title: "DIY 实战项目",
    icon: "wrench",
    group: Some(GROUP_ADVANCED),
    backend: false,
  },
  Module {
    path: "/developers",
    href: None,
    title: "开放 API",
    icon: "network",
    group: Some(GROUP_ADVANCED),
    // 文档页本身是纯静态，不依赖后端；接口在无后端时不可用，页面已说明。
    backend: false,
  },
  Module {
    path: "/ui-spec",
    href: None,
    title: "UI 设计规范",
    icon: "layout-grid",
    group: Some(GROUP_ADVANCED),
    backend: false,
  },
  Module {
    path: "/tools",
    href: None,
    title: "小工具",
    icon: "calculator",
    group: Some(GROUP_TOOL_CALC),
    backend: false,
  },
  Module {
    path: "/nec",
    href: None,
    title: "天线矩量法求解",
    icon: "cpu",
    group: Some(GROUP_TOOL_CALC),
    backend: false,
  },
  Module {
    path: "/waveform-lab",
    href: None,
    title: "波形实验室",
    icon: "activity",
    group: Some(GROUP_TOOL_CALC),
    backend: false,
  },
  Module {
    path: "/smith",
    href: None,
    title: "史密斯圆图与匹配",
    icon: "orbit",
    group: Some(GROUP_TOOL_CALC),
    backend: false,
  },
  Module {
    path: "/compliance",
    href: None,
    title: "频率功率合规",
    icon: "scale",
    group: Some(GROUP_TOOL_CALC),
    backend: false,
  },
  Module {
    path: "/apt-decoder",
    href: None,
    title: "APT 云图解码",
    icon: "satellite",
    group: Some(GROUP_TOOL_CALC),
    backend: false,
  },
  Module {
    path: "/sstv-decode",
    href: None,
    title: "SSTV 解码器",
    icon: "camera",
    group: Some(GROUP_TOOL_CALC),
    backend: false,
  },
  Module {
    path: "/wspr-decode",
    href: None,
    title: "WSPR 解码器",
    icon: "signal",
    group: Some(GROUP_TOOL_CALC),
    backend: false,
  },
  // 听辨向导排在解码器前：先判断「这是什么」，再决定用哪个解码器。
  Module {
    path: "/signal-id",
    href: None,
    title: "信号听辨",
    icon: "headphones",
    group: Some(GROUP_TOOL_CALC),
    backend: false,
  },
  Module {
    path: "/sdr-waterfall",
    href: None,
    title: "SDR 瀑布图",
    icon: "waterfall",
    group: Some(GROUP_TOOL_CALC),
    backend: false,
  },
  Module {
    path: "/psk-decode",
    href: None,
    title: "PSK31 解码",
    icon: "audio-lines",
    group: Some(GROUP_TOOL_CALC),
    backend: false,
  },
  Module {
    path: "/photo-processor",
    href: None,
    title: "照片处理",
    icon: "camera",
    group: Some(GROUP_TOOL_TRAIN),
    backend: false,
  },
  Module {
    path: "/log",
    href: None,
    title: "通联日志",
    icon: "logbook",
    group: Some(GROUP_TOOL_LOG),
    backend: true,
  },
  Module {
    path: "/qsl-labels",
    href: None,
    title: "QSL 标签打印",
    icon: "qsl-card",
    group: Some(GROUP_TOOL_LOG),
    backend: false,
  },
  Module {
    path: "/qsl-designer",
    href: None,
    title: "QSL 卡片设计",
    icon: "qsl-card",
    group: Some(GROUP_TOOL_LOG),
    backend: false,
  },
  Module {
    path: "/contest-log",
    href: None,
    title: "竞赛录入",
    icon: "logbook",
    group: Some(GROUP_TOOL_LOG),
    backend: false,
  },
  Module {
    path: "/contest-calendar",
    href: None,
    title: "竞赛日历",
    icon: "calendar",
    group: Some(GROUP_TOOL_LOG),
    backend: false,
  },
  Module {
    path: "/stats",
    href: None,
    title: "通联统计",
    icon: "trending-up",
    group: Some(GROUP_TOOL_LOG),
    backend: false,
  },
  Module {
    path: "/dashboard",
    href: None,
    title: "实时仪表盘",
    icon: "gauge",
    group: Some(GROUP_TOOL_LIVE),
    backend: true,
  },
  Module {
    path: "/dx-spots",
    href: None,
    title: "DX 实时热点",
    icon: "signal",
    group: Some(GROUP_TOOL_LIVE),
    backend: true,
  },
  Module {
    path: "/psk-reporter",
    href: None,
    title: "PSK Reporter",
    icon: "radio",
    group: Some(GROUP_TOOL_LIVE),
    backend: true,
  },
  Module {
    path: "/rbn",
    href: None,
    title: "RBN 信标网络",
    icon: "radio-tower",
    group: Some(GROUP_TOOL_LIVE),
    backend: true,
  },
  Module {
    path: "/solar",
    href: None,
    title: "太阳活动",
    icon: "sun-medium",
    group: Some(GROUP_TOOL_LIVE),
    backend: true,
  },
  Module {
    path: "/grid-map",
    href: None,
    title: "网格地图",
    icon: "map",
    group: Some(GROUP_TOOL_MAP),
    backend: true,
  },
  Module {
    path: "/grayline",
    href: None,
    title: "灰线地图",
    icon: "moon",
    group: Some(GROUP_TOOL_MAP),
    backend: false,
  },
  Module {
    path: "/dxcc-map",
    href: None,
    title: "DXCC 世界地图",
    icon: "globe",
    group: Some(GROUP_TOOL_MAP),
    backend: false,
  },
  Module {
    path: "/portable-map",
    href: None,
    title: "SOTA / POTA 地图",
    icon: "mountain",
    group: Some(GROUP_TOOL_MAP),
    backend: true,
  },
  Module {
    path: "/satellites",
    href: None,
    title: "业余卫星",
    icon: "satellite",
    group: Some(GROUP_TOOL_MAP),
    backend: true,
  },
  Module {
    path: "/sdr-map",
    href: None,
    title: "在线 SDR 接收站",
    icon: "map",
    group: Some(GROUP_TOOL_MAP),
    backend: false,
  },
  Module {
    path: "/callsign-copy",
    href: None,
    title: "呼号抄收",
    icon: "headphones",
    group: Some(GROUP_TOOL_TRAIN),
    backend: false,
  },
  Module {
    path: "/voice-qso",
    href: None,
    title: "话音通联",
    icon: "mic",
    group: Some(GROUP_TOOL_TRAIN),
    backend: false,
  },
  Module {
    path: "/countdown",
    href: None,
    title: "倒计时",
    icon: "timer",
    group: Some(GROUP_TOOL_TRAIN),
    backend: false,
  },
  Module {
    path: "/notifications",
    href: None,
    title: "通知中心",
    icon: "siren",
    group: Some(GROUP_TOOL_TRAIN),
    backend: false,
  },
  Module {
    path: "/print",
    href: None,
    title: "打印版",
    icon: "file-text",
    group: Some(GROUP_TOOL_TRAIN),
    backend: false,
  },
  Module {
    path: "/",
    href: None,
    title: "首页",
    icon: "house",
    group: None,
    backend: true,
  },
  Module {
    path: "/achievements",
    href: None,
    title: "成就墙",
    icon: "award",
    group: None,
    backend: false,
  },
  // 数据备份不进三组下拉：它是「保命操作」，入口在设置对话框与页脚，
  // 不再埋在 /tools 的 60 多个计算器之后。
  Module {
    path: "/backup",
    href: None,
    title: "数据备份",
    icon: "download",
    group: None,
    backend: false,
  },
  Module {
    path: "/report",
    href: None,
    title: "学习报告",
    icon: "file-text",
    group: Some(GROUP_EXAM_DATA),
    backend: false,
  },
];

/// 路径里是否有以 `word` 开头的**词**（路径按 `/` `-` `_` 切词）。
///
/// 图标推断按路径关键词匹配。子串匹配会误判：`/kiss-tnc` 含 `iss` 被配成卫星、
/// `/analog-modes` 含 `log` 被配成奖杯。按词首匹配既挡住这类误判，又保留复数写法
/// （`satellites` 以 `satellite` 开头）。
#[must_use]
pub fn path_has_word(path: &str, word: &str) -> bool {
  path
    .split(['/', '-', '_'])
    .any(|token| !token.is_empty() && token.starts_with(word))
}

/// 按路径查找（同名路径返回第一个，如 `/practice` 的两个入口）。
#[must_use]
pub fn by_path(path: &str) -> Option<&'static Module> {
  MODULES.iter().find(|m| m.path == path)
}

/// 改过名的页面的**曾用名**（路径 → 旧标题）：站内搜索与调谐台照旧认它们，老用户输入旧名还能找到。
///
/// 旧标题也是中文原文 + 知识库译文的 key，留在这里它们的译文就仍然有人用、不会被判成死条目。
/// 2026-11 像素风叙事从 RPG 换成电台语言时改了这三个（`docs/ui/decisions.md` §11.6）。
pub const FORMER_TITLES: &[(&str, &str)] = &[
  ("/map", "闯关地图"),
  ("/battle", "回合战"),
  ("/bestiary", "怪物图鉴"),
];

/// 某个路径的曾用名。
#[must_use]
pub fn former_title(path: &str) -> Option<&'static str> {
  FORMER_TITLES
    .iter()
    .find(|(p, _)| *p == path)
    .map(|(_, title)| *title)
}

/// 某个分组下的模块，保持注册顺序。
#[must_use]
pub fn in_group(group: &str) -> Vec<&'static Module> {
  MODULES.iter().filter(|m| m.group == Some(group)).collect()
}

/// 目录与调谐台共用的路由过滤：空查询全放行；路径、中文标题、当前界面语言的译文任一包含即命中。
///
/// `query_lower` 须已小写化。译文由调用方（app）给出 —— core 不碰 i18n；英文 / 西语界面里
/// 用户输入的是看得见的译文，只匹配中文原文会让「Glossary」什么都搜不到。
#[must_use]
pub fn route_matches(query_lower: &str, href: &str, title: &str, localized_title: &str) -> bool {
  query_lower.is_empty()
    || href.contains(query_lower)
    || title.to_lowercase().contains(query_lower)
    || localized_title.to_lowercase().contains(query_lower)
}

/// 考试中心菜单项（按子分组顺序平铺）。
#[must_use]
pub fn exam_items() -> Vec<&'static Module> {
  EXAM_GROUPS.iter().flat_map(|g| in_group(g)).collect()
}

/// 导航中出现的全部路径（按注册顺序去重）。
#[must_use]
pub fn nav_paths() -> Vec<&'static str> {
  let mut out: Vec<&'static str> = Vec::new();
  for m in MODULES.iter().filter(|m| m.in_nav()) {
    if !out.contains(&m.path) {
      out.push(m.path);
    }
  }
  out
}

/// 不进 sitemap 的路径：`/print`、`/battle` 依赖查询参数，单独访问没有意义。
const SITEMAP_EXCLUDE: &[&str] = &["/print", "/battle"];

/// 实时数据类页面：更新频率更高，sitemap 里给更高权重。
const SITEMAP_LIVE: &[&str] = &["/dashboard", "/dx-spots", "/solar", "/rbn", "/psk-reporter"];

/// `sitemap.xml` 的条目：`(路径, changefreq, priority)`，按路径去重且有序。
///
/// 权重按分组给策略，避免逐页手工维护一份 140 条、又总会过期的清单
/// （此前 `postbuild.rs` 里的手写列表就漏掉了大批新页面）。
#[must_use]
pub fn sitemap_entries() -> Vec<(&'static str, &'static str, &'static str)> {
  let mut seen: Vec<&'static str> = Vec::new();
  let mut out = Vec::new();
  for m in MODULES {
    if SITEMAP_EXCLUDE.contains(&m.path) || seen.contains(&m.path) {
      continue;
    }
    seen.push(m.path);
    let meta = if m.path == "/" {
      ("weekly", "1.0")
    } else if SITEMAP_LIVE.contains(&m.path) {
      ("weekly", "0.8")
    } else if m.backend {
      ("monthly", "0.7")
    } else if m.in_nav() {
      ("monthly", "0.8")
    } else {
      ("monthly", "0.6")
    };
    out.push((m.path, meta.0, meta.1));
  }
  out
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn route_matches_covers_path_title_and_translation() {
    // 空查询：全放行。
    assert!(route_matches("", "/glossary", "术语表", "Glossary"));
    // 路径、中文标题、译文各自命中。
    assert!(route_matches("gloss", "/glossary", "术语表", "x"));
    assert!(route_matches("术语", "/g", "术语表", "x"));
    assert!(route_matches("glossary", "/g", "术语表", "Glossary"));
    // 译文按小写比对；都不含则不命中。
    assert!(!route_matches("zzz", "/glossary", "术语表", "Glossary"));
  }

  #[test]
  fn former_titles_point_at_live_pages_and_differ_from_the_current_title() {
    for (path, old) in FORMER_TITLES {
      let m = by_path(path).unwrap_or_else(|| panic!("曾用名指向不存在的路径 {path}"));
      assert_ne!(m.title, *old, "{path} 的曾用名与现标题相同");
      assert!(
        MODULES.iter().all(|m| m.title != *old),
        "曾用名「{old}」又被别的页面用作标题"
      );
    }
    assert_eq!(former_title("/bestiary"), Some("怪物图鉴"));
    assert_eq!(former_title("/practice"), None);
  }

  #[test]
  fn path_words_match_at_word_start_only() {
    assert!(path_has_word("/satellites", "satellite"));
    assert!(path_has_word("/ft8-decode", "decode"));
    assert!(path_has_word("/dxcc/map", "map"));
    // 子串误判的反例：以前都会命中。
    assert!(!path_has_word("/kiss-tnc", "iss"));
    assert!(!path_has_word("/analog-modes", "log"));
    assert!(!path_has_word("/grayline", "line"));
    assert!(!path_has_word("", "map"));
  }

  #[test]
  fn every_module_is_well_formed() {
    for m in MODULES {
      assert!(m.path.starts_with('/'), "路径必须以 / 开头：{}", m.path);
      assert!(!m.title.is_empty(), "{} 缺少标题", m.path);
      assert!(!m.icon.is_empty(), "{} 缺少图标", m.path);
      if let Some(g) = m.group {
        assert!(
          EXAM_GROUPS.contains(&g) || KNOWLEDGE_GROUPS.contains(&g) || TOOL_GROUPS.contains(&g),
          "{} 的分组 {g} 未在分组列表中登记",
          m.path
        );
      }
    }
  }

  #[test]
  fn module_titles_are_unique() {
    // 全局搜索按标题列出入口：两个页面同名（曾有 `/qsl-card` 与 `/qsl-designer` 都叫
    // 「QSL 卡片设计」）会让用户分不清点哪个。
    let mut seen = std::collections::HashMap::new();
    for m in MODULES {
      if let Some(prev) = seen.insert(m.title, m.path) {
        panic!("标题 {:?} 重复：{prev} 与 {}", m.title, m.path);
      }
    }
  }

  #[test]
  fn nav_paths_are_unique() {
    let paths = nav_paths();
    let mut sorted = paths.clone();
    sorted.sort_unstable();
    sorted.dedup();
    assert_eq!(sorted.len(), paths.len(), "导航路径应已去重");
  }

  #[test]
  fn every_group_has_modules_and_an_icon() {
    for g in EXAM_GROUPS
      .iter()
      .chain(KNOWLEDGE_GROUPS.iter())
      .chain(TOOL_GROUPS.iter())
    {
      assert!(!in_group(g).is_empty(), "分组 {g} 没有任何模块");
      assert_ne!(group_icon(g), "circle", "分组 {g} 缺少图标映射");
      let expected = if EXAM_GROUPS.contains(g) {
        ModuleKind::Exam
      } else if TOOL_GROUPS.contains(g) {
        ModuleKind::Tool
      } else {
        ModuleKind::Knowledge
      };
      assert_eq!(kind_of(g), expected, "分组 {g} 的一级模块归属不对");
    }
    assert!(!exam_items().is_empty());
    // 一级菜单名本身不是任何模块的分组,但仍归「考试中心」,与拆分前的契约一致。
    assert_eq!(kind_of(GROUP_EXAM), ModuleKind::Exam);
    assert!(in_group(GROUP_EXAM).is_empty(), "条目都应挂在子分组上");
  }

  #[test]
  fn groups_of_is_the_inverse_of_kind_of() {
    // 三张分组表互不相交、且各自的分组都归回自己的一级模块：
    // 一个分组同时出现在两张表里，`kind_of` 只会认其中一个，另一边的菜单就少一组。
    for kind in [ModuleKind::Exam, ModuleKind::Knowledge, ModuleKind::Tool] {
      assert!(!groups_of(kind).is_empty(), "{kind:?} 没有分组");
      for g in groups_of(kind) {
        assert_eq!(kind_of(g), kind, "分组 {g} 在 {kind:?} 的表里却归到别处");
      }
    }
  }

  #[test]
  fn sitemap_is_deduped_and_excludes_param_only_pages() {
    let entries = sitemap_entries();
    let mut seen: Vec<&str> = entries.iter().map(|(p, _, _)| *p).collect();
    let total = seen.len();
    seen.sort_unstable();
    seen.dedup();
    assert_eq!(seen.len(), total, "sitemap 不应出现重复路径");
    assert!(!entries.iter().any(|(p, _, _)| *p == "/print"));
    assert!(!entries.iter().any(|(p, _, _)| *p == "/battle"));
    assert!(entries.iter().any(|(p, _, _)| *p == "/"));
    // 除排除项外，每个不同路径都应进 sitemap（`/practice` 有两个入口但只算一条）。
    let distinct: Vec<&str> = {
      let mut v: Vec<&str> = MODULES.iter().map(|m| m.path).collect();
      v.sort_unstable();
      v.dedup();
      v
    };
    assert_eq!(total, distinct.len() - SITEMAP_EXCLUDE.len());
  }

  #[test]
  fn by_path_and_in_group_work() {
    assert_eq!(by_path("/morse").map(|m| m.title), Some("莫尔斯电码"));
    assert_eq!(by_path("/nope"), None);
    assert!(in_group(GROUP_MODES).iter().any(|m| m.path == "/ft8"));
    assert!(in_group("不存在的分组").is_empty());
  }
}
