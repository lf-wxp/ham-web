//! 现代数字模式：JS8Call / FreeDV / VARA / ARDOP / M17。
//!
//! 五个都是「用软件（声卡或专用硬件）实现的现代数字模式」，覆盖两类需求：
//! - **数字语音**：FreeDV（HF）、M17（VHF/UHF）；
//! - **数据 / 邮件**：JS8Call（弱信号键盘聊天）、VARA / ARDOP（Winlink 邮件与文件）。
//!
//! 带宽与类型口径与 [`crate::modes`] 里的 [`crate::modes::DIGITAL_MODES`] 一致；这里展开用途、
//! 开源 / 闭源与选择建议。开源状态与开发者以公开资料为准（VARA 闭源免费、ARDOP / JS8Call / FreeDV / M17 开源）。

use std::collections::BTreeSet;

/// 核心概念（名称 / 说明）。
pub const MODERN_DIGITAL_CONCEPTS: &[(&str, &str)] = &[
  (
    "JS8Call",
    "基于 FT8 信号结构的弱信号键盘聊天：15 秒帧、约 50 Hz 带宽，支持自由文本、消息转发与组网，是应急通信（NBEMS）常用的开源软件。",
  ),
  (
    "FreeDV",
    "基于开源 Codec2 声码器的 HF 数字语音，约 1.1 kHz 带宽，用数字方式在窄带信道里传话音，低信噪比下比 SSB 更可懂。",
  ),
  (
    "VARA",
    "EA5HVK 开发的自适应速率 ARQ 调制解调器（VARA HF / VARA FM），基于 OFDM；Winlink 邮件与文件传输的主力，闭源但免费、仅 Windows。",
  ),
  (
    "ARDOP",
    "Amateur Radio Digital Open Protocol，Winlink 团队发起的开源 ARQ 数据协议，声卡实现，可作为 PACTOR 的开源替代；开发重心已让位于 VARA。",
  ),
  (
    "M17",
    "完全开源的新一代数字语音与数据协议，基于 Codec2 声码器，4FSK、4800 符号/秒、约 9 kHz，是 VHF/UHF 上 DMR / C4FM 的开放替代方案。",
  ),
  (
    "Codec2 声码器",
    "开源的低比特率语音声码器，把话音压到几百到几千比特每秒；FreeDV 与 M17 共用，是两者「开源数字语音」的技术基座。",
  ),
  (
    "ARQ",
    "自动重传请求：接收方校验发现错误就要求重发，直到完整收到。邮件、文件这类「一个比特都不能错」的传输靠它保证完整。",
  ),
];

/// 模式对比（模式 / 类型与带宽 / 开源与用途）。
pub const MODERN_DIGITAL_TABLE: &[(&str, &str, &str)] = &[
  (
    "JS8Call",
    "数据 · 约 50 Hz",
    "开源；弱信号键盘聊天、消息转发，应急 NBEMS。",
  ),
  (
    "FreeDV",
    "数字语音 · 约 1.1 kHz",
    "开源（Codec2）；HF 窄带数字话音。",
  ),
  (
    "VARA",
    "数据 · 约 500 Hz / 2.3 kHz",
    "闭源（免费，仅 Windows）；Winlink 邮件、文件，自适应速率。",
  ),
  (
    "ARDOP",
    "数据 · 约 500 Hz / 1.6 kHz",
    "开源；Winlink 邮件，可替代 PACTOR。",
  ),
  (
    "M17",
    "数字语音 / 数据 · 约 9 kHz",
    "开源（Codec2）；VHF/UHF 数字语音，替代 DMR / C4FM。",
  ),
];

/// 要点。
pub const MODERN_DIGITAL_TIPS: &[&str] = &[
  "它们不互通：同为数字语音的 FreeDV 与 M17、同为邮件的 VARA 与 ARDOP，都只能和同模式的台站通信。",
  "开源与闭源的差别：FreeDV / M17 / ARDOP / JS8Call 开源、可审计；VARA 闭源但免费、目前只有 Windows。",
  "应急通信两条线：JS8Call 弱信号组网聊天，Winlink（VARA / ARDOP）收发邮件。",
  "数字语音按频段选：HF 用 FreeDV，VHF/UHF 用 M17（或各厂家的 DMR / C4FM）。",
  "选哪个先看对端用什么：这些模式都是「两端得一致」，不是通用通话模式。",
];

/// 带宽共用对数轴的最小频率（Hz）。
pub const BANDWIDTH_MIN_HZ: u32 = 50;

/// 带宽共用对数轴的最大频率（Hz）。
pub const BANDWIDTH_MAX_HZ: u32 = 20_000;

/// 带宽轴上的一个刻度。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct BandwidthTick {
  pub hz: u32,
  pub label: &'static str,
  /// 主刻度（长刻线、始终显示标签）。
  pub major: bool,
  /// 次要刻度（窄屏只留刻线、隐藏标签）。
  pub minor: bool,
}

/// 带宽轴刻度（50Hz–20kHz 对数轴）；标签只放数字与单位缩写。
pub const BANDWIDTH_TICKS: &[BandwidthTick] = &[
  BandwidthTick {
    hz: 50,
    label: "50Hz",
    major: true,
    minor: false,
  },
  BandwidthTick {
    hz: 100,
    label: "100",
    major: false,
    minor: true,
  },
  BandwidthTick {
    hz: 300,
    label: "300",
    major: false,
    minor: true,
  },
  BandwidthTick {
    hz: 500,
    label: "500",
    major: true,
    minor: false,
  },
  BandwidthTick {
    hz: 1_000,
    label: "1k",
    major: true,
    minor: false,
  },
  BandwidthTick {
    hz: 2_000,
    label: "2k",
    major: false,
    minor: true,
  },
  BandwidthTick {
    hz: 5_000,
    label: "5k",
    major: true,
    minor: false,
  },
  BandwidthTick {
    hz: 10_000,
    label: "10k",
    major: true,
    minor: false,
  },
  BandwidthTick {
    hz: 20_000,
    label: "20k",
    major: true,
    minor: false,
  },
];

/// 频率在 50Hz–20kHz 对数轴上的百分比位置（0–100）；轴外频率取最近的端点。
pub fn bandwidth_pos(hz: u32) -> f64 {
  crate::bandwidth::log_position(hz, BANDWIDTH_MIN_HZ, BANDWIDTH_MAX_HZ)
}

/// 解析「类型与带宽」里 `·` 之后的单档带宽（`约 50 Hz` / `约 2.3 kHz`）。
fn parse_bandwidth_part(part: &str) -> Option<u32> {
  let part = part.trim();
  let part = part.strip_prefix('约').map_or(part, str::trim_start);
  let split = part.find(|c: char| c.is_ascii_alphabetic())?;
  let (number, unit) = part.split_at(split);
  crate::bandwidth::parse_hz(number, unit, BANDWIDTH_MIN_HZ, BANDWIDTH_MAX_HZ)
}

/// 把「类型与带宽」原文解析成轴上的频率标记（Hz）。
///
/// 只为呈现派生：单值（`数据 · 约 50 Hz`）返回一个点，双档（`数据 · 约 500 Hz / 2.3 kHz`）
/// 返回两个点。任一部分无效、越界或缺少单位时返回空表，只显示原文。
pub fn bandwidth_marks(type_bw: &str) -> Vec<u32> {
  let Some((_, tail)) = type_bw.split_once('·') else {
    return Vec::new();
  };
  tail
    .split('/')
    .map(parse_bandwidth_part)
    .collect::<Option<Vec<_>>>()
    .unwrap_or_default()
}

/// 模式类型（取「类型与带宽」首段）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ModeKind {
  Data,
  Voice,
  Mixed,
}

/// 模式在模式台上的用途泳道（M17 双用途归入语音路）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ModeGroup {
  Data,
  Voice,
}

/// 从「类型与带宽」首段判定模式类型。
pub fn mode_kind(type_bw: &str) -> ModeKind {
  let head = type_bw.split('·').next().unwrap_or("").trim();
  match (head.contains("语音"), head.contains("数据")) {
    (true, true) => ModeKind::Mixed,
    (true, false) => ModeKind::Voice,
    _ => ModeKind::Data,
  }
}

/// 从「类型与带宽」判定模式所属用途泳道：数据路只收纯数据模式，其余归语音路。
pub fn mode_group(type_bw: &str) -> ModeGroup {
  match mode_kind(type_bw) {
    ModeKind::Data => ModeGroup::Data,
    ModeKind::Voice | ModeKind::Mixed => ModeGroup::Voice,
  }
}

/// 总览、模式卡和连续编号共用同一顺序。
pub const LANE_ORDER: [ModeGroup; 2] = [ModeGroup::Data, ModeGroup::Voice];

/// 泳道内保留模式表原顺序，返回原表下标以便取用整行原文。
pub fn lane_rows(group: ModeGroup) -> impl Iterator<Item = usize> {
  MODERN_DIGITAL_TABLE
    .iter()
    .enumerate()
    .filter(move |(_, row)| mode_group(row.1) == group)
    .map(|(index, _)| index)
}

/// 按前面各路的实际行数接续编号，不写死语音路的起始序号。
pub fn lane_offset(group: ModeGroup) -> usize {
  LANE_ORDER
    .into_iter()
    .take_while(|&previous| previous != group)
    .map(|previous| lane_rows(previous).count())
    .sum()
}

/// 分组不改变模式的双用途属性，供泳道脚注列出原名。
pub fn mixed_mode_names(group: ModeGroup) -> Vec<&'static str> {
  lane_rows(group)
    .filter_map(|index| {
      let (name, type_bw, _) = MODERN_DIGITAL_TABLE[index];
      (mode_kind(type_bw) == ModeKind::Mixed).then_some(name)
    })
    .collect()
}

/// 许可状态（取「开源与用途」首段）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum LicenseKind {
  Open,
  ClosedFree,
}

/// 一条模式的许可概要：开源 / 闭源免费，以及闭源时的平台约束。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct LicenseProfile {
  pub kind: LicenseKind,
  pub platform: Option<&'static str>,
}

/// 从「开源与用途」原文派生许可徽标与平台微标签。
pub fn license_profile(use_text: &str) -> LicenseProfile {
  let text = use_text.trim_start();
  if text.starts_with("闭源") {
    let platform = text.contains("Windows").then_some("Windows");
    LicenseProfile {
      kind: LicenseKind::ClosedFree,
      platform,
    }
  } else {
    LicenseProfile {
      kind: LicenseKind::Open,
      platform: None,
    }
  }
}

/// 按模式名取概念说明（模式名与核心概念同名）。
pub fn concept_desc(name: &str) -> Option<&'static str> {
  MODERN_DIGITAL_CONCEPTS
    .iter()
    .find(|(term, _)| *term == name)
    .map(|(_, desc)| *desc)
}

/// 共用底座：不属于 5 个模式的两条核心概念（Codec2 声码器、ARQ）。
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Foundation {
  pub name: &'static str,
  pub desc: &'static str,
  /// 概念原文里提到该底座的模式名（保持原表顺序）。
  pub feeds: Vec<&'static str>,
}

/// 从核心概念与模式表派生两条共用底座及其供给关系。
///
/// 底座 = 名称不在模式表第一列里的概念；供给关系 = 模式概念原文里出现底座名称。
/// 不新增数据字段，JS8Call 基于 FT8 信号结构，不会被划到任何一条底座下。
pub fn foundations() -> Vec<Foundation> {
  MODERN_DIGITAL_CONCEPTS
    .iter()
    .filter(|(name, _)| !MODERN_DIGITAL_TABLE.iter().any(|(mode, _, _)| mode == name))
    .map(|&(name, desc)| {
      let feeds = MODERN_DIGITAL_TABLE
        .iter()
        .filter(|(mode, _, _)| concept_desc(mode).is_some_and(|text| text.contains(name)))
        .map(|(mode, _, _)| *mode)
        .collect();
      Foundation { name, desc, feeds }
    })
    .collect()
}

/// 同一个模式即使依赖多个底座也只计一次。
pub fn fed_mode_count(found: &[Foundation]) -> usize {
  found
    .iter()
    .flat_map(|foundation| foundation.feeds.iter().copied())
    .collect::<BTreeSet<_>>()
    .len()
}

/// 译文可能调换专名和通名的位置，优先取含数字的专名，再取含大写字母的词元。
pub fn foundation_short(name: &str) -> &str {
  let tokens = name
    .split_whitespace()
    .filter(|token| token.chars().all(|c| c.is_ascii_alphanumeric() || c == '-'));
  tokens
    .min_by_key(|token| {
      if token.bytes().any(|b| b.is_ascii_digit()) {
        0
      } else if token.bytes().any(|b| b.is_ascii_uppercase()) {
        1
      } else {
        2
      }
    })
    .unwrap_or(name)
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn modern_digital_tables_populated() {
    assert_eq!(MODERN_DIGITAL_CONCEPTS.len(), 7);
    assert_eq!(MODERN_DIGITAL_TABLE.len(), 5);
    assert_eq!(MODERN_DIGITAL_TIPS.len(), 5);
    for (name, desc) in MODERN_DIGITAL_CONCEPTS {
      assert!(!name.is_empty());
      assert!(!desc.is_empty());
    }
    for (name, type_bw, use_text) in MODERN_DIGITAL_TABLE {
      assert!(!name.is_empty());
      assert!(!type_bw.is_empty());
      assert!(!use_text.is_empty());
    }
  }

  #[test]
  fn bandwidth_marks_match_the_source_strings() {
    let marks: Vec<_> = MODERN_DIGITAL_TABLE
      .iter()
      .map(|(_, type_bw, _)| bandwidth_marks(type_bw))
      .collect();
    assert_eq!(
      marks,
      vec![
        vec![50],
        vec![1_100],
        vec![500, 2_300],
        vec![500, 1_600],
        vec![9_000],
      ]
    );
    assert_eq!(bandwidth_marks("数据 · 约2.5kHz"), vec![2_500]);
    assert_eq!(bandwidth_marks("数据 · 500 Hz / 1.6 KHZ"), vec![500, 1_600]);
  }

  #[test]
  fn bandwidth_marks_require_complete_in_axis_readings() {
    for invalid in [
      "",
      "数据",
      "数据 · 约 50",
      "数据 · 约 50 MHz",
      "数据 · 约 0 Hz",
      "数据 · 约 49 Hz",
      "数据 · 约 20.001 kHz",
      "数据 · 约 0.5 / 1.6 kHz",
      "数据 · 约 500–1600 Hz",
      "数据 · 约 500 Hz / 1.6",
      "数据 · 约 500 Hz / 2..3 kHz",
      "数据 · 约 500 Hz / ? kHz",
      "数据 · 约 500 Hz / 20.5 kHz",
      "数据 · 约 -1 kHz",
      "数据 · 约 kHz",
    ] {
      assert!(bandwidth_marks(invalid).is_empty(), "{invalid}");
    }
  }

  #[test]
  fn bandwidth_axis_stops_at_both_ends() {
    assert_eq!(bandwidth_pos(0), 0.0);
    assert_eq!(bandwidth_pos(49), 0.0);
    assert_eq!(bandwidth_pos(u32::MAX), 100.0);
  }

  #[test]
  fn bandwidth_axis_positions_match_the_design_board() {
    for (hz, expected) in [
      (50, 0.0),
      (100, 11.57),
      (300, 29.91),
      (500, 38.43),
      (1_000, 50.0),
      (1_100, 51.59),
      (1_600, 57.84),
      (2_000, 61.57),
      (2_300, 63.90),
      (5_000, 76.86),
      (9_000, 86.67),
      (10_000, 88.43),
      (20_000, 100.0),
    ] {
      assert!(
        (bandwidth_pos(hz) - expected).abs() < 0.05,
        "{hz} Hz → {}",
        bandwidth_pos(hz)
      );
    }
    assert_eq!(BANDWIDTH_TICKS.len(), 9);
    let labels: Vec<_> = BANDWIDTH_TICKS.iter().map(|t| t.label).collect();
    assert_eq!(
      labels,
      vec!["50Hz", "100", "300", "500", "1k", "2k", "5k", "10k", "20k"]
    );
    let majors: Vec<_> = BANDWIDTH_TICKS.iter().map(|t| t.major).collect();
    assert_eq!(
      majors,
      vec![true, false, false, true, true, false, true, true, true]
    );
    let minors: Vec<_> = BANDWIDTH_TICKS.iter().map(|t| t.minor).collect();
    assert_eq!(
      minors,
      vec![false, true, true, false, false, true, false, false, false]
    );
  }

  #[test]
  fn mode_kinds_and_lanes_follow_the_type_text() {
    let kinds: Vec<_> = MODERN_DIGITAL_TABLE
      .iter()
      .map(|(_, type_bw, _)| mode_kind(type_bw))
      .collect();
    assert_eq!(
      kinds,
      vec![
        ModeKind::Data,
        ModeKind::Voice,
        ModeKind::Data,
        ModeKind::Data,
        ModeKind::Mixed,
      ]
    );
    let groups: Vec<_> = MODERN_DIGITAL_TABLE
      .iter()
      .map(|(_, type_bw, _)| mode_group(type_bw))
      .collect();
    assert_eq!(
      groups,
      vec![
        ModeGroup::Data,
        ModeGroup::Voice,
        ModeGroup::Data,
        ModeGroup::Data,
        ModeGroup::Voice,
      ]
    );
  }

  #[test]
  fn lanes_keep_source_order_and_continue_numbering() {
    assert_eq!(LANE_ORDER, [ModeGroup::Data, ModeGroup::Voice]);
    assert_eq!(lane_rows(ModeGroup::Data).collect::<Vec<_>>(), [0, 2, 3]);
    assert_eq!(lane_rows(ModeGroup::Voice).collect::<Vec<_>>(), [1, 4]);
    assert_eq!(lane_offset(ModeGroup::Data), 0);
    assert_eq!(lane_offset(ModeGroup::Voice), 3);
    assert!(mixed_mode_names(ModeGroup::Data).is_empty());
    assert_eq!(mixed_mode_names(ModeGroup::Voice), ["M17"]);
  }

  #[test]
  fn foundation_short_names_survive_every_locale() {
    for localized in ["Codec2 声码器", "Codec2 vocoder", "Vocoder Codec2"] {
      assert_eq!(foundation_short(localized), "Codec2");
    }
    assert_eq!(foundation_short("ARQ"), "ARQ");
    assert_eq!(foundation_short("自动重传请求"), "自动重传请求");
  }

  #[test]
  fn fed_mode_count_deduplicates_shared_modes() {
    let mut found = foundations();
    assert_eq!(fed_mode_count(&found), 4);
    found[1].feeds.push("M17");
    assert_eq!(fed_mode_count(&found), 4);
  }

  #[test]
  fn license_profiles_follow_the_use_text() {
    let profiles: Vec<_> = MODERN_DIGITAL_TABLE
      .iter()
      .map(|(_, _, use_text)| license_profile(use_text))
      .collect();
    assert_eq!(profiles[0].kind, LicenseKind::Open);
    assert_eq!(profiles[1].kind, LicenseKind::Open);
    assert_eq!(profiles[2].kind, LicenseKind::ClosedFree);
    assert_eq!(profiles[2].platform, Some("Windows"));
    assert_eq!(profiles[3].kind, LicenseKind::Open);
    assert_eq!(profiles[4].kind, LicenseKind::Open);
    assert!(profiles[0].platform.is_none());
    assert_eq!(
      profiles
        .iter()
        .filter(|profile| profile.kind == LicenseKind::Open)
        .count(),
      4
    );
    assert_eq!(
      profiles
        .iter()
        .filter(|profile| profile.kind == LicenseKind::ClosedFree)
        .count(),
      1
    );
  }

  #[test]
  fn foundations_derive_from_concepts_and_feeds() {
    let found = foundations();
    assert_eq!(found.len(), 2);
    assert_eq!(found[0].name, "Codec2 声码器");
    assert_eq!(found[0].feeds, vec!["FreeDV", "M17"]);
    assert!(found[0].desc.contains("低比特率语音声码器"));
    assert_eq!(found[1].name, "ARQ");
    assert_eq!(found[1].feeds, vec!["VARA", "ARDOP"]);
    assert!(found[1].desc.contains("自动重传请求"));

    for (name, _, _) in MODERN_DIGITAL_TABLE {
      assert!(concept_desc(name).is_some(), "{name}");
    }
    assert!(concept_desc("不存在的模式").is_none());
    assert!(found[1].feeds.iter().all(|mode| *mode != "JS8Call"));
  }
}
