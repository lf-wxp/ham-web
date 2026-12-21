//! 气象卫星接收：NOAA APT、METEOR LRPT 与静止卫星图像。
//!
//! 页面层用到的派生值也放在这里：频段分组（137 MHz / 1.7 GHz）、频点尺位置、
//! 信号标识、历史参考标记与过境窗口时长；它们都不改写四组原文。

/// 一颗气象卫星。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct WeatherSat {
  pub name: &'static str,
  pub signal: &'static str,
  pub freq: &'static str,
  pub note: &'static str,
}

/// 常见可接收的气象卫星。
pub const WEATHER_SATS: &[WeatherSat] = &[
  WeatherSat {
    name: "NOAA-19",
    signal: "APT",
    freq: "137.100 MHz",
    note: "自动图像传输，信号稳定，入门首选。",
  },
  WeatherSat {
    name: "NOAA-15",
    signal: "APT",
    freq: "137.620 MHz",
    note: "在轨较久，APT 信号间歇、时有时无，接收需耐心。",
  },
  WeatherSat {
    name: "NOAA-18",
    signal: "APT",
    freq: "137.9125 MHz",
    note: "已于 2025 年 6 月 6 日退役，仅作历史参考。",
  },
  WeatherSat {
    name: "METEOR-M2-3 / M2-4",
    signal: "LRPT",
    freq: "137.900 / 137.100 MHz",
    note: "俄罗斯卫星，LRPT 高分辨率彩色图像，现役主力。",
  },
  WeatherSat {
    name: "NOAA / METEOR HRPT",
    signal: "HRPT",
    freq: "1698–1707 MHz",
    note: "L 波段高分辨率图像，需定向高增益天线与下变频。",
  },
  WeatherSat {
    name: "GOES 系列",
    signal: "HRIT",
    freq: "1694 MHz",
    note: "静止气象卫星，需抛物面天线接收。",
  },
];

/// 核心概念。
pub const WEATHER_CONCEPTS: &[(&str, &str)] = &[
  (
    "APT",
    "Automatic Picture Transmission，模拟图像，普通 SDR 即可接收。",
  ),
  ("LRPT", "Low Rate Picture Transmission，数字高分辨率图像。"),
  ("WEFAX", "短波气象传真，用 SSB 接收各地气象台的气象图。"),
  ("QFH 天线", "四臂螺旋天线，气象卫星接收的优选全向天线。"),
];

/// 接收要点。
pub const WEATHER_TIPS: &[&str] = &[
  "用 RTL-SDR（数十元）+ V 型偶极或 QFH 天线即可入门。",
  "解码软件：SatDump、WXtoIMG（APT）；配合 Gpredict 预报过境。",
  "卫星每次过境仅约 10–15 分钟，需提前查过境时间并守听。",
  "接收时选开阔地、避开高楼遮挡，天线朝向卫星来向。",
];

/// APT 接收上手步骤：(标题, 描述, 可选跳转链接)。
pub const APT_GUIDE: &[(&str, &str, Option<&str>)] = &[
  (
    "① 准备设备",
    "RTL-SDR 接收棒 + 电脑即可接收 137 MHz 气象卫星，无需执照。",
    None,
  ),
  (
    "② 制作天线",
    "V 形偶极：两臂各约 53 cm、夹角约 120°，水平架设、开口朝南。",
    None,
  ),
  (
    "③ 安装软件",
    "SDR# / GQRX / SatDump，设为 WFM 模式、带宽 40 kHz。",
    Some("/sdr"),
  ),
  (
    "④ 等待过境",
    "查 NOAA 15/19 过境时间，开启 APT 录制提醒（提前几分钟通知）。",
    Some("/satellites"),
  ),
  (
    "⑤ 录制并解码",
    "过境时录制 10–15 分钟 WAV，上传到 APT 解码器本地重建云图。",
    Some("/apt-decoder"),
  ),
];

/// 气象卫星频段：按频点数值归组，只决定阅读顺序，不改写任何字段。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum WeatherSatBand {
  /// 137 MHz 附近的 VHF 频段（APT / LRPT）。
  Vhf,
  /// 1.7 GHz 的 L 波段（HRPT / HRIT）。
  Lband,
}

impl WeatherSatBand {
  /// 与页面 `data-band` 一致的小写标识。
  #[must_use]
  pub const fn key(self) -> &'static str {
    match self {
      Self::Vhf => "vhf",
      Self::Lband => "lband",
    }
  }

  /// 频段徽标文本（`137 MHz` / `1.7 GHz`）。
  #[must_use]
  pub const fn label(self) -> &'static str {
    match self {
      Self::Vhf => "137 MHz",
      Self::Lband => "1.7 GHz",
    }
  }

  /// 频点尺的轴下限（MHz）。
  #[must_use]
  pub const fn min_mhz(self) -> f64 {
    match self {
      Self::Vhf => 137.0,
      Self::Lband => 1690.0,
    }
  }

  /// 频点尺的轴上限（MHz）。
  #[must_use]
  pub const fn max_mhz(self) -> f64 {
    match self {
      Self::Vhf => 138.0,
      Self::Lband => 1710.0,
    }
  }

  /// 频点尺与轨道共用的刻度（MHz 标签、相对轴起点的百分比）。
  #[must_use]
  pub const fn ticks(self) -> &'static [(&'static str, f64)] {
    match self {
      Self::Vhf => &[("137.000", 0.0), ("137.500", 50.0), ("138.000", 100.0)],
      Self::Lband => &[("1690", 0.0), ("1700", 50.0), ("1710", 100.0)],
    }
  }
}

/// 一条卫星频点在频段尺上的位置（百分比，0–100）。
///
/// `from_pct < to_pct` 表示区间条（如 `1698–1707 MHz`）；两者相等表示单频点。
/// 只把 `freq` 里的数值当位置，不推导带宽、占用、覆盖范围或信号强度。
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct WeatherSatMark {
  pub from_pct: f64,
  pub to_pct: f64,
}

impl WeatherSatMark {
  /// 是否为区间条。
  #[must_use]
  pub fn is_range(&self) -> bool {
    self.to_pct > self.from_pct
  }
}

/// 卫星信号类型：标签取自 `WeatherSat::signal`，小写标识用于页面配色。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum WeatherSatSignal {
  Apt,
  Lrpt,
  Hrpt,
  Hrit,
}

impl WeatherSatSignal {
  /// 与页面 `data-signal` 一致的小写标识。
  #[must_use]
  pub const fn key(self) -> &'static str {
    match self {
      Self::Apt => "apt",
      Self::Lrpt => "lrpt",
      Self::Hrpt => "hrpt",
      Self::Hrit => "hrit",
    }
  }
}

/// 从信号标签取信号类型；未知标签返回 `None`（当前四条都已覆盖，单测锁定）。
#[must_use]
pub fn weather_sat_signal(signal: &str) -> Option<WeatherSatSignal> {
  match signal {
    "APT" => Some(WeatherSatSignal::Apt),
    "LRPT" => Some(WeatherSatSignal::Lrpt),
    "HRPT" => Some(WeatherSatSignal::Hrpt),
    "HRIT" => Some(WeatherSatSignal::Hrit),
    _ => None,
  }
}

/// 从频点字符串里取出所有数值（`137.100 MHz` / `1698–1707 MHz` / `137.900 / 137.100 MHz`）。
fn freq_values(freq: &str) -> Vec<f64> {
  let mut values = Vec::new();
  let mut current = String::new();
  for ch in freq.chars() {
    if ch.is_ascii_digit() || ch == '.' {
      current.push(ch);
    } else if !current.is_empty() {
      if let Ok(value) = current.parse::<f64>() {
        values.push(value);
      }
      current.clear();
    }
  }
  if !current.is_empty()
    && let Ok(value) = current.parse::<f64>()
  {
    values.push(value);
  }
  values
}

/// 数值在频段尺上的百分比位置（线性换算，0–100）。
fn band_pct(band: WeatherSatBand, mhz: f64) -> f64 {
  let span = band.max_mhz() - band.min_mhz();
  ((mhz - band.min_mhz()) / span * 100.0).clamp(0.0, 100.0)
}

/// 按 `freq` 里的首个数值归组：1000 以上归 1.7 GHz，其余归 137 MHz。
///
/// 只按数值分组，不用 `signal` 推断设备；分组只决定阅读顺序，不改变任何字段。
#[must_use]
pub fn weather_sat_band(freq: &str) -> WeatherSatBand {
  match freq_values(freq).first() {
    Some(&mhz) if mhz >= 1000.0 => WeatherSatBand::Lband,
    _ => WeatherSatBand::Vhf,
  }
}

/// 把 `freq` 里的数值换算成该频段尺上的位置。
///
/// 两个数用 `–` / `-` 连接时画成一条区间条；其余按单频点处理并按位置升序返回。
/// 位置只表示在该频段内的相对位置，不代表带宽、占用、信号强度或可用性。
#[must_use]
pub fn weather_sat_marks(freq: &str, band: WeatherSatBand) -> Vec<WeatherSatMark> {
  let values = freq_values(freq);
  let is_range = (freq.contains('–') || freq.contains('-')) && values.len() == 2;
  if is_range {
    let from = band_pct(band, values[0]);
    let to = band_pct(band, values[1]);
    return vec![WeatherSatMark {
      from_pct: from.min(to),
      to_pct: from.max(to),
    }];
  }
  let mut marks: Vec<WeatherSatMark> = values
    .into_iter()
    .map(|mhz| {
      let pct = band_pct(band, mhz);
      WeatherSatMark {
        from_pct: pct,
        to_pct: pct,
      }
    })
    .collect();
  marks.sort_by(|a, b| a.from_pct.total_cmp(&b.from_pct));
  marks
}

/// 说明原文里是否带「历史参考」标记（目前只有 NOAA-18 的退役说明）。
///
/// 只读中文原文，不推导在轨状态，也不新增业务字段。
#[must_use]
pub fn weather_sat_legacy(note: &str) -> bool {
  note.contains("历史参考")
}

/// 过境窗口时长（`10–15`），从接收要点第 3 条的「约 10–15 分钟」摘出。
///
/// 只用于过境窗示意与面板口径，不改写任何原文；单测锁定步骤 ⑤ 描述里也是同一个窗口。
#[must_use]
pub fn weather_pass_window() -> &'static str {
  let Some((_, rest)) = WEATHER_TIPS[2].split_once('约') else {
    return "";
  };
  let rest = rest.trim_start();
  let end = rest
    .char_indices()
    .find(|&(_, ch)| !(ch.is_ascii_digit() || ch == '–' || ch == '-'))
    .map_or(rest.len(), |(index, _)| index);
  &rest[..end]
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn weather_sat_populated() {
    assert!(WEATHER_SATS.len() >= 4);
    for s in WEATHER_SATS {
      assert!(!s.name.is_empty());
      assert!(!s.freq.is_empty());
    }
    assert!(!WEATHER_CONCEPTS.is_empty());
    assert!(!WEATHER_TIPS.is_empty());
    assert!(APT_GUIDE.len() >= 5);
    for (title, desc, _) in APT_GUIDE {
      assert!(!title.is_empty() && !desc.is_empty());
    }
  }

  #[test]
  fn bands_group_by_freq_value() {
    let bands: Vec<WeatherSatBand> = WEATHER_SATS
      .iter()
      .map(|sat| weather_sat_band(sat.freq))
      .collect();
    assert_eq!(
      bands,
      [
        WeatherSatBand::Vhf,
        WeatherSatBand::Vhf,
        WeatherSatBand::Vhf,
        WeatherSatBand::Vhf,
        WeatherSatBand::Lband,
        WeatherSatBand::Lband,
      ]
    );
    assert_eq!(WeatherSatBand::Vhf.key(), "vhf");
    assert_eq!(WeatherSatBand::Lband.key(), "lband");
    assert_eq!(WeatherSatBand::Vhf.label(), "137 MHz");
    assert_eq!(WeatherSatBand::Lband.label(), "1.7 GHz");
    assert_eq!(
      bands
        .iter()
        .filter(|&&band| band == WeatherSatBand::Vhf)
        .count(),
      4
    );
    assert_eq!(
      bands
        .iter()
        .filter(|&&band| band == WeatherSatBand::Lband)
        .count(),
      2
    );
  }

  #[test]
  fn tick_labels_match_the_axis_and_mark_positions() {
    for band in [WeatherSatBand::Vhf, WeatherSatBand::Lband] {
      let ticks = band.ticks();
      assert_eq!(ticks.first().map(|tick| tick.1), Some(0.0));
      assert_eq!(ticks.last().map(|tick| tick.1), Some(100.0));
      assert!(ticks.windows(2).all(|pair| pair[0].1 < pair[1].1));
      for &(label, pct) in ticks {
        let mhz = label.parse::<f64>().expect("刻度必须是 MHz 数值");
        let expected = band.min_mhz() + (band.max_mhz() - band.min_mhz()) * pct / 100.0;
        assert!((mhz - expected).abs() < 1e-9, "{label} 与频段范围不符");
        assert!(
          (band_pct(band, mhz) - pct).abs() < 1e-9,
          "{label} 与轨道错位"
        );
      }
    }
  }

  #[test]
  fn marks_map_freq_values_onto_each_band_axis() {
    let checked = |freq: &str, band: WeatherSatBand| -> Vec<(f64, f64)> {
      weather_sat_marks(freq, band)
        .into_iter()
        .map(|mark| {
          (
            (mark.from_pct * 100.0).round() / 100.0,
            (mark.to_pct * 100.0).round() / 100.0,
          )
        })
        .collect()
    };
    let vhf = WeatherSatBand::Vhf;
    let lband = WeatherSatBand::Lband;
    assert_eq!(checked("137.100 MHz", vhf), [(10.0, 10.0)]);
    assert_eq!(checked("137.620 MHz", vhf), [(62.0, 62.0)]);
    assert_eq!(checked("137.9125 MHz", vhf), [(91.25, 91.25)]);
    assert_eq!(
      checked("137.900 / 137.100 MHz", vhf),
      [(10.0, 10.0), (90.0, 90.0)]
    );
    assert_eq!(checked("1698–1707 MHz", lband), [(40.0, 85.0)]);
    assert_eq!(checked("1694 MHz", lband), [(20.0, 20.0)]);

    let per_sat: Vec<Vec<(f64, f64)>> = WEATHER_SATS
      .iter()
      .map(|sat| checked(sat.freq, weather_sat_band(sat.freq)))
      .collect();
    assert_eq!(
      per_sat.iter().map(Vec::len).collect::<Vec<_>>(),
      [1, 1, 1, 2, 1, 1]
    );
    let range = &weather_sat_marks(WEATHER_SATS[4].freq, lband)[0];
    assert!(range.is_range());
    assert!(!weather_sat_marks(WEATHER_SATS[0].freq, vhf)[0].is_range());
    for (sat, marks) in WEATHER_SATS.iter().zip(&per_sat) {
      for (from, to) in marks {
        assert!(*from <= *to, "{} 的标记应从左到右", sat.name);
        assert!(
          *from >= 0.0 && *to <= 100.0,
          "{} 的标记越出频段尺",
          sat.name
        );
      }
    }
  }

  #[test]
  fn signals_and_legacy_follow_the_source_rows() {
    let signals: Vec<WeatherSatSignal> = WEATHER_SATS
      .iter()
      .map(|sat| weather_sat_signal(sat.signal).expect("已知信号"))
      .collect();
    assert_eq!(
      signals
        .iter()
        .map(|signal| signal.key())
        .collect::<Vec<_>>(),
      ["apt", "apt", "apt", "lrpt", "hrpt", "hrit"]
    );
    assert_eq!(weather_sat_signal("FM"), None);
    let legacy: Vec<bool> = WEATHER_SATS
      .iter()
      .map(|sat| weather_sat_legacy(sat.note))
      .collect();
    assert_eq!(legacy, [false, false, true, false, false, false]);
    assert!(WEATHER_SATS[2].note.contains("历史参考"));
  }

  #[test]
  fn pass_window_comes_from_the_tip_and_matches_step_five() {
    let window = weather_pass_window();
    assert_eq!(window, "10–15");
    assert!(WEATHER_TIPS[2].contains(window));
    assert!(APT_GUIDE[4].1.contains(window));
    assert!(WEATHER_TIPS[2].contains("分钟"));
    assert!(APT_GUIDE[4].1.contains("分钟"));
  }
}
