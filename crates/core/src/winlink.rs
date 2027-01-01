//! Winlink 无线邮件系统：通过业余无线电收发电子邮件。

/// 核心概念。
pub const WINLINK_CONCEPTS: &[(&str, &str)] = &[
  (
    "Winlink",
    "全球业余无线电邮件系统，通过 HF / VHF 把邮件经 RMS 网关接入互联网。",
  ),
  (
    "RMS 网关",
    "Radio Message Server，接收无线电信号并转发邮件的网关台站。",
  ),
  (
    "声卡调制",
    "VARA / ARDOP 等软件调制解调，把数据编码成音频经电台收发。",
  ),
  (
    "PACTOR",
    "硬件 TNC 调制解调协议，HF 邮件传输能力强，但需专用设备。",
  ),
  (
    "ARQ 与自适应速率",
    "ARQ（自动重传请求）把数据分块发送，收方校验出错即请求重发；自适应速率会随信道质量升降速率，故弱传播时仍能连通、好传播时提速。",
  ),
  (
    "FEC 前向纠错",
    "发送端加入冗余，收端可自行纠错而无需重传，适合单向广播；实际系统常把 ARQ 与 FEC 结合使用。",
  ),
];

/// 选频说明：Winlink 没有全球统一的呼叫频率。
pub const WINLINK_FREQ_NOTES: &[&str] = &[
  "Winlink 没有全球单一呼叫频率，应按目标 RMS 网关公布的频点选频（软件内置网关列表会按波段与时段给出可用频点）。",
  "HF 上通常在各波段的数据 / 自动子段内工作（避开 CW 与话音段，也避开 FT8 等拥挤频点）。",
  "VHF/UHF 走本地 RMS 网关的固定频点，与 APRS 频率不同，不要混用。",
  "先听再叫：确认频点空闲且能收到网关信标再发起连接。",
];

/// 常用调制方式。
pub const WINLINK_MODES: &[(&str, &str, &str)] = &[
  (
    "VARA HF",
    "声卡（付费注册，有试用版）",
    "自适应速率 ARQ，Winlink 最常用的 HF 调制。",
  ),
  (
    "VARA FM",
    "声卡（付费注册，有试用版）",
    "VHF / UHF 高速数据，约 9.6 kbps 量级。",
  ),
  (
    "ARDOP",
    "声卡（开源）",
    "开源 ARQ 调制，兼容 Winlink 与其它邮件系统。",
  ),
  (
    "PACTOR 4",
    "硬件 TNC（付费）",
    "HF 最强邮件调制：多音自适应速率 + ARQ 重传，把时域压缩做到硬件里；需 SCS 调制解调器。",
  ),
  (
    "PACTOR 1–3",
    "硬件 TNC（向下兼容）",
    "PACTOR 早期版本，被 PACTOR 4 向下兼容；部分网关仍在使用。",
  ),
  (
    "Packet / Telnet",
    "声卡 / TNC / 网络",
    "部分本地 RMS 以 VHF/UHF 分组（Packet）或 Telnet 方式接入，用于近距离或应急。",
  ),
];

/// 应急用法与要点。
pub const WINLINK_TIPS: &[&str] = &[
  "灾害时手机与互联网中断，可用 Winlink 通过 HF 远程收发邮件报平安。",
  "Winlink 需要「电台 + 电脑声卡（或 TNC）+ Winlink Express 客户端」。",
  "先找到能通联的 RMS 网关频率与时间表，再尝试连接。",
  "配合 EmComm 演练，提前注册 Winlink 账户并熟悉客户端。",
];

/// 一条核心概念的呈现元数据（与 [`WINLINK_CONCEPTS`] 一一对应）。
///
/// `no` / `en` 只作版面标签；`role` 是编辑短标；`keys` 按原文顺序取字（可省略修饰，不重排、
/// 不替换）用于扫读，不新增概念；`tone` 决定卡片色相，不表示优先级；`lead` 标记主卡（C1）。
/// `reads` 只给 C1：字段名是编排标签，值按原文顺序取字。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct WinlinkConceptMeta {
  pub key: &'static str,
  pub no: &'static str,
  pub en: &'static str,
  pub role: &'static str,
  pub tone: &'static str,
  pub lead: bool,
  pub keys: &'static [&'static str],
  pub reads: &'static [(&'static str, &'static str)],
}

/// 6 条核心概念的编号、英文小标、角色、色相与摘词（顺序同 [`WINLINK_CONCEPTS`]）。
pub const WINLINK_CONCEPT_META: [WinlinkConceptMeta; 6] = [
  WinlinkConceptMeta {
    key: "winlink",
    no: "C1",
    en: "SYSTEM",
    role: "系统",
    tone: "accent",
    lead: true,
    keys: &[],
    reads: &[
      ("传输介质", "HF / VHF"),
      ("出口", "RMS 网关"),
      ("去向", "互联网"),
    ],
  },
  WinlinkConceptMeta {
    key: "rms",
    no: "C2",
    en: "RADIO MESSAGE SERVER",
    role: "网关",
    tone: "blue",
    lead: false,
    keys: &["接收无线电信号", "转发邮件", "网关台站"],
    reads: &[],
  },
  WinlinkConceptMeta {
    key: "soundcard",
    no: "C3",
    en: "SOUNDCARD MODEM",
    role: "软件调制",
    tone: "green",
    lead: false,
    keys: &["VARA / ARDOP", "编码成音频", "经电台收发"],
    reads: &[],
  },
  WinlinkConceptMeta {
    key: "pactor",
    no: "C4",
    en: "HARDWARE TNC",
    role: "硬件调制",
    tone: "gold",
    lead: false,
    keys: &["硬件 TNC", "HF 传输能力强", "需专用设备"],
    reads: &[],
  },
  WinlinkConceptMeta {
    key: "arq",
    no: "C5",
    en: "ARQ & ADAPTIVE RATE",
    role: "重传",
    tone: "blue",
    lead: false,
    keys: &["自动重传请求", "分块发送", "校验出错重发", "随信道质量升降"],
    reads: &[],
  },
  WinlinkConceptMeta {
    key: "fec",
    no: "C6",
    en: "FORWARD ERROR CORRECTION",
    role: "纠错",
    tone: "gold",
    lead: false,
    keys: &[
      "加入冗余",
      "自行纠错",
      "无需重传",
      "适合单向广播",
      "ARQ 与 FEC 结合",
    ],
    reads: &[],
  },
];

/// 一条常用调制方式的呈现元数据（与 [`WINLINK_MODES`] 一一对应）。
///
/// `group` 只按「类型」列归组（`sound` / `tnc` / `local`）；`band` 只取说明里
/// 明确写到的介质，未注明时为空串，不补 HF 或 VHF；`keys` 按说明的原文顺序取字
/// （可省略修饰，不重排、不替换）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct WinlinkModeMeta {
  pub key: &'static str,
  pub no: &'static str,
  pub group: &'static str,
  pub band: &'static str,
  pub keys: &'static [&'static str],
}

/// 6 种调制方式的编号、分组、介质牌与摘词（顺序同 [`WINLINK_MODES`]）。
pub const WINLINK_MODE_META: [WinlinkModeMeta; 6] = [
  WinlinkModeMeta {
    key: "vara-hf",
    no: "M01",
    group: "sound",
    band: "HF",
    keys: &["自适应速率 ARQ", "最常用"],
  },
  WinlinkModeMeta {
    key: "vara-fm",
    no: "M02",
    group: "sound",
    band: "VHF / UHF",
    keys: &["高速数据", "9.6 kbps"],
  },
  WinlinkModeMeta {
    key: "ardop",
    no: "M03",
    group: "sound",
    band: "",
    keys: &["开源", "ARQ", "兼容其它邮件系统"],
  },
  WinlinkModeMeta {
    key: "pactor4",
    no: "M04",
    group: "tnc",
    band: "HF",
    keys: &["最强邮件调制", "多音自适应速率", "SCS 调制解调器"],
  },
  WinlinkModeMeta {
    key: "pactor13",
    no: "M05",
    group: "tnc",
    band: "",
    keys: &["向下兼容", "部分网关仍在使用"],
  },
  WinlinkModeMeta {
    key: "packet-telnet",
    no: "M06",
    group: "local",
    band: "VHF / UHF · Telnet",
    keys: &["近距离", "应急"],
  },
];

/// 调制分组（按「类型」列归组，组序声卡 → 硬件 TNC → 本地接入）。
///
/// `letter` 是版面的 A / B / C 字母，`label` 只描述分组，不是新概念；各语言的完整显示
/// 文案（含英文小标）只由界面词条提供，这里不再重复存一份英文。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct WinlinkModeGroupMeta {
  pub key: &'static str,
  pub letter: &'static str,
  pub label: &'static str,
}

/// 3 个调制分组（顺序与 [`WINLINK_MODE_META`] 的分组首次出现顺序一致）。
pub const WINLINK_MODE_GROUP_META: [WinlinkModeGroupMeta; 3] = [
  WinlinkModeGroupMeta {
    key: "sound",
    letter: "A",
    label: "声卡调制",
  },
  WinlinkModeGroupMeta {
    key: "tnc",
    letter: "B",
    label: "硬件 TNC",
  },
  WinlinkModeGroupMeta {
    key: "local",
    letter: "C",
    label: "本地接入",
  },
];

/// 一个传输介质分组的呈现元数据（只列原文明确写到的介质）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct WinlinkTransportMeta {
  pub key: &'static str,
  pub label: &'static str,
  pub tone: &'static str,
  pub items: &'static [&'static str],
}

/// 3 个介质分组：HF / VHF-UHF / 网络；ARDOP 与 PACTOR 1–3 未注明，不归组。
pub const WINLINK_TRANSPORT_META: [WinlinkTransportMeta; 3] = [
  WinlinkTransportMeta {
    key: "hf",
    label: "HF",
    tone: "accent",
    items: &["VARA HF", "PACTOR 4"],
  },
  WinlinkTransportMeta {
    key: "vhf",
    label: "VHF / UHF",
    tone: "blue",
    items: &["VARA FM", "Packet"],
  },
  WinlinkTransportMeta {
    key: "net",
    label: "网络",
    tone: "green",
    items: &["Telnet"],
  },
];

/// 邮件链路的四段节点：客户端 → 电台 + 调制 → RMS 网关 → 互联网。
///
/// `name` 是链路的编辑短名（由界面词条本地化，不是原文摘词）；`note` 按要点 / 概念的
/// 原文顺序取字（可省略修饰，不重排、不替换）；箭头只表示方向。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct WinlinkChainMeta {
  pub key: &'static str,
  pub en: &'static str,
  pub name: &'static str,
  pub note: &'static str,
  pub tone: &'static str,
}

/// 4 个链路节点（按投递方向排列）。
pub const WINLINK_CHAIN_META: [WinlinkChainMeta; 4] = [
  WinlinkChainMeta {
    key: "client",
    en: "CLIENT",
    name: "客户端",
    note: "Winlink Express",
    tone: "accent",
  },
  WinlinkChainMeta {
    key: "radio",
    en: "RADIO + MODEM",
    name: "电台 + 调制",
    note: "电脑声卡（或 TNC）",
    tone: "blue",
  },
  WinlinkChainMeta {
    key: "gateway",
    en: "RMS GATEWAY",
    name: "RMS 网关",
    note: "Radio Message Server",
    tone: "gold",
  },
  WinlinkChainMeta {
    key: "net",
    en: "INTERNET",
    name: "互联网",
    note: "接入互联网",
    tone: "green",
  },
];

/// 邮件分发单的一个字段：标签 + 按原文顺序取字的值（可省略修饰，不重排、不替换）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct WinlinkSlipMeta {
  pub key: &'static str,
  pub label: &'static str,
  pub value: &'static str,
}

/// 分发单的 5 个字段（系统 / 网关 / 介质 / 调制 / 客户端）。
pub const WINLINK_SLIP_META: [WinlinkSlipMeta; 5] = [
  WinlinkSlipMeta {
    key: "system",
    label: "SYSTEM / 系统",
    value: "Winlink",
  },
  WinlinkSlipMeta {
    key: "gateway",
    label: "GATEWAY / 网关",
    value: "RMS",
  },
  WinlinkSlipMeta {
    key: "via",
    label: "VIA / 介质",
    value: "HF / VHF",
  },
  WinlinkSlipMeta {
    key: "modem",
    label: "MODEM / 调制",
    value: "声卡（或 TNC）",
  },
  WinlinkSlipMeta {
    key: "client",
    label: "CLIENT / 客户端",
    value: "Winlink Express",
  },
];

/// 一条应急要点的呈现元数据（与 [`WINLINK_TIPS`] 源顺序一一对应）。
///
/// `tag` 是操作域短标签（第 1 条 `动机` 与 `装备` / `频率选择` 为编辑标签，
/// `演练` 取自正文）；`lead` 标记第 1 条金色主条；02–04 平行，不表示步骤；
/// `keys` 按原文顺序取字（可省略修饰，不重排、不替换）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct WinlinkTipMeta {
  pub key: &'static str,
  pub no: &'static str,
  pub tag: &'static str,
  pub en: &'static str,
  pub tone: &'static str,
  pub lead: bool,
  pub keys: &'static [&'static str],
}

/// 4 条应急要点的编号、短标签、英文小标、色相与摘词（顺序同 [`WINLINK_TIPS`]）。
pub const WINLINK_TIP_META: [WinlinkTipMeta; 4] = [
  WinlinkTipMeta {
    key: "emergency",
    no: "01",
    tag: "动机",
    en: "WHEN THE NET IS DOWN",
    tone: "gold",
    lead: true,
    keys: &["互联网中断", "HF 远程", "报平安"],
  },
  WinlinkTipMeta {
    key: "station",
    no: "02",
    tag: "装备",
    en: "WHAT IT TAKES",
    tone: "accent",
    lead: false,
    keys: &["电台", "声卡 / TNC", "Winlink Express"],
  },
  WinlinkTipMeta {
    key: "gateway",
    no: "03",
    tag: "频率选择",
    en: "FIND A GATEWAY",
    tone: "blue",
    lead: false,
    keys: &["RMS 网关", "频率", "时间表"],
  },
  WinlinkTipMeta {
    key: "drill",
    no: "04",
    tag: "演练",
    en: "BE READY",
    tone: "green",
    lead: false,
    keys: &["EmComm 演练", "注册账户", "熟悉客户端"],
  },
];

/// 本页核心概念数：6。
#[must_use]
pub fn winlink_concept_count() -> usize {
  WINLINK_CONCEPTS.len()
}

/// 本页常用调制方式数：6。
#[must_use]
pub fn winlink_mode_count() -> usize {
  WINLINK_MODES.len()
}

/// 本页应急要点数：4。
#[must_use]
pub fn winlink_tip_count() -> usize {
  WINLINK_TIPS.len()
}

/// 链路节点数：4。
#[must_use]
pub fn winlink_chain_count() -> usize {
  WINLINK_CHAIN_META.len()
}

/// 分发单字段数：5。
#[must_use]
pub fn winlink_slip_count() -> usize {
  WINLINK_SLIP_META.len()
}

/// 调制分组数：3（声卡 / 硬件 TNC / 本地接入）。
#[must_use]
pub fn winlink_group_count() -> usize {
  WINLINK_MODE_GROUP_META.len()
}

/// 介质分组数：3（HF / VHF-UHF / 网络）。
#[must_use]
pub fn winlink_transport_count() -> usize {
  WINLINK_TRANSPORT_META.len()
}

/// 某个调制分组下的方式条数；未知分组回落 0。
#[must_use]
pub fn winlink_group_mode_count(group: &str) -> usize {
  WINLINK_MODE_META
    .iter()
    .filter(|meta| meta.group == group)
    .count()
}

/// 原文段数：6 概念 × 2 + 6 调制 × 3 + 4 要点 = 34。
#[must_use]
pub fn winlink_segment_count() -> usize {
  WINLINK_CONCEPTS.len() * 2 + WINLINK_MODES.len() * 3 + WINLINK_TIPS.len()
}

/// 第 1 条主条要点的下标（按 `lead` 找，不依赖顺序）。
#[must_use]
pub fn winlink_lead_tip_index() -> usize {
  WINLINK_TIP_META
    .iter()
    .position(|meta| meta.lead)
    .unwrap_or(0)
}

#[cfg(test)]
mod tests {
  use super::*;
  use std::collections::HashSet;

  /// 摘词是否按原文顺序取自这一条原文：忽略空白与标点后，摘词的每个字按出现顺序
  /// 都能在原文里依次找到（可省略修饰，不可重排或替换）。
  fn derived_from(key: &str, text: &str) -> bool {
    let mut source = text.chars().filter(|ch| ch.is_alphanumeric());
    key
      .chars()
      .filter(|ch| ch.is_alphanumeric())
      .all(|ch| source.any(|candidate| candidate == ch))
  }

  #[test]
  fn derived_from_requires_source_order() {
    assert!(derived_from("HF 传输能力强", "HF 邮件传输能力强"));
    assert!(!derived_from("强能力输传", "传输能力强"));
    assert!(!derived_from("可用", "不用"));
  }

  #[test]
  fn winlink_data_populated() {
    assert!(WINLINK_CONCEPTS.len() >= 3);
    assert!(WINLINK_MODES.len() >= 3);
    assert!(!WINLINK_TIPS.is_empty());
  }

  #[test]
  fn concept_meta_matches_the_source_tables() {
    assert_eq!(WINLINK_CONCEPT_META.len(), WINLINK_CONCEPTS.len());
    assert_eq!(
      WINLINK_CONCEPT_META.map(|meta| meta.key),
      ["winlink", "rms", "soundcard", "pactor", "arq", "fec"]
    );
    assert_eq!(
      WINLINK_CONCEPT_META.map(|meta| meta.no),
      ["C1", "C2", "C3", "C4", "C5", "C6"]
    );
    assert_eq!(
      WINLINK_CONCEPT_META.map(|meta| meta.en),
      [
        "SYSTEM",
        "RADIO MESSAGE SERVER",
        "SOUNDCARD MODEM",
        "HARDWARE TNC",
        "ARQ & ADAPTIVE RATE",
        "FORWARD ERROR CORRECTION"
      ]
    );
    assert_eq!(
      WINLINK_CONCEPT_META.map(|meta| meta.role),
      ["系统", "网关", "软件调制", "硬件调制", "重传", "纠错"]
    );
    assert_eq!(
      WINLINK_CONCEPT_META.map(|meta| meta.tone),
      ["accent", "blue", "green", "gold", "blue", "gold"]
    );
    assert_eq!(
      WINLINK_CONCEPT_META.map(|meta| meta.lead),
      [true, false, false, false, false, false]
    );
    assert_eq!(
      WINLINK_CONCEPT_META.iter().filter(|meta| meta.lead).count(),
      1
    );
    for (index, meta) in WINLINK_CONCEPT_META.iter().enumerate() {
      let (_, text) = WINLINK_CONCEPTS[index];
      for key in meta.keys {
        assert!(derived_from(key, text), "摘词「{key}」不在原文里：{text}");
      }
      for &(_, value) in meta.reads {
        assert!(
          derived_from(value, text),
          "读数「{value}」不在原文里：{text}"
        );
      }
    }
    // 只有 C1 有读数，只有 C1 没有摘词。
    assert_eq!(
      WINLINK_CONCEPT_META
        .iter()
        .filter(|meta| !meta.reads.is_empty())
        .count(),
      1
    );
    assert!(!WINLINK_CONCEPT_META[0].reads.is_empty());
    assert!(WINLINK_CONCEPT_META[0].keys.is_empty());
    assert_eq!(WINLINK_CONCEPT_META[0].reads.len(), 3);
  }

  #[test]
  fn mode_meta_matches_the_source_rows() {
    assert_eq!(WINLINK_MODE_META.len(), WINLINK_MODES.len());
    assert_eq!(
      WINLINK_MODE_META.map(|meta| meta.key),
      [
        "vara-hf",
        "vara-fm",
        "ardop",
        "pactor4",
        "pactor13",
        "packet-telnet"
      ]
    );
    assert_eq!(
      WINLINK_MODE_META.map(|meta| meta.no),
      ["M01", "M02", "M03", "M04", "M05", "M06"]
    );
    assert_eq!(
      WINLINK_MODE_META.map(|meta| meta.group),
      ["sound", "sound", "sound", "tnc", "tnc", "local"]
    );
    assert_eq!(
      WINLINK_MODE_META.map(|meta| meta.band),
      ["HF", "VHF / UHF", "", "HF", "", "VHF / UHF · Telnet"]
    );
    for (meta, &(_, _, text)) in WINLINK_MODE_META.iter().zip(WINLINK_MODES) {
      assert!(!meta.keys.is_empty());
      for key in meta.keys {
        assert!(derived_from(key, text), "摘词「{key}」不在说明里：{text}");
      }
    }
    // 介质牌只取说明里明确写到的介质：空的（ARDOP / PACTOR 1–3）不补 HF。
    for (meta, &(_, _, text)) in WINLINK_MODE_META.iter().zip(WINLINK_MODES) {
      if meta.band.is_empty() {
        assert!(!text.contains("HF"));
        continue;
      }
      for token in meta.band.split(" · ") {
        assert!(
          text.contains(token) || text.contains(&token.replace(" / ", "/")),
          "介质牌「{}」不在说明里：{text}",
          meta.band
        );
      }
    }
  }

  #[test]
  fn mode_groups_cover_every_mode() {
    assert_eq!(WINLINK_MODE_GROUP_META.len(), 3);
    assert_eq!(
      WINLINK_MODE_GROUP_META.map(|meta| meta.key),
      ["sound", "tnc", "local"]
    );
    assert_eq!(
      WINLINK_MODE_GROUP_META.map(|meta| meta.letter),
      ["A", "B", "C"]
    );
    assert_eq!(
      WINLINK_MODE_GROUP_META.map(|meta| meta.label),
      ["声卡调制", "硬件 TNC", "本地接入"]
    );
    for meta in WINLINK_MODE_META {
      assert!(
        WINLINK_MODE_GROUP_META
          .iter()
          .any(|group| group.key == meta.group),
        "分组「{}」未登记",
        meta.group
      );
    }
    assert_eq!(winlink_group_mode_count("sound"), 3);
    assert_eq!(winlink_group_mode_count("tnc"), 2);
    assert_eq!(winlink_group_mode_count("local"), 1);
    assert_eq!(winlink_group_mode_count("unknown"), 0);
    let total: usize = WINLINK_MODE_GROUP_META
      .iter()
      .map(|group| winlink_group_mode_count(group.key))
      .sum();
    assert_eq!(total, winlink_mode_count());
  }

  #[test]
  fn transport_groups_only_list_stated_media() {
    assert_eq!(WINLINK_TRANSPORT_META.len(), 3);
    assert_eq!(
      WINLINK_TRANSPORT_META.map(|meta| meta.key),
      ["hf", "vhf", "net"]
    );
    assert_eq!(
      WINLINK_TRANSPORT_META.map(|meta| meta.label),
      ["HF", "VHF / UHF", "网络"]
    );
    assert_eq!(
      WINLINK_TRANSPORT_META.map(|meta| meta.tone),
      ["accent", "blue", "green"]
    );
    assert_eq!(WINLINK_TRANSPORT_META[0].items, &["VARA HF", "PACTOR 4"]);
    assert_eq!(WINLINK_TRANSPORT_META[1].items, &["VARA FM", "Packet"]);
    assert_eq!(WINLINK_TRANSPORT_META[2].items, &["Telnet"]);
    // 每个介质条目都能在调制表的「方式」列找到对应（Packet / Telnet 拆成两处）。
    for meta in WINLINK_TRANSPORT_META {
      for item in meta.items {
        assert!(
          WINLINK_MODES
            .iter()
            .any(|&(name, _, _)| name == *item || name.split(" / ").any(|part| part == *item)),
          "介质条目「{item}」未对应到任何调制方式"
        );
      }
    }
  }

  #[test]
  fn chain_and_slip_use_only_source_words() {
    assert_eq!(WINLINK_CHAIN_META.len(), 4);
    assert_eq!(
      WINLINK_CHAIN_META.map(|meta| meta.key),
      ["client", "radio", "gateway", "net"]
    );
    assert_eq!(
      WINLINK_CHAIN_META.map(|meta| meta.en),
      ["CLIENT", "RADIO + MODEM", "RMS GATEWAY", "INTERNET"]
    );
    assert_eq!(
      WINLINK_CHAIN_META.map(|meta| meta.name),
      ["客户端", "电台 + 调制", "RMS 网关", "互联网"]
    );
    assert_eq!(
      WINLINK_CHAIN_META.map(|meta| meta.note),
      [
        "Winlink Express",
        "电脑声卡（或 TNC）",
        "Radio Message Server",
        "接入互联网"
      ]
    );
    assert_eq!(
      WINLINK_CHAIN_META.map(|meta| meta.tone),
      ["accent", "blue", "gold", "green"]
    );
    // `name` 是编辑短名（由界面词条本地化，不参与原文摘词断言）；`note` 与分发单值
    // 必须能在某**一条**原文里按顺序取到，不能跨条目拼凑。
    let source_texts: Vec<&str> = WINLINK_CONCEPTS
      .iter()
      .map(|&(_, text)| text)
      .chain(WINLINK_TIPS.iter().copied())
      .collect();
    for meta in WINLINK_CHAIN_META {
      assert!(!meta.name.is_empty(), "链路短名不能为空：{}", meta.key);
      assert!(
        source_texts
          .iter()
          .any(|text| derived_from(meta.note, text)),
        "链路摘词「{}」不在任何单条原文里",
        meta.note
      );
    }
    assert_eq!(WINLINK_SLIP_META.len(), 5);
    assert_eq!(
      WINLINK_SLIP_META.map(|meta| meta.key),
      ["system", "gateway", "via", "modem", "client"]
    );
    assert_eq!(
      WINLINK_SLIP_META.map(|meta| meta.label),
      [
        "SYSTEM / 系统",
        "GATEWAY / 网关",
        "VIA / 介质",
        "MODEM / 调制",
        "CLIENT / 客户端"
      ]
    );
    assert_eq!(
      WINLINK_SLIP_META.map(|meta| meta.value),
      [
        "Winlink",
        "RMS",
        "HF / VHF",
        "声卡（或 TNC）",
        "Winlink Express"
      ]
    );
    for meta in WINLINK_SLIP_META {
      assert!(
        source_texts
          .iter()
          .any(|text| derived_from(meta.value, text)),
        "分发单值「{}」不在任何单条原文里",
        meta.value
      );
    }
  }

  #[test]
  fn tip_meta_matches_the_source_tips() {
    assert_eq!(WINLINK_TIP_META.len(), WINLINK_TIPS.len());
    assert_eq!(
      WINLINK_TIP_META.map(|meta| meta.key),
      ["emergency", "station", "gateway", "drill"]
    );
    assert_eq!(
      WINLINK_TIP_META.map(|meta| meta.no),
      ["01", "02", "03", "04"]
    );
    assert_eq!(
      WINLINK_TIP_META.map(|meta| meta.tag),
      ["动机", "装备", "频率选择", "演练"]
    );
    assert_eq!(
      WINLINK_TIP_META.map(|meta| meta.en),
      [
        "WHEN THE NET IS DOWN",
        "WHAT IT TAKES",
        "FIND A GATEWAY",
        "BE READY"
      ]
    );
    assert_eq!(
      WINLINK_TIP_META.map(|meta| meta.tone),
      ["gold", "accent", "blue", "green"]
    );
    assert_eq!(
      WINLINK_TIP_META.map(|meta| meta.lead),
      [true, false, false, false]
    );
    for (meta, tip) in WINLINK_TIP_META.iter().zip(WINLINK_TIPS) {
      assert!(!meta.keys.is_empty());
      for key in meta.keys {
        assert!(derived_from(key, tip), "摘词「{key}」不在原文里：{tip}");
      }
    }
    assert_eq!(winlink_lead_tip_index(), 0);
    assert_eq!(WINLINK_TIP_META.iter().filter(|meta| meta.lead).count(), 1);
  }

  #[test]
  fn winlink_counts_are_derived_from_the_source_tables() {
    assert_eq!(winlink_concept_count(), 6);
    assert_eq!(winlink_mode_count(), 6);
    assert_eq!(winlink_tip_count(), 4);
    assert_eq!(winlink_chain_count(), 4);
    assert_eq!(winlink_slip_count(), 5);
    assert_eq!(winlink_group_count(), 3);
    assert_eq!(winlink_transport_count(), 3);
    assert_eq!(winlink_segment_count(), 34);
    assert_eq!(
      winlink_segment_count(),
      WINLINK_CONCEPTS.len() * 2 + WINLINK_MODES.len() * 3 + WINLINK_TIPS.len()
    );
    assert_eq!(
      winlink_concept_count(),
      WINLINK_CONCEPT_META.len(),
      "元数据与概念表一一对应"
    );
  }

  #[test]
  fn winlink_strings_are_thirty_four_segments_with_one_duplicate() {
    let mut all: Vec<&str> = Vec::new();
    for &(name, text) in WINLINK_CONCEPTS {
      all.extend([name, text]);
    }
    for &(name, kind, text) in WINLINK_MODES {
      all.extend([name, kind, text]);
    }
    all.extend(WINLINK_TIPS.iter().copied());
    assert_eq!(all.len(), winlink_segment_count());
    let unique: HashSet<&str> = all.iter().copied().collect();
    // 「声卡（付费注册，有试用版）」在 VARA HF / VARA FM 各出现一次，所以唯一 33 段。
    assert_eq!(unique.len(), all.len() - 1);
    assert_eq!(WINLINK_MODES[0].1, WINLINK_MODES[1].1);
  }
}
