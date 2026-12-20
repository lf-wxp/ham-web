//! FT8 / FT4 弱信号数字模式：WSJT-X 操作、标准频率与通联流程。
//!
//! 页面层要用的派生值也放在这里：四条概念的呈现形态（模式盘 / 前置卡、音梳根数）、
//! 四条要点的操作域，以及从频率用途原文里提取的波段徽标与 VHF 判定。
//! 它们都不改写三组原文。

use crate::text::first_token;

/// 核心概念。
pub const FT8_CONCEPTS: &[(&str, &str)] = &[
  (
    "FT8",
    "弱信号数字模式，15 秒周期，约 50Hz 带宽，8-FSK、音间隔 6.25Hz、77 比特消息。常见通联功率为 5–100W；几瓦即可完成远距离通联，mW 级只在极好传播 + 大天线 + 大批接收站的信标类场景才成立。",
  ),
  ("FT4", "FT8 的 7.5 秒快速版，适合比赛与快速交换。"),
  (
    "时间同步",
    "收发周期严格对齐 UTC，需用 NTP 同步时间；建议控制在 1 秒以内，超过约 2 秒基本解不出。",
  ),
  (
    "WSJT-X / JTDX",
    "最常用的 FT8/FT4 收发软件，连接电台声卡与 CAT 控制。",
  ),
];

/// 标准频率（使用 USB 模式）。
pub const FT8_FREQS: &[(&str, &str)] = &[
  ("1.840 MHz", "160m FT8"),
  ("3.573 MHz", "80m FT8"),
  ("7.074 MHz", "40m FT8"),
  ("10.136 MHz", "30m FT8"),
  ("14.074 MHz", "20m FT8"),
  ("18.100 MHz", "17m FT8"),
  ("21.074 MHz", "15m FT8"),
  ("24.915 MHz", "12m FT8"),
  ("28.074 MHz", "10m FT8"),
  ("50.313 MHz", "6m FT8"),
  ("144.174 MHz", "2m FT8"),
];

/// 操作要点。
pub const FT8_TIPS: &[&str] = &[
  "使用 USB 模式（即使频率在 10MHz 以下），软件通过音频实现收发。",
  "控制 ALC 不动作、不过载，保持信号干净。",
  "完整序列：CQ → 应答 → 信号报告 → RRR/73，由软件自动完成。",
  "日志自动记录，可导出 ADIF 与 LoTW 同步。",
];

/// 四条概念的呈现形态：FT8 / FT4 是模式盘（带音梳示意），时间同步 / 软件是前置卡。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Ft8PlateKind {
  Ft8,
  Ft4,
  Time,
  Software,
}

impl Ft8PlateKind {
  /// 与页面 `data-mode` 一致的小写标识。
  #[must_use]
  pub const fn key(self) -> &'static str {
    match self {
      Self::Ft8 => "ft8",
      Self::Ft4 => "ft4",
      Self::Time => "time",
      Self::Software => "software",
    }
  }

  /// 是否是一张模式盘（而不是前置卡）。
  #[must_use]
  pub const fn is_mode(self) -> bool {
    matches!(self, Self::Ft8 | Self::Ft4)
  }
}

/// 一条概念的呈现派生信息。
pub struct Ft8PlateMeta {
  pub kind: Ft8PlateKind,
  /// 模式盘音梳的根数（FT8 8 音、FT4 4 音）；前置卡为空。
  pub tones: Option<usize>,
  /// 音梳里高亮的那一根（零起，只示意，不是频谱峰值）。
  pub hit: Option<usize>,
}

/// 与 `FT8_CONCEPTS` 同序：FT8 → FT4 → 时间同步 → WSJT-X / JTDX。
pub const FT8_PLATE_META: [Ft8PlateMeta; FT8_CONCEPTS.len()] = [
  Ft8PlateMeta {
    kind: Ft8PlateKind::Ft8,
    tones: Some(8),
    hit: Some(3),
  },
  Ft8PlateMeta {
    kind: Ft8PlateKind::Ft4,
    tones: Some(4),
    hit: Some(1),
  },
  Ft8PlateMeta {
    kind: Ft8PlateKind::Time,
    tones: None,
    hit: None,
  },
  Ft8PlateMeta {
    kind: Ft8PlateKind::Software,
    tones: None,
    hit: None,
  },
];

/// 操作要点的操作域：模式 / 电平 / 序列 / 日志。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Ft8TipDomain {
  Mode,
  Level,
  Sequence,
  Log,
}

impl Ft8TipDomain {
  /// 与页面 `data-domain` 一致的小写标识。
  #[must_use]
  pub const fn key(self) -> &'static str {
    match self {
      Self::Mode => "mode",
      Self::Level => "level",
      Self::Sequence => "sequence",
      Self::Log => "log",
    }
  }
}

/// 与 `FT8_TIPS` 同序：模式 → 电平 → 序列 → 日志。
pub const FT8_TIP_DOMAINS: [Ft8TipDomain; FT8_TIPS.len()] = [
  Ft8TipDomain::Mode,
  Ft8TipDomain::Level,
  Ft8TipDomain::Sequence,
  Ft8TipDomain::Log,
];

/// 用途原文的波段前缀（`160m FT8` → `160m`）；取不到时返回空串。
#[must_use]
pub fn band_badge(usage: &str) -> &str {
  first_token(usage)
}

/// 频率读数去掉单位后的 MHz 数值（`144.174 MHz` → `144.174`）。
#[must_use]
pub fn freq_mhz(freq: &str) -> &str {
  first_token(freq)
}

/// 频率读数是否落在 VHF（30–300 MHz）：6m / 2m 两个频点用紫色标记。
#[must_use]
pub fn freq_is_vhf(freq: &str) -> bool {
  freq_mhz(freq)
    .parse::<f64>()
    .is_ok_and(|mhz| (30.0..300.0).contains(&mhz))
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn ft8_data_populated() {
    assert!(!FT8_CONCEPTS.is_empty());
    assert!(FT8_FREQS.len() >= 6);
    assert!(!FT8_TIPS.is_empty());
  }

  #[test]
  fn plate_meta_tracks_the_source_concepts() {
    assert_eq!(FT8_PLATE_META.len(), FT8_CONCEPTS.len());
    assert_eq!(
      FT8_PLATE_META.each_ref().map(|meta| meta.kind),
      [
        Ft8PlateKind::Ft8,
        Ft8PlateKind::Ft4,
        Ft8PlateKind::Time,
        Ft8PlateKind::Software,
      ]
    );
    assert_eq!(
      FT8_PLATE_META.each_ref().map(|meta| meta.kind.key()),
      ["ft8", "ft4", "time", "software"]
    );
    assert_eq!(
      FT8_PLATE_META.each_ref().map(|meta| meta.kind.is_mode()),
      [true, true, false, false]
    );
    // 音梳只给两张模式盘：根数与高亮下标都在根数范围内。
    for (index, meta) in FT8_PLATE_META.iter().enumerate() {
      match (meta.tones, meta.hit) {
        (Some(tones), Some(hit)) => {
          assert!(FT8_PLATE_META[index].kind.is_mode());
          assert!(tones > 0 && hit < tones, "{tones} / {hit}");
        }
        (None, None) => assert!(!FT8_PLATE_META[index].kind.is_mode()),
        other => panic!("音数与高亮必须成对出现：{other:?}"),
      }
    }
    assert_eq!(
      FT8_PLATE_META
        .iter()
        .filter_map(|meta| meta.tones)
        .collect::<Vec<_>>(),
      [8, 4]
    );
    assert!(FT8_CONCEPTS[0].1.contains("8-FSK"));
  }

  #[test]
  fn tip_domains_track_the_source_tips() {
    assert_eq!(FT8_TIP_DOMAINS.len(), FT8_TIPS.len());
    assert_eq!(
      FT8_TIP_DOMAINS.each_ref().map(|domain| domain.key()),
      ["mode", "level", "sequence", "log"]
    );
    assert_eq!(
      FT8_TIP_DOMAINS.map(Ft8TipDomain::key),
      ["mode", "level", "sequence", "log"]
    );
  }

  #[test]
  fn frequencies_derive_band_badges_mhz_and_vhf_flags() {
    let bands: Vec<&str> = FT8_FREQS
      .iter()
      .map(|(_, usage)| band_badge(usage))
      .collect();
    assert_eq!(
      bands,
      [
        "160m", "80m", "40m", "30m", "20m", "17m", "15m", "12m", "10m", "6m", "2m"
      ]
    );
    let vhf: Vec<bool> = FT8_FREQS
      .iter()
      .map(|(freq, _)| freq_is_vhf(freq))
      .collect();
    assert_eq!(
      vhf,
      [
        false, false, false, false, false, false, false, false, false, true, true
      ]
    );
    let mhz: Vec<&str> = FT8_FREQS.iter().map(|(freq, _)| freq_mhz(freq)).collect();
    assert_eq!(
      mhz,
      [
        "1.840", "3.573", "7.074", "10.136", "14.074", "18.100", "21.074", "24.915", "28.074",
        "50.313", "144.174"
      ]
    );
    for pair in mhz.windows(2) {
      assert!(pair[0].parse::<f64>().unwrap() < pair[1].parse::<f64>().unwrap());
    }
    assert_eq!(band_badge(""), "");
    assert_eq!(freq_mhz(""), "");
    assert!(!freq_is_vhf("not a frequency"));
  }
}
