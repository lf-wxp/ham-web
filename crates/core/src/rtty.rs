//! RTTY 与 PSK31：传统数据模式的操作与常用频率。
//!
//! 页面层要用的派生值也放在这里：每条模式的族 / 波特 / 轨道形状、0–70 波特速度尺，
//! 以及从频率用途原文里提取的波段徽标与「中国」括注。它们都不改写三组原文。

/// 模式要点。
pub const RTTY_MODES: &[(&str, &str, &str)] = &[
  ("RTTY", "无线电传", "45.45 波特、170Hz 频移，竞赛主力模式。"),
  ("PSK31", "相移键控", "31.25 波特窄带，适合弱信号键盘聊天。"),
  ("PSK63", "高速相移键控", "62.5 波特，竞赛时速度翻倍。"),
  (
    "JT65",
    "弱信号",
    "1 分钟一个周期，用于 EME 与小功率远距离。",
  ),
  (
    "JS8Call",
    "弱信号聊天",
    "基于 FT8 信号结构，支持实时文字对话。",
  ),
];

/// 常用频率。
pub const RTTY_FREQS: &[(&str, &str)] = &[
  ("3.580 MHz", "80m RTTY。"),
  ("7.043 MHz", "40m RTTY（中国）。"),
  ("14.080 MHz", "20m RTTY。"),
  ("21.080 MHz", "15m RTTY。"),
  ("28.080 MHz", "10m RTTY。"),
];

/// 操作要点。
pub const RTTY_TIPS: &[&str] = &[
  "竞赛中 RTTY 常用「CQ TEST」加呼号，交换序号。",
  "控制音频驱动电平，避免过载导致信号失真。",
  "RTTY 用 FSK 或 AFSK，注意与收发信机选通配合。",
  "PSK31 功率无需太大，5–30W 足以稳定通联。",
];

/// 模式族：RTTY（电传）、PSK（相移键控）、弱信号（不走波特轴）。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum RttyFamily {
  Rtty,
  Psk,
  Weak,
}

impl RttyFamily {
  /// 与页面 `data-family` 一致的小写标识。
  #[must_use]
  pub const fn key(self) -> &'static str {
    match self {
      Self::Rtty => "rtty",
      Self::Psk => "psk",
      Self::Weak => "weak",
    }
  }
}

/// 模式轨道形状：键盘模式画在 0–70 波特速度尺上；弱信号只做定性轨道。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ModeShape {
  /// 速度尺定位块（`baud` 必有值）。
  BaudTrack,
  /// 周期虚线（JT65）。
  Cycle,
  /// 帧格条（JS8Call）。
  Frame,
}

/// 一条模式的呈现派生信息。
pub struct RttyModeMeta {
  pub family: RttyFamily,
  /// 键盘模式的波特值；弱信号模式为空，不进入速度尺。
  pub baud: Option<f64>,
  pub shape: ModeShape,
}

/// 与 `RTTY_MODES` 同序：RTTY → PSK31 → PSK63 → JT65 → JS8Call。
pub const RTTY_MODE_META: [RttyModeMeta; RTTY_MODES.len()] = [
  RttyModeMeta {
    family: RttyFamily::Rtty,
    baud: Some(45.45),
    shape: ModeShape::BaudTrack,
  },
  RttyModeMeta {
    family: RttyFamily::Psk,
    baud: Some(31.25),
    shape: ModeShape::BaudTrack,
  },
  RttyModeMeta {
    family: RttyFamily::Psk,
    baud: Some(62.5),
    shape: ModeShape::BaudTrack,
  },
  RttyModeMeta {
    family: RttyFamily::Weak,
    baud: None,
    shape: ModeShape::Cycle,
  },
  RttyModeMeta {
    family: RttyFamily::Weak,
    baud: None,
    shape: ModeShape::Frame,
  },
];

/// 第一条弱信号模式在 `RTTY_MODES` 中的下标（键盘流之后）。
pub const RTTY_WEAK_START: usize = 3;

/// 键盘模式速度尺的满量程（波特）。
pub const RTTY_SPEED_MAX: f64 = 70.0;

/// 速度尺刻度：（波特，是否主刻度）。
pub const RTTY_SPEED_TICKS: &[(f64, bool)] = &[
  (0.0, false),
  (31.25, true),
  (45.45, true),
  (62.5, true),
  (70.0, false),
];

/// 波特读数的本地化文本：整数不补小数；`decimal_comma` 为真时小数点写成逗号（西语）。
///
/// 速度尺刻度与键盘模式主读数共用，避免两处各自格式化出不同的小数写法。
#[must_use]
pub fn rt_baud_label(baud: f64, decimal_comma: bool) -> String {
  let text = format!("{baud}");
  if decimal_comma {
    text.replace('.', ",")
  } else {
    text
  }
}

/// 波特值在 0–70 波特线性轴上的百分比位置（轴与行轨道共用）。
#[must_use]
pub fn rt_speed_pct(baud: f64) -> f64 {
  baud / RTTY_SPEED_MAX * 100.0
}

/// 用途原文的波段前缀（`80m RTTY。` → `80m`）；取不到时返回空串。
#[must_use]
pub fn band_badge(usage: &str) -> &str {
  usage.split_whitespace().next().unwrap_or("")
}

/// 用途原文是否带「（中国）」括注。
#[must_use]
pub fn freq_is_china(usage: &str) -> bool {
  usage.contains("中国")
}

/// 频率读数去掉单位后的 MHz 数值（`3.580 MHz` → `3.580`）。
#[must_use]
pub fn freq_mhz(freq: &str) -> &str {
  freq.split_whitespace().next().unwrap_or(freq)
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn rtty_data_populated() {
    assert!(RTTY_MODES.len() >= 4);
    assert!(RTTY_FREQS.len() >= 4);
    assert!(!RTTY_TIPS.is_empty());
  }

  #[test]
  fn mode_meta_tracks_the_source_modes() {
    assert_eq!(RTTY_MODE_META.len(), RTTY_MODES.len());
    assert_eq!(
      RTTY_MODE_META.each_ref().map(|meta| meta.family),
      [
        RttyFamily::Rtty,
        RttyFamily::Psk,
        RttyFamily::Psk,
        RttyFamily::Weak,
        RttyFamily::Weak,
      ]
    );
    assert_eq!(
      RTTY_MODE_META.each_ref().map(|meta| meta.shape),
      [
        ModeShape::BaudTrack,
        ModeShape::BaudTrack,
        ModeShape::BaudTrack,
        ModeShape::Cycle,
        ModeShape::Frame,
      ]
    );
    // 键盘模式说明里必须出现同一个波特读数，弱信号的原文是定性轨道，而不是波特。
    for (index, meta) in RTTY_MODE_META.iter().enumerate() {
      let desc = RTTY_MODES[index].2;
      match meta.baud {
        Some(baud) => {
          assert_eq!(meta.shape, ModeShape::BaudTrack);
          assert!(
            desc.contains(&format!("{baud} 波特")),
            "{} 的说明缺少波特读数 {baud}",
            RTTY_MODES[index].0
          );
        }
        None => {
          assert_ne!(meta.shape, ModeShape::BaudTrack);
          assert!(
            !desc.contains("波特"),
            "{} 不应有波特读数",
            RTTY_MODES[index].0
          );
        }
      }
    }
    assert!(RTTY_MODES[3].2.contains("1 分钟"));
    assert!(RTTY_MODES[4].2.contains("FT8 信号结构"));

    let keyboard = RTTY_MODE_META
      .iter()
      .take_while(|meta| meta.baud.is_some())
      .count();
    assert_eq!(keyboard, RTTY_WEAK_START);
    assert!(
      RTTY_MODE_META[keyboard..]
        .iter()
        .all(|meta| meta.baud.is_none())
    );
  }

  #[test]
  fn speed_scale_maps_keyboard_modes_and_ticks() {
    let pcts: Vec<f64> = RTTY_MODE_META
      .iter()
      .filter_map(|meta| meta.baud)
      .map(rt_speed_pct)
      .collect();
    assert_eq!(pcts.len(), 3);
    for (actual, expected) in pcts.iter().zip([64.928_571, 44.642_857, 89.285_714]) {
      assert!((actual - expected).abs() < 1e-5, "{actual} != {expected}");
    }
    assert_eq!(
      RTTY_SPEED_TICKS
        .iter()
        .map(|&(_, major)| major)
        .collect::<Vec<_>>(),
      [false, true, true, true, false]
    );
    assert_eq!(
      RTTY_SPEED_TICKS
        .iter()
        .map(|&(baud, _)| rt_baud_label(baud, false))
        .collect::<Vec<_>>(),
      ["0", "31.25", "45.45", "62.5", "70"]
    );
    // 西语界面用逗号小数，整数刻度不补小数位。
    assert_eq!(
      RTTY_SPEED_TICKS
        .iter()
        .map(|&(baud, _)| rt_baud_label(baud, true))
        .collect::<Vec<_>>(),
      ["0", "31,25", "45,45", "62,5", "70"]
    );
    // 刻度严格递增，且首尾正好落在 0–70 满量程上。
    assert_eq!(RTTY_SPEED_TICKS.first().map(|&(baud, _)| baud), Some(0.0));
    assert_eq!(
      RTTY_SPEED_TICKS.last().map(|&(baud, _)| baud),
      Some(RTTY_SPEED_MAX)
    );
    for pair in RTTY_SPEED_TICKS.windows(2) {
      assert!(pair[0].0 < pair[1].0);
    }
  }

  #[test]
  fn frequencies_derive_band_china_flag_and_mhz() {
    let bands: Vec<&str> = RTTY_FREQS.iter().map(|(_, u)| band_badge(u)).collect();
    assert_eq!(bands, ["80m", "40m", "20m", "15m", "10m"]);
    let china: Vec<bool> = RTTY_FREQS
      .iter()
      .map(|(_, usage)| freq_is_china(usage))
      .collect();
    assert_eq!(china, [false, true, false, false, false]);
    let mhz: Vec<&str> = RTTY_FREQS.iter().map(|(f, _)| freq_mhz(f)).collect();
    assert_eq!(mhz, ["3.580", "7.043", "14.080", "21.080", "28.080"]);
    for pair in mhz.windows(2) {
      assert!(pair[0].parse::<f64>().unwrap() < pair[1].parse::<f64>().unwrap());
    }
    assert_eq!(band_badge(""), "");
    assert!(!freq_is_china("20m RTTY。"));
  }
}
