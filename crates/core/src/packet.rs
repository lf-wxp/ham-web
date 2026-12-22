//! Packet Radio 分组无线电与 Winlink 邮件网关。
//!
//! 页面层用到的派生值也放在这里：协议栈、AX.25 帧字段带、台站链、速率档位与调制形态、
//! 应用形态与操作域。它们都不改写三组原文；每条概念只在对应卡片出现一次。

/// 核心概念。
pub const PACKET_CONCEPTS: &[(&str, &str)] = &[
  ("Packet", "把数据切成带地址的数据包，用 AX.25 协议传输。"),
  ("AX.25", "业余分组通信的链路层协议，含源/目的呼号与校验。"),
  (
    "AX.25 帧",
    "以 0x7E 标志定界，含地址字段（呼号 + SSID，含扩展位）、控制与 PID 字段、信息字段及 CRC-16 校验；链路用 NRZI 编码与比特填充。",
  ),
  (
    "KISS",
    "Keep It Simple Stupid，TNC 与主机间的串行封装：0xC0 定界、0xDB 转义，使软件可替代硬件 TNC。",
  ),
  ("TNC", "终端节点控制器，在数据流与电台音频之间相互转换。"),
  ("Digipeater", "数字中继，按呼号路径逐跳转发分组。"),
  ("速率", "VHF/UHF 常用 1200 / 9600 baud，HF 常用 300 baud。"),
  (
    "Bell 202（1200 baud）",
    "VHF 主流：AFSK，mark 1200 Hz、space 2200 Hz，1200 baud、1 个起始位 + 8 数据位 + 1 个停止位。",
  ),
  (
    "G3RUH（9600 baud）",
    "直接 FSK 调制（不经音频 AFSK），需电台有平坦的 9600 接口与足够带宽，不能用普通话音麦克风口。",
  ),
];

/// 典型应用。
pub const PACKET_APPS: &[(&str, &str)] = &[
  ("APRS", "基于 Packet 的位置、气象与短消息自动广播。"),
  ("Packet BBS", "业余分组公告板，可留言与收发文件。"),
  (
    "Winlink",
    "通过 HF/VHF 电台收发电子邮件的全球网关，应急通信刚需。",
  ),
];

/// 操作要点。
pub const PACKET_TIPS: &[&str] = &[
  "现代 TNC 可用声卡 + 软件（如 Direwolf）替代专用硬件。",
  "Winlink 用 Winlink Express 接入，支持 Pactor / ARDOP / VARA 等协议。",
  "HF Packet 速度慢但覆盖远，适合长距离与应急场景。",
  "收发前确认频率占用情况，分组信号勿占用话音通联频率。",
];

/// 身份色：只帮助分区扫读，不表示优先级、可用性或法规状态。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum PacketTone {
  Accent,
  Blue,
  Gold,
  Green,
}

impl PacketTone {
  /// 与页面 `data-tone` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Accent => "accent",
      Self::Blue => "blue",
      Self::Gold => "gold",
      Self::Green => "green",
    }
  }
}

/// 协议栈前两层的形态图示：切片成包 / 源—目的 + 校验。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum PktGlyph {
  Packet,
  Link,
}

/// 协议栈的一层（概念 01–02）：`concept` 指向 [`PACKET_CONCEPTS`] 下标。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct PktProtocol {
  pub concept: usize,
  pub role: &'static str,
  pub en: &'static str,
  pub tone: PacketTone,
  pub readout: &'static str,
  pub glyph: PktGlyph,
}

/// 协议栈前两层：Packet（数据包）→ AX.25（链路层）。
pub const PACKET_PROTOCOL: [PktProtocol; 2] = [
  PktProtocol {
    concept: 0,
    role: "数据包",
    en: "DATA PACKET",
    tone: PacketTone::Accent,
    readout: "数据 → 带地址的包",
    glyph: PktGlyph::Packet,
  },
  PktProtocol {
    concept: 1,
    role: "链路层",
    en: "LINK LAYER",
    tone: PacketTone::Blue,
    readout: "源呼号 · 目的呼号 · 校验",
    glyph: PktGlyph::Link,
  },
];

/// AX.25 帧的一个字段格：字段名与顺序只从原文拆出，等宽排版不代表实际字节长度。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct PktFrameField {
  pub key: &'static str,
  pub label: &'static str,
  pub note: &'static str,
  /// 读屏用的字段短语（标志 / 地址含括注）。
  pub aria: &'static str,
  pub flag: bool,
  pub tone: Option<PacketTone>,
}

/// AX.25 帧（概念 03）：`concept` 指向 [`PACKET_CONCEPTS`] 下标。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct PktFrame {
  pub concept: usize,
  pub role: &'static str,
  pub en: &'static str,
  pub fields: [PktFrameField; 7],
}

/// AX.25 帧带：首尾 0x7E 标志（橙）、地址格（蓝）、其余中性。
pub const PACKET_FRAME: PktFrame = PktFrame {
  concept: 2,
  role: "帧结构",
  en: "AX.25 FRAME",
  fields: [
    PktFrameField {
      key: "7E",
      label: "标志",
      note: "0x7E 定界",
      aria: "0x7E 标志",
      flag: true,
      tone: None,
    },
    PktFrameField {
      key: "ADDR",
      label: "地址",
      note: "呼号 + SSID · 扩展位",
      aria: "地址（呼号 + SSID，含扩展位）",
      flag: false,
      tone: Some(PacketTone::Blue),
    },
    PktFrameField {
      key: "CTRL",
      label: "控制",
      note: "控制字段",
      aria: "控制",
      flag: false,
      tone: None,
    },
    PktFrameField {
      key: "PID",
      label: "PID",
      note: "PID 字段",
      aria: "PID",
      flag: false,
      tone: None,
    },
    PktFrameField {
      key: "INFO",
      label: "信息",
      note: "信息字段",
      aria: "信息",
      flag: false,
      tone: None,
    },
    PktFrameField {
      key: "CRC",
      label: "校验",
      note: "CRC-16 校验",
      aria: "CRC-16 校验",
      flag: false,
      tone: None,
    },
    PktFrameField {
      key: "7E",
      label: "标志",
      note: "0x7E 定界",
      aria: "0x7E 标志",
      flag: true,
      tone: None,
    },
  ],
};

/// 台站链的一站（概念 04–06）：`concept` 指向 [`PACKET_CONCEPTS`] 下标。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct PktStation {
  pub concept: usize,
  pub role: &'static str,
  pub en: &'static str,
  pub tone: PacketTone,
  pub readout: &'static str,
  pub tags: [&'static str; 2],
}

/// 台站链三站：KISS（串行封装）→ TNC（终端节点控制器）→ Digipeater（数字中继）。
pub const PACKET_STATIONS: [PktStation; 3] = [
  PktStation {
    concept: 3,
    role: "串行封装",
    en: "HOST ↔ TNC",
    tone: PacketTone::Accent,
    readout: "主机 ⇄ TNC",
    tags: ["0xC0 定界", "0xDB 转义"],
  },
  PktStation {
    concept: 4,
    role: "终端节点控制器",
    en: "DATA ↔ AUDIO",
    tone: PacketTone::Blue,
    readout: "数据流 ⇄ 电台音频",
    tags: ["数据流", "电台音频"],
  },
  PktStation {
    concept: 5,
    role: "数字中继",
    en: "CALLSIGN PATH",
    tone: PacketTone::Gold,
    readout: "按呼号路径 · 逐跳转发",
    tags: ["呼号路径", "逐跳转发"],
  },
];

/// 速率导语（概念 07）：`concept` 指向 [`PACKET_CONCEPTS`] 下标。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct PktRateLead {
  pub concept: usize,
  pub chips: [&'static str; 2],
}

/// 速率台导语：概念 07 + 两枚速率 chip。
pub const PACKET_RATE_LEAD: PktRateLead = PktRateLead {
  concept: 6,
  chips: ["1200 / 9600 baud", "HF 300 baud"],
};

/// 速率档位：300 / 1200 / 9600 baud 三档（非线性档位，不是等距刻度）。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct PktLadderRung {
  pub baud: &'static str,
  pub band: &'static str,
  pub mode: &'static str,
  pub tone: PacketTone,
}

/// 速率档位三档：HF 300 / VHF·UHF 1200 / VHF·UHF 9600。
pub const PACKET_RATE_LADDER: [PktLadderRung; 3] = [
  PktLadderRung {
    baud: "300",
    band: "HF",
    mode: "常用档",
    tone: PacketTone::Gold,
  },
  PktLadderRung {
    baud: "1200",
    band: "VHF / UHF",
    mode: "Bell 202",
    tone: PacketTone::Accent,
  },
  PktLadderRung {
    baud: "9600",
    band: "VHF / UHF",
    mode: "G3RUH",
    tone: PacketTone::Blue,
  },
];

/// Bell 202 的 mark 音频率（Hz），与概念 08 原文一致。
pub const PKT_BELL_MARK_HZ: u16 = 1200;
/// Bell 202 的 space 音频率（Hz），与概念 08 原文一致。
pub const PKT_BELL_SPACE_HZ: u16 = 2200;
/// Bell 202 的数据位个数（D0–D7）。
pub const PKT_BELL_DATA_BITS: usize = 8;
/// G3RUH 流程里的电台接口标签，与概念 09 原文一致。
pub const PKT_G3RUH_RADIO_LABEL: &str = "电台 9600 接口";

/// 调制卡的形态：Bell 202 的 AFSK 双音 + 10 位帧 / G3RUH 的直接 FSK 流程 + 方波。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum PktModemScope {
  Bell202,
  G3ruh,
}

impl PktModemScope {
  /// 与页面 `data-modem` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Bell202 => "bell",
      Self::G3ruh => "g3ruh",
    }
  }
}

/// 调制卡（概念 08–09）：`concept` 指向 [`PACKET_CONCEPTS`] 下标。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct PktModem {
  pub concept: usize,
  pub name: &'static str,
  pub rate: &'static str,
  pub role: &'static str,
  pub tone: PacketTone,
  pub tags: &'static [&'static str],
  pub scope: PktModemScope,
}

/// 两张调制卡：Bell 202（1200 baud / AFSK）与 G3RUH（9600 baud / 直接 FSK）。
pub const PACKET_MODEMS: [PktModem; 2] = [
  PktModem {
    concept: 7,
    name: "Bell 202",
    rate: "1200 baud",
    role: "AFSK",
    tone: PacketTone::Accent,
    tags: &["mark 1200 Hz", "space 2200 Hz", "1 起始 + 8 数据 + 1 停止"],
    scope: PktModemScope::Bell202,
  },
  PktModem {
    concept: 8,
    name: "G3RUH",
    rate: "9600 baud",
    role: "直接 FSK",
    tone: PacketTone::Blue,
    tags: &["直接 FSK", "平坦 9600 接口", "足够带宽", "非话音麦克风口"],
    scope: PktModemScope::G3ruh,
  },
];

/// G3RUH 卡里以金色警示的标签（不能用普通话音麦克风口）。
pub const PKT_WARN_TAG: &str = "非话音麦克风口";

/// 应用载荷的形态图示：位置 / 公告板 / 邮件。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum PktAppGlyph {
  Position,
  Board,
  Mail,
}

impl PktAppGlyph {
  /// 与页面 `data-glyph` 一致的小写标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Position => "position",
      Self::Board => "board",
      Self::Mail => "mail",
    }
  }
}

/// 应用载荷卡的身份色、形态图示与载荷标签；标签只从原文摘词，图示只表示形态。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct PktAppMeta {
  pub tone: PacketTone,
  pub glyph: PktAppGlyph,
  pub tag: &'static str,
}

/// 与 [`PACKET_APPS`] 同序：APRS → Packet BBS → Winlink。
pub const PACKET_APP_META: [PktAppMeta; 3] = [
  PktAppMeta {
    tone: PacketTone::Blue,
    glyph: PktAppGlyph::Position,
    tag: "位置 · 气象 · 短消息",
  },
  PktAppMeta {
    tone: PacketTone::Gold,
    glyph: PktAppGlyph::Board,
    tag: "留言 · 文件",
  },
  PktAppMeta {
    tone: PacketTone::Green,
    glyph: PktAppGlyph::Mail,
    tag: "全球邮件 · 应急",
  },
];

/// 一条操作要点的呈现派生：操作域标识、中文域名、英文小标与右侧关键词。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct PktTipMeta {
  pub id: &'static str,
  pub domain: &'static str,
  pub en: &'static str,
  pub key: &'static str,
  pub tone: Option<PacketTone>,
}

/// 与 [`PACKET_TIPS`] 同序：硬件 → 接入 → 传播 → 频率（第 4 条金色强调）。
pub const PACKET_TIP_META: [PktTipMeta; 4] = [
  PktTipMeta {
    id: "hardware",
    domain: "硬件",
    en: "HARDWARE",
    key: "声卡 + 软件",
    tone: None,
  },
  PktTipMeta {
    id: "access",
    domain: "接入",
    en: "ACCESS",
    key: "Winlink Express",
    tone: None,
  },
  PktTipMeta {
    id: "propagation",
    domain: "传播",
    en: "PROPAGATION",
    key: "HF · 覆盖远",
    tone: None,
  },
  PktTipMeta {
    id: "frequency",
    domain: "频率",
    en: "FREQUENCY",
    key: "勿占话音频率",
    tone: Some(PacketTone::Gold),
  },
];

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn packet_data_populated() {
    assert!(PACKET_CONCEPTS.len() >= 4);
    assert!(PACKET_APPS.len() >= 3);
    assert!(!PACKET_TIPS.is_empty());
  }

  #[test]
  fn protocol_stack_and_frame_cover_concepts_one_to_three() {
    assert_eq!(PACKET_PROTOCOL.map(|card| card.concept), [0, 1]);
    assert_eq!(PACKET_FRAME.concept, 2);
    let fields = PACKET_FRAME.fields;
    assert_eq!(fields.len(), 7);
    assert_eq!(
      fields.map(|field| field.key),
      ["7E", "ADDR", "CTRL", "PID", "INFO", "CRC", "7E"]
    );
    assert!(fields[0].flag && fields[6].flag);
    assert_eq!(fields[0].tone, None);
    assert_eq!(fields[1].tone, Some(PacketTone::Blue));
    assert!(
      fields[2..6]
        .iter()
        .all(|field| !field.flag && field.tone.is_none())
    );
    assert_eq!(PACKET_PROTOCOL[0].glyph, PktGlyph::Packet);
    assert_eq!(PACKET_PROTOCOL[1].glyph, PktGlyph::Link);
  }

  #[test]
  fn station_chain_covers_concepts_four_to_six_in_order() {
    assert_eq!(PACKET_STATIONS.map(|station| station.concept), [3, 4, 5]);
    assert_eq!(
      PACKET_STATIONS.map(|station| station.tone),
      [PacketTone::Accent, PacketTone::Blue, PacketTone::Gold]
    );
    assert_eq!(
      PACKET_STATIONS.map(|station| station.tags),
      [
        ["0xC0 定界", "0xDB 转义"],
        ["数据流", "电台音频"],
        ["呼号路径", "逐跳转发"],
      ]
    );
  }

  #[test]
  fn rate_deck_covers_concepts_seven_to_nine() {
    assert_eq!(PACKET_RATE_LEAD.concept, 6);
    assert_eq!(PACKET_MODEMS.map(|modem| modem.concept), [7, 8]);
    assert_eq!(
      PACKET_RATE_LADDER.map(|rung| rung.baud),
      ["300", "1200", "9600"]
    );
    assert_eq!(
      PACKET_RATE_LADDER.map(|rung| rung.tone),
      [PacketTone::Gold, PacketTone::Accent, PacketTone::Blue]
    );
    for modem in &PACKET_MODEMS {
      let (name, _) = PACKET_CONCEPTS[modem.concept];
      assert!(
        name.starts_with(modem.name),
        "概念 {} 的名称 {name} 应以 {} 开头",
        modem.concept,
        modem.name
      );
      assert_eq!(
        modem.scope.as_str(),
        if modem.name == "Bell 202" {
          "bell"
        } else {
          "g3ruh"
        }
      );
    }
    let bell = PACKET_MODEMS[0];
    assert_eq!(
      bell.tags[0],
      format!("mark {PKT_BELL_MARK_HZ} Hz").as_str(),
      "Bell 202 mark 频率与常量不一致"
    );
    assert_eq!(
      bell.tags[1],
      format!("space {PKT_BELL_SPACE_HZ} Hz").as_str(),
      "Bell 202 space 频率与常量不一致"
    );
    assert!(bell.tags[2].contains(&format!("{PKT_BELL_DATA_BITS} 数据")));
    let g3ruh = PACKET_MODEMS[1];
    assert_eq!(g3ruh.tags.last(), Some(&PKT_WARN_TAG));
    assert!(PACKET_CONCEPTS[g3ruh.concept].1.contains("9600 接口"));
  }

  #[test]
  fn every_concept_is_grouped_exactly_once_in_source_order() {
    let mut order = Vec::new();
    order.extend(PACKET_PROTOCOL.map(|card| card.concept));
    order.push(PACKET_FRAME.concept);
    order.extend(PACKET_STATIONS.map(|station| station.concept));
    order.push(PACKET_RATE_LEAD.concept);
    order.extend(PACKET_MODEMS.map(|modem| modem.concept));
    assert_eq!(order, (0..PACKET_CONCEPTS.len()).collect::<Vec<_>>());
  }

  #[test]
  fn app_and_tip_meta_stay_aligned_with_the_core_tables() {
    assert_eq!(PACKET_APP_META.len(), PACKET_APPS.len());
    assert_eq!(
      PACKET_APP_META.map(|meta| meta.glyph),
      [PktAppGlyph::Position, PktAppGlyph::Board, PktAppGlyph::Mail]
    );
    assert_eq!(
      PACKET_APP_META.map(|meta| meta.tone),
      [PacketTone::Blue, PacketTone::Gold, PacketTone::Green]
    );
    assert_eq!(PACKET_TIP_META.len(), PACKET_TIPS.len());
    assert_eq!(
      PACKET_TIP_META.map(|meta| meta.id),
      ["hardware", "access", "propagation", "frequency"]
    );
    assert_eq!(
      PACKET_TIP_META.map(|meta| meta.en),
      ["HARDWARE", "ACCESS", "PROPAGATION", "FREQUENCY"]
    );
    assert!(PACKET_TIP_META[..3].iter().all(|meta| meta.tone.is_none()));
    assert_eq!(
      PACKET_TIP_META[3].tone,
      Some(PacketTone::Gold),
      "最后一条（频率）用金色强调"
    );
  }
}
