//! 模拟通信模式：CW、SSB、AM、FM 等传统话音与电报模式速查。

/// 一种模拟模式。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct AnalogMode {
  pub name: &'static str,
  pub abbr: &'static str,
  /// ITU 发射类别标识。
  pub emission: &'static str,
  /// 典型带宽。
  pub bandwidth: &'static str,
  /// 简述。
  pub desc: &'static str,
  /// 特点 / 优点。
  pub pros: &'static str,
  /// 典型用途。
  pub usage: &'static str,
}

/// 常见模拟模式。
pub const ANALOG_MODES: &[AnalogMode] = &[
  AnalogMode {
    name: "等幅电报",
    abbr: "CW",
    emission: "A1A",
    bandwidth: "100–300 Hz",
    desc: "键控载波通断，用莫尔斯电码通信。",
    pros: "带宽极窄、能量集中，弱信号下仍可抄收，穿透力强。",
    usage: "远距离 DX、弱信号、应急通信",
  },
  AnalogMode {
    name: "单边带",
    abbr: "SSB",
    emission: "J3E",
    bandwidth: "约 2.7 kHz",
    desc: "抑制载波与一个边带，只传一个边带（USB / LSB）。",
    pros: "功率利用率高，典型话音（单边带）条件下约为 AM 的 4 倍（经验值，随调制深度变化）。",
    usage: "HF 话音通信主力",
  },
  AnalogMode {
    name: "双边带调幅",
    abbr: "AM",
    emission: "A3E",
    bandwidth: "约 6 kHz",
    desc: "载波加两个边带，设备简单。",
    pros: "音质好、解调简单。",
    usage: "广播、航空、部分业余通信",
  },
  AnalogMode {
    name: "调频",
    abbr: "FM",
    emission: "F3E",
    bandwidth: "12.5 / 25 kHz",
    desc: "频率调制，抗干扰能力强。",
    pros: "音质好、有捕获效应，强信号压制弱信号。",
    usage: "VHF/UHF 本地、中继台",
  },
  AnalogMode {
    name: "慢扫描电视",
    abbr: "SSTV",
    emission: "F3F",
    bandwidth: "约 2.5 kHz",
    desc: "用语音信道传输静止图像。",
    pros: "可在 SSB 带宽内传图。",
    usage: "图像传输、通联奖状",
  },
];

/// USB / LSB 边带选择惯例。
pub const SIDEBAND_RULES: &[&str] = &[
  "10 MHz 以下（80m、40m 等）惯例使用 LSB（下边带）。",
  "10 MHz 以上（20m、15m、10m 等）惯例使用 USB（上边带）。",
  "VHF/UHF 及 60m、30m 等特殊波段统一使用 USB。",
  "边带约定只针对话音类模式。CW 无上下边带之分，工作在载波频率附近（靠音频差拍听音调）；数据模式不能一概说「不使用边带约定」—— FT8 / FT4 / JS8 / WSPR 等 WSJT-X 系模式各波段统一用 USB，10MHz 以下也不例外；PSK31 多数软件默认 USB，但 40m 及以下仍有 LSB 惯例；SSTV / RTTY 等仍按所在波段的 LSB / USB 惯例。",
];

/// 模拟与数字模式对比。
pub const ANALOG_VS_DIGITAL: &[(&str, &str)] = &[
  (
    "模拟模式",
    "连续波形承载信息，设备简单、话音自然，但抗噪声相对弱。",
  ),
  (
    "数字模式",
    "离散编码，弱信号解码能力强、带宽窄，适合数据与远距离。",
  ),
];

/// 带宽共用对数轴的最小频率（Hz）。
pub const BANDWIDTH_MIN_HZ: u32 = 100;

/// 带宽共用对数轴的最大频率（Hz）。
pub const BANDWIDTH_MAX_HZ: u32 = 30_000;

/// 带宽轴上的一个刻度。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct BandwidthTick {
  pub hz: u32,
  pub label: &'static str,
  pub major: bool,
}

/// 带宽轴刻度（100Hz–30kHz 对数轴）；标签只放数字与单位缩写。
pub const BANDWIDTH_TICKS: &[BandwidthTick] = &[
  BandwidthTick {
    hz: 100,
    label: "100Hz",
    major: true,
  },
  BandwidthTick {
    hz: 300,
    label: "300",
    major: false,
  },
  BandwidthTick {
    hz: 1_000,
    label: "1k",
    major: true,
  },
  BandwidthTick {
    hz: 3_000,
    label: "3k",
    major: false,
  },
  BandwidthTick {
    hz: 10_000,
    label: "10k",
    major: true,
  },
  BandwidthTick {
    hz: 30_000,
    label: "30k",
    major: true,
  },
];

/// 一条带宽在共用对数轴上的画法：范围画横条，典型值画刻度（可有多个）。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum BandwidthMark {
  /// 带宽范围（含两端，单位 Hz）。
  Span { from: u32, to: u32 },
  /// 典型带宽值（单位 Hz）。
  Point(u32),
}

/// 把 `bandwidth` 原文解析成轴上的标记。
///
/// 只为呈现派生：范围（`100–300 Hz`）画成横条，典型值（`约 2.7 kHz`）画成刻度，
/// 双档（`12.5 / 25 kHz`）画成两个刻度。整条共用末尾的 Hz 或 kHz 单位；
/// 任一部分无效、越界或范围不递增时只显示原文，不把残缺的范围误画成单点。
pub fn bandwidth_marks(bandwidth: &str) -> Vec<BandwidthMark> {
  let input = bandwidth.trim();
  let values = input.trim_end_matches(|c: char| c.is_ascii_alphabetic());
  let unit = &input[values.len()..];
  let scale = if unit.eq_ignore_ascii_case("kHz") {
    1_000.0
  } else if unit.eq_ignore_ascii_case("Hz") {
    1.0
  } else {
    return Vec::new();
  };
  let parse_hz = |part: &str| {
    let number = part.trim();
    if !number.bytes().all(|b| b.is_ascii_digit() || b == b'.')
      || number.starts_with('.')
      || number.ends_with('.')
    {
      return None;
    }
    let hz = number.parse::<f64>().ok()? * scale;
    // 先判界再取整，不能让 99.9 Hz 变成轴上的合法读数。
    (f64::from(BANDWIDTH_MIN_HZ)..=f64::from(BANDWIDTH_MAX_HZ))
      .contains(&hz)
      .then(|| hz.round() as u32)
  };
  let values = values.strip_prefix('约').unwrap_or(values);
  if let Some((left, right)) = values.split_once(['–', '—', '-']) {
    return match (parse_hz(left), parse_hz(right)) {
      (Some(from), Some(to)) if from < to => vec![BandwidthMark::Span { from, to }],
      _ => Vec::new(),
    };
  }
  values
    .split('/')
    .map(|part| parse_hz(part).map(BandwidthMark::Point))
    .collect::<Option<Vec<_>>>()
    .unwrap_or_default()
}

/// 频率在 100Hz–30kHz 对数轴上的百分比位置（0–100）；轴外频率取最近的端点。
pub fn bandwidth_pos(hz: u32) -> f64 {
  let hz = hz.clamp(BANDWIDTH_MIN_HZ, BANDWIDTH_MAX_HZ);
  let min = f64::from(BANDWIDTH_MIN_HZ).log10();
  let max = f64::from(BANDWIDTH_MAX_HZ).log10();
  (f64::from(hz).log10() - min) / (max - min) * 100.0
}

/// 从边带惯例条文的括注中提取波段名（`80m` / `40m` 这类词元）。
///
/// 只认第一个全角括号 `（…）` 里、以数字开头的波段词；条文仍整句显示，
/// 页面用这些词元做扫读 chip。没有括注或没有波段时返回空表。
pub fn sideband_bands(rule: &str) -> Vec<&str> {
  let Some(open) = rule.find('（') else {
    return Vec::new();
  };
  let body_start = open + '（'.len_utf8();
  let Some(close) = rule[body_start..].find('）') else {
    return Vec::new();
  };
  rule[body_start..body_start + close]
    .split('、')
    .filter_map(|part| {
      let token = part
        .trim_start()
        .split(|c: char| !c.is_ascii_alphanumeric() && c != '.')
        .next()
        .unwrap_or("");
      let starts_digit = token.chars().next().is_some_and(|c| c.is_ascii_digit());
      (starts_digit && token.ends_with('m') && token.len() > 1).then_some(token)
    })
    .collect()
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn analog_modes_populated() {
    assert!(ANALOG_MODES.len() >= 4);
    for m in ANALOG_MODES {
      assert!(!m.name.is_empty());
      assert!(!m.abbr.is_empty());
      assert!(!m.emission.is_empty());
      assert!(!m.bandwidth.is_empty());
      assert!(!m.usage.is_empty());
    }
    assert!(!SIDEBAND_RULES.is_empty());
    assert!(!ANALOG_VS_DIGITAL.is_empty());
  }

  #[test]
  fn bandwidth_marks_match_the_source_strings() {
    let marks: Vec<_> = ANALOG_MODES
      .iter()
      .map(|m| bandwidth_marks(m.bandwidth))
      .collect();
    assert_eq!(
      marks,
      vec![
        vec![BandwidthMark::Span { from: 100, to: 300 }],
        vec![BandwidthMark::Point(2_700)],
        vec![BandwidthMark::Point(6_000)],
        vec![BandwidthMark::Point(12_500), BandwidthMark::Point(25_000)],
        vec![BandwidthMark::Point(2_500)],
      ]
    );
    assert!(bandwidth_marks("").is_empty());
    assert!(bandwidth_marks("—").is_empty());
  }

  #[test]
  fn bandwidth_marks_require_a_complete_in_axis_reading() {
    for invalid in [
      "100–? Hz",
      "300–100 Hz",
      "100–100 Hz",
      "100–200–300 Hz",
      "100–200 / 300 Hz",
      "12.5 / kHz",
      "12.5 / 2..5 kHz",
      "12.5 / 31 kHz",
      "100 Hz / 2 kHz",
      "100",
      "100 MHz",
      "100 Hz 备注",
      "约 -2.7 kHz",
      "0 Hz",
      "99.9 Hz",
      "30.0001 kHz",
      "NaN Hz",
      "inf Hz",
    ] {
      assert!(bandwidth_marks(invalid).is_empty(), "{invalid}");
    }
  }

  #[test]
  fn bandwidth_marks_accept_shared_units_and_range_separators() {
    for input in ["100 - 300 Hz", "100—300Hz", "0.1–0.3 KHZ"] {
      assert_eq!(
        bandwidth_marks(input),
        [BandwidthMark::Span { from: 100, to: 300 }]
      );
    }
    assert_eq!(bandwidth_marks("约2.7kHz"), [BandwidthMark::Point(2_700)]);
    assert_eq!(bandwidth_marks("30 kHz"), [BandwidthMark::Point(30_000)]);
  }

  #[test]
  fn bandwidth_axis_stops_at_both_ends() {
    assert_eq!(bandwidth_pos(0), 0.0);
    assert_eq!(bandwidth_pos(99), 0.0);
    assert_eq!(bandwidth_pos(u32::MAX), 100.0);
  }

  #[test]
  fn bandwidth_axis_positions_match_the_design_board() {
    assert!((bandwidth_pos(100) - 0.0).abs() < 0.01);
    assert!((bandwidth_pos(300) - 19.26).abs() < 0.05);
    assert!((bandwidth_pos(1_000) - 40.37).abs() < 0.05);
    assert!((bandwidth_pos(2_700) - 57.78).abs() < 0.05);
    assert!((bandwidth_pos(3_000) - 59.63).abs() < 0.05);
    assert!((bandwidth_pos(6_000) - 71.78).abs() < 0.05);
    assert!((bandwidth_pos(10_000) - 80.74).abs() < 0.05);
    assert!((bandwidth_pos(12_500) - 84.65).abs() < 0.05);
    assert!((bandwidth_pos(25_000) - 96.80).abs() < 0.05);
    assert!((bandwidth_pos(30_000) - 100.0).abs() < 0.01);
    assert_eq!(BANDWIDTH_TICKS.len(), 6);
    assert_eq!(BANDWIDTH_TICKS[0].label, "100Hz");
    assert_eq!(BANDWIDTH_TICKS[5].label, "30k");
    assert!(
      BANDWIDTH_TICKS
        .iter()
        .all(|t| (100..=30_000).contains(&t.hz))
    );
  }

  #[test]
  fn sideband_bands_come_from_the_parenthesised_examples() {
    assert_eq!(sideband_bands(SIDEBAND_RULES[0]), vec!["80m", "40m"]);
    assert_eq!(sideband_bands(SIDEBAND_RULES[1]), vec!["20m", "15m", "10m"]);
    assert!(sideband_bands(SIDEBAND_RULES[2]).is_empty());
    assert!(sideband_bands(SIDEBAND_RULES[3]).is_empty());
    assert!(sideband_bands("no parentheses").is_empty());
  }
}
