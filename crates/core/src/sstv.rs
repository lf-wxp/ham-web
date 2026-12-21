//! SSTV 慢扫描电视：在话音带宽内传输静止图像。
//!
//! 页面层要用的派生值也放在这里：每条模式的族与「约 N 秒」秒数、0–270 秒时间尺，
//! 以及从频率原文里提取的边带与 MHz 数值。它们都不改写四组原文。

/// 常见 SSTV 模式（模式名、分辨率与时长、说明）。
pub const SSTV_MODES: &[(&str, &str, &str)] = &[
  ("Robot 36", "320×240 · 约 36 秒", "快速彩色，入门首选。"),
  ("Robot 72", "320×240 · 约 72 秒", "比 Robot 36 更抗噪声。"),
  ("Martin 1", "320×256 · 约 114 秒", "欧洲常用彩色模式。"),
  ("Martin 2", "320×256 · 约 58 秒", "Martin 1 的快速版。"),
  (
    "Scottie 1",
    "320×256 · 约 110 秒",
    "经典彩色模式，色彩还原好。",
  ),
  ("Scottie 2", "320×256 · 约 71 秒", "Scottie 1 的快速版。"),
  (
    "Scottie DX",
    "320×256 · 约 269 秒",
    "慢速高抗噪：分辨率与 Scottie 1 同为 320×256，但每像素时长约 2.5 倍（行时间约 1076ms vs 428ms，总时长约 269s vs 110s），换来的是弱信号可靠性而非更高分辨率。",
  ),
  ("PD120", "640×496 · 约 126 秒", "现代高分辨率模式。"),
];

/// 常用呼叫频率（不同 ITU 区域略有差异）。
pub const SSTV_FREQS: &[(&str, &str)] = &[
  ("80m", "3.845 MHz（LSB）"),
  ("40m", "7.171 MHz（LSB）"),
  ("20m", "14.230 MHz（USB）"),
  ("15m", "21.340 MHz（USB）"),
  ("10m", "28.680 MHz（USB）"),
];

/// 信号频率约定（VIS 与扫描的基础参数）。
pub const SSTV_TONES: &[(&str, &str)] = &[
  ("1200 Hz", "同步头（每行起始的同步脉冲）"),
  ("1500 Hz", "黑电平"),
  ("2300 Hz", "白电平"),
  ("1900 Hz", "VIS 前导音（Leader，识别码之前的标记音）"),
  (
    "1100 / 1300 Hz",
    "VIS 数据位（1100=0、1300=1，共 7 位数据 + 1 位偶校验）",
  ),
];

/// 核心概念。
pub const SSTV_CONCEPTS: &[(&str, &str)] = &[
  (
    "SSTV",
    "Slow-Scan Television，在话音带宽内逐行传送静止图像。",
  ),
  (
    "频率调制",
    "像素亮度用音频频率高低表示，经 SSB/FM 信道发射。",
  ),
  ("同步脉冲", "每行与每帧之间的同步信号，用于对齐图像位置。"),
  ("VIS 码", "图像开始前的数字标识，接收端据此自动识别模式。"),
];

/// 模式族：取自模式名前缀（Robot / Martin / Scottie / PD）。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum SstvFamily {
  Robot,
  Martin,
  Scottie,
  Pd,
}

impl SstvFamily {
  /// 与页面 `data-family` 一致的小写标识。
  #[must_use]
  pub const fn key(self) -> &'static str {
    match self {
      Self::Robot => "robot",
      Self::Martin => "martin",
      Self::Scottie => "scottie",
      Self::Pd => "pd",
    }
  }
}

/// 一条模式的呈现派生信息。
pub struct SstvModeMeta {
  pub family: SstvFamily,
  /// 读数「约 N 秒」里的秒数；只用于 0–270 秒时间尺定位，不改写读数整句。
  pub seconds: u16,
}

/// 与 `SSTV_MODES` 同序：Robot 36 → Robot 72 → Martin 1 → Martin 2 →
/// Scottie 1 → Scottie 2 → Scottie DX → PD120。
pub const SSTV_MODE_META: [SstvModeMeta; SSTV_MODES.len()] = [
  SstvModeMeta {
    family: SstvFamily::Robot,
    seconds: 36,
  },
  SstvModeMeta {
    family: SstvFamily::Robot,
    seconds: 72,
  },
  SstvModeMeta {
    family: SstvFamily::Martin,
    seconds: 114,
  },
  SstvModeMeta {
    family: SstvFamily::Martin,
    seconds: 58,
  },
  SstvModeMeta {
    family: SstvFamily::Scottie,
    seconds: 110,
  },
  SstvModeMeta {
    family: SstvFamily::Scottie,
    seconds: 71,
  },
  SstvModeMeta {
    family: SstvFamily::Scottie,
    seconds: 269,
  },
  SstvModeMeta {
    family: SstvFamily::Pd,
    seconds: 126,
  },
];

/// 时间尺满量程（秒）：最长模式 269 秒取整到 270 刻度。
pub const SSTV_TIME_MAX: f64 = 270.0;

/// 时间尺刻度：（秒，是否主刻度）；首尾 0 / 270 只做端点刻度。
pub const SSTV_TIME_TICKS: &[(u16, bool)] = &[
  (0, false),
  (60, true),
  (120, true),
  (180, true),
  (240, true),
  (270, false),
];

/// 秒数在 0–270 秒线性轴上的百分比位置（轴与 8 条模式共用）。
#[must_use]
pub fn sstv_time_pct(seconds: f64) -> f64 {
  seconds / SSTV_TIME_MAX * 100.0
}

/// 从「分辨率 · 约 N 秒」读数里取出秒数；取不到时返回 `None`。
///
/// 只认中文原文的「约 N 秒」：页面定位用 `SSTV_MODE_META.seconds`，
/// 读数列在译文下仍是整句，不受这里影响。
#[must_use]
pub fn sstv_res_seconds(res: &str) -> Option<u16> {
  let rest = res.split_once('约')?.1.trim_start();
  let digits: String = rest.chars().take_while(char::is_ascii_digit).collect();
  digits.parse().ok()
}

/// 边带：频率原文括号里的 LSB / USB。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum SstvSideband {
  Lsb,
  Usb,
}

impl SstvSideband {
  /// 与页面 `data-sideband` 一致的小写标识。
  #[must_use]
  pub const fn key(self) -> &'static str {
    match self {
      Self::Lsb => "lsb",
      Self::Usb => "usb",
    }
  }

  /// 侧带 chip 显示的固定英文标签。
  #[must_use]
  pub const fn label(self) -> &'static str {
    match self {
      Self::Lsb => "LSB",
      Self::Usb => "USB",
    }
  }
}

/// 从频率原文括号里取边带（中文全角括号与译文半角括号都含 `LSB` / `USB`）。
#[must_use]
pub fn sstv_sideband(freq: &str) -> Option<SstvSideband> {
  if freq.contains("LSB") {
    Some(SstvSideband::Lsb)
  } else if freq.contains("USB") {
    Some(SstvSideband::Usb)
  } else {
    None
  }
}

/// 频率读数去掉单位后的 MHz 数值（`3.845 MHz（LSB）` → `3.845`）。
#[must_use]
pub fn sstv_freq_mhz(freq: &str) -> &str {
  freq.split_whitespace().next().unwrap_or(freq)
}

/// 操作要点。
pub const SSTV_TIPS: &[&str] = &[
  "接收只需普通 SSB 接收机 + 电脑/手机声卡，配合 MMSSTV、QSSTV 或手机 SSTV 应用。",
  "把电台音频接到电脑麦克风或线路输入即可解码，无需特殊接口。",
  "国际空间站不定期开展 SSTV 活动，用 145.800MHz FM 接收（437.800MHz 是其跨段 FM 中继下行，非 SSTV）。",
  "发射前确认频率未被占用，图像内容遵守业余无线电礼仪。",
];

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn sstv_data_populated() {
    assert!(SSTV_MODES.len() >= 5);
    assert!(SSTV_FREQS.len() >= 4);
    assert!(!SSTV_CONCEPTS.is_empty());
    assert!(!SSTV_TIPS.is_empty());
  }

  #[test]
  fn mode_meta_tracks_the_source_modes() {
    assert_eq!(SSTV_MODE_META.len(), SSTV_MODES.len());
    assert_eq!(
      SSTV_MODE_META.each_ref().map(|meta| meta.family),
      [
        SstvFamily::Robot,
        SstvFamily::Robot,
        SstvFamily::Martin,
        SstvFamily::Martin,
        SstvFamily::Scottie,
        SstvFamily::Scottie,
        SstvFamily::Scottie,
        SstvFamily::Pd,
      ]
    );
    assert_eq!(
      SSTV_MODE_META.each_ref().map(|meta| meta.family.key()),
      [
        "robot", "robot", "martin", "martin", "scottie", "scottie", "scottie", "pd"
      ]
    );
    let prefixes = [
      "Robot", "Robot", "Martin", "Martin", "Scottie", "Scottie", "Scottie", "PD",
    ];
    for (index, (name, res, _)) in SSTV_MODES.iter().enumerate() {
      let meta = &SSTV_MODE_META[index];
      assert!(
        name.starts_with(prefixes[index]),
        "{name} 的族标签应与前缀 {} 一致",
        prefixes[index]
      );
      assert_eq!(
        sstv_res_seconds(res),
        Some(meta.seconds),
        "{name} 的秒数应从读数字符串派生"
      );
      assert!(res.contains(&format!("约 {} 秒", meta.seconds)));
    }
  }

  #[test]
  fn time_scale_maps_modes_and_ticks() {
    let pcts: Vec<f64> = SSTV_MODE_META
      .iter()
      .map(|meta| sstv_time_pct(f64::from(meta.seconds)))
      .collect();
    assert_eq!(pcts.len(), SSTV_MODES.len());
    for (actual, expected) in pcts.iter().zip([
      13.333_333, 26.666_667, 42.222_222, 21.481_481, 40.740_741, 26.296_296, 99.629_63, 46.666_667,
    ]) {
      assert!((actual - expected).abs() < 1e-4, "{actual} != {expected}");
    }
    assert!(pcts.iter().all(|pct| *pct <= 100.0));
    let max = SSTV_MODE_META
      .iter()
      .map(|meta| meta.seconds)
      .max()
      .unwrap();
    assert_eq!(max, 269);
    assert!(f64::from(max) <= SSTV_TIME_MAX);
    assert_eq!(SSTV_TIME_MAX, 270.0);
    assert_eq!(
      SSTV_TIME_TICKS
        .iter()
        .map(|&(seconds, _)| seconds)
        .collect::<Vec<_>>(),
      [0, 60, 120, 180, 240, 270]
    );
    assert_eq!(
      SSTV_TIME_TICKS
        .iter()
        .map(|&(_, major)| major)
        .collect::<Vec<_>>(),
      [false, true, true, true, true, false]
    );
    for pair in SSTV_TIME_TICKS.windows(2) {
      assert!(pair[0].0 < pair[1].0);
    }
    assert_eq!(sstv_res_seconds("320×240 · 约 36 秒"), Some(36));
    assert_eq!(sstv_res_seconds("320×256 · 约 269 秒"), Some(269));
    assert_eq!(sstv_res_seconds("320×240 · about 36 s"), None);
    assert_eq!(sstv_res_seconds(""), None);
  }

  #[test]
  fn frequencies_derive_sideband_and_mhz() {
    let sidebands: Vec<Option<SstvSideband>> = SSTV_FREQS
      .iter()
      .map(|(_, raw)| sstv_sideband(raw))
      .collect();
    assert_eq!(
      sidebands,
      [
        Some(SstvSideband::Lsb),
        Some(SstvSideband::Lsb),
        Some(SstvSideband::Usb),
        Some(SstvSideband::Usb),
        Some(SstvSideband::Usb),
      ]
    );
    assert_eq!(SstvSideband::Lsb.key(), "lsb");
    assert_eq!(SstvSideband::Lsb.label(), "LSB");
    assert_eq!(SstvSideband::Usb.key(), "usb");
    assert_eq!(SstvSideband::Usb.label(), "USB");
    assert_eq!(sstv_sideband("3.845 MHz"), None);
    assert_eq!(sstv_sideband(""), None);
    // 译文用半角括号，边带标签仍是同一组字母。
    assert_eq!(sstv_sideband("14.230 MHz (USB)"), Some(SstvSideband::Usb));
    let mhz: Vec<&str> = SSTV_FREQS
      .iter()
      .map(|(_, raw)| sstv_freq_mhz(raw))
      .collect();
    assert_eq!(mhz, ["3.845", "7.171", "14.230", "21.340", "28.680"]);
    for pair in mhz.windows(2) {
      assert!(pair[0].parse::<f64>().unwrap() < pair[1].parse::<f64>().unwrap());
    }
    assert_eq!(sstv_freq_mhz("28,680 MHz (USB)"), "28,680");
    assert_eq!(sstv_freq_mhz(""), "");
  }
}
