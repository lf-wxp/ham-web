//! 微波通信：10GHz 及以上频段、抛物面天线与操作。

/// 微波频段。
pub const MICROWAVE_BANDS: &[(&str, &str, &str)] = &[
  (
    "3cm 波段",
    "10.0–10.5 GHz",
    "最活跃的业余微波段，抛物面天线为主。",
  ),
  ("1.2cm 波段", "24.0–24.25 GHz", "窄波束，适合点对点与比赛。"),
  ("6mm 波段", "47.0–47.2 GHz", "毫米波，带宽大，距离受限。"),
];

/// 核心概念。
pub const MICROWAVE_CONCEPTS: &[(&str, &str)] = &[
  (
    "抛物面天线",
    "用抛物面反射器聚焦电波，增益高、波束窄，微波通信核心。",
  ),
  ("波导", "微波段馈线损耗大，常用波导代替同轴电缆。"),
  (
    "对准",
    "波束极窄，需精确对准对方方向，通常配合信标与功率计。",
  ),
];

/// 操作要点。
pub const MICROWAVE_TIPS: &[&str] = &[
  "先对准再发射，用对方信标或场强仪辅助对准。",
  "短距离（数十 km）用小型抛物面即可，长距离需更大口径。",
  "微波多用于本地竞赛与实验，注意功率与安全。",
];

/// 一条微波频段的呈现元数据（与 [`MICROWAVE_BANDS`] 源顺序一一对应）。
///
/// `wave` 是波长短名（`3cm` / `1.2cm` / `6mm`）；`wave_en` 只作仪器微标签；
/// `start` / `end` 是原文频率范围的起止（GHz），只用于在共用频率尺上按中心频率
/// 落位，不按带宽画宽；`chips` 只截原句里出现的词，整句仍在原文说明里。
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct MwBandMeta {
  pub no: &'static str,
  pub tone: &'static str,
  pub wave: &'static str,
  pub wave_en: &'static str,
  pub start: f64,
  pub end: f64,
  pub chips: &'static [&'static str],
}

/// 3 段频段的编号、色相、波长短名、起止频率与摘词（顺序同 [`MICROWAVE_BANDS`]）。
pub const MW_BAND_META: [MwBandMeta; 3] = [
  MwBandMeta {
    no: "01",
    tone: "accent",
    wave: "3cm",
    wave_en: "3 CM",
    start: 10.0,
    end: 10.5,
    chips: &["最活跃", "抛物面天线为主"],
  },
  MwBandMeta {
    no: "02",
    tone: "blue",
    wave: "1.2cm",
    wave_en: "1.2 CM",
    start: 24.0,
    end: 24.25,
    chips: &["窄波束", "点对点", "比赛"],
  },
  MwBandMeta {
    no: "03",
    tone: "violet",
    wave: "6mm",
    wave_en: "6 MM",
    start: 47.0,
    end: 47.2,
    chips: &["毫米波", "带宽大", "距离受限"],
  },
];

/// 一条核心概念卡的呈现元数据（与 [`MICROWAVE_CONCEPTS`] 源顺序一一对应）。
///
/// `slot` 是链路剖面里的落点（`dish` / `feed` / `aim`）；`en` 只作仪器微标签；
/// `key` 是卡底摘词，只截原句里的词。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct MwConceptMeta {
  pub no: &'static str,
  pub slot: &'static str,
  pub tone: &'static str,
  pub en: &'static str,
  pub key: &'static str,
}

/// 3 条概念的编号、剖面落点、色相、英文微标与摘词（顺序同 [`MICROWAVE_CONCEPTS`]）。
pub const MW_CONCEPT_META: [MwConceptMeta; 3] = [
  MwConceptMeta {
    no: "01",
    slot: "dish",
    tone: "accent",
    en: "PARABOLIC DISH",
    key: "高增益 · 窄波束",
  },
  MwConceptMeta {
    no: "02",
    slot: "feed",
    tone: "gold",
    en: "WAVEGUIDE",
    key: "损耗大 · 代替同轴电缆",
  },
  MwConceptMeta {
    no: "03",
    slot: "aim",
    tone: "blue",
    en: "AIMING",
    key: "信标 · 功率计",
  },
];

/// 一条操作要点卡的呈现元数据（与 [`MICROWAVE_TIPS`] 源顺序一一对应）。
///
/// `glyph` 是字形键（`aim` / `aperture` / `safety`）；`title` 从原句摘词组合；
/// `en` 只作仪器微标签；`keys` 是摘词，只从原句截词。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct MwTipMeta {
  pub no: &'static str,
  pub tone: &'static str,
  pub glyph: &'static str,
  pub title: &'static str,
  pub en: &'static str,
  pub keys: &'static [&'static str],
}

/// 3 条要点的编号、色相、字形、摘词标题、英文微标与摘词（顺序同 [`MICROWAVE_TIPS`]）。
pub const MW_TIP_META: [MwTipMeta; 3] = [
  MwTipMeta {
    no: "01",
    tone: "green",
    glyph: "aim",
    title: "先对准再发射",
    en: "AIM FIRST",
    keys: &["信标", "场强仪", "先对准再发射"],
  },
  MwTipMeta {
    no: "02",
    tone: "blue",
    glyph: "aperture",
    title: "短距小口径 · 长距大口径",
    en: "APERTURE",
    keys: &["数十 km", "小型抛物面", "更大口径"],
  },
  MwTipMeta {
    no: "03",
    tone: "gold",
    glyph: "safety",
    title: "本地实验 · 注意功率与安全",
    en: "LOCAL & SAFETY",
    keys: &["本地竞赛与实验", "功率与安全"],
  },
];

/// 共用频率尺的起止频率（GHz）与刻度（线性刻度，只标先后位置）。
pub const MW_AXIS_MIN: f64 = 8.0;
/// 共用频率尺的右端频率（GHz）。
pub const MW_AXIS_MAX: f64 = 52.0;
/// 共用频率尺上的刻度（GHz）。
pub const MW_AXIS_TICKS: [f64; 5] = [10.0, 20.0, 30.0, 40.0, 50.0];

/// 频率在 8–52 GHz 线性尺上的百分比位置（0–100）。
#[must_use]
pub fn mw_axis_pos(ghz: f64) -> f64 {
  (ghz - MW_AXIS_MIN) / (MW_AXIS_MAX - MW_AXIS_MIN) * 100.0
}

/// 一段波段的中心频率（GHz）：原文频率范围两端的中点。
#[must_use]
pub fn mw_band_center(meta: &MwBandMeta) -> f64 {
  (meta.start + meta.end) / 2.0
}

/// 一段波段的中心频率在频率尺上的百分比位置（0–100）。
#[must_use]
pub fn mw_band_pin_pos(meta: &MwBandMeta) -> f64 {
  mw_axis_pos(mw_band_center(meta))
}

/// 一段波段的中心频率（四舍五入到整数 GHz），用于「约 10 / 24 / 47 GHz」这样的说明句。
#[must_use]
pub fn mw_band_center_ghz(meta: &MwBandMeta) -> i32 {
  mw_band_center(meta).round() as i32
}

/// 本页原文段数：3 条波段 × 3 字段 + 3 条概念 × 2 字段 + 3 条要点 = 18。
#[must_use]
pub fn mw_segment_count() -> usize {
  MICROWAVE_BANDS.len() * 3 + MICROWAVE_CONCEPTS.len() * 2 + MICROWAVE_TIPS.len()
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn microwave_data_populated() {
    assert!(MICROWAVE_BANDS.len() >= 3);
    assert!(!MICROWAVE_CONCEPTS.is_empty());
    assert!(!MICROWAVE_TIPS.is_empty());
  }

  #[test]
  fn meta_lengths_and_numbers_match_the_source_tables() {
    assert_eq!(MW_BAND_META.len(), MICROWAVE_BANDS.len());
    assert_eq!(MW_CONCEPT_META.len(), MICROWAVE_CONCEPTS.len());
    assert_eq!(MW_TIP_META.len(), MICROWAVE_TIPS.len());
    assert_eq!(MW_BAND_META.map(|meta| meta.no), ["01", "02", "03"]);
    assert_eq!(MW_CONCEPT_META.map(|meta| meta.no), ["01", "02", "03"]);
    assert_eq!(MW_TIP_META.map(|meta| meta.no), ["01", "02", "03"]);
    // 顺序锁定：页面按下标一一对应，改顺序必须同时改元数据与视图。
    assert_eq!(MW_BAND_META.map(|meta| meta.wave), ["3cm", "1.2cm", "6mm"]);
    assert_eq!(
      MW_BAND_META.map(|meta| meta.wave_en),
      ["3 CM", "1.2 CM", "6 MM"]
    );
    assert_eq!(
      MW_BAND_META.map(|meta| meta.tone),
      ["accent", "blue", "violet"]
    );
    assert_eq!(
      MW_CONCEPT_META.map(|meta| meta.en),
      ["PARABOLIC DISH", "WAVEGUIDE", "AIMING"]
    );
    assert_eq!(
      MW_CONCEPT_META.map(|meta| meta.slot),
      ["dish", "feed", "aim"]
    );
    assert_eq!(
      MW_CONCEPT_META.map(|meta| meta.tone),
      ["accent", "gold", "blue"]
    );
    assert_eq!(
      MW_TIP_META.map(|meta| meta.glyph),
      ["aim", "aperture", "safety"]
    );
    assert_eq!(MW_TIP_META.map(|meta| meta.tone), ["green", "blue", "gold"]);
    assert_eq!(
      MW_TIP_META.map(|meta| meta.en),
      ["AIM FIRST", "APERTURE", "LOCAL & SAFETY"]
    );
  }

  #[test]
  fn every_meta_text_is_populated() {
    for (index, meta) in MW_BAND_META.iter().enumerate() {
      assert!(!meta.no.is_empty() && !meta.tone.is_empty());
      assert!(!meta.wave.is_empty() && !meta.wave_en.is_empty());
      assert!(meta.start < meta.end, "第 {index} 段频率范围倒置");
      assert!(!meta.chips.is_empty(), "第 {index} 段波段没有摘词");
      for (a, chip) in meta.chips.iter().enumerate() {
        assert!(!chip.is_empty(), "第 {index} 段波段有空摘词");
        assert!(
          meta.chips.iter().skip(a + 1).all(|other| other != chip),
          "第 {index} 段波段摘词重复：{chip}"
        );
      }
    }
    for meta in MW_CONCEPT_META {
      assert!(!meta.no.is_empty() && !meta.slot.is_empty());
      assert!(!meta.tone.is_empty() && !meta.en.is_empty() && !meta.key.is_empty());
    }
    for (index, meta) in MW_TIP_META.iter().enumerate() {
      assert!(!meta.no.is_empty() && !meta.tone.is_empty() && !meta.glyph.is_empty());
      assert!(!meta.title.is_empty() && !meta.en.is_empty());
      assert!(!meta.keys.is_empty(), "第 {index} 条要点没有摘词");
      for (a, key) in meta.keys.iter().enumerate() {
        assert!(!key.is_empty(), "第 {index} 条要点有空摘词");
        assert!(
          meta.keys.iter().skip(a + 1).all(|other| other != key),
          "第 {index} 条要点摘词重复：{key}"
        );
      }
    }
  }

  #[test]
  fn frequency_axis_positions_follow_the_band_centers() {
    assert_eq!(MW_AXIS_MIN, 8.0);
    assert_eq!(MW_AXIS_MAX, 52.0);
    assert_eq!(MW_AXIS_TICKS, [10.0, 20.0, 30.0, 40.0, 50.0]);
    // 线性尺：等间隔刻度的位置差相同，端点之外留边。
    let tick_gap = mw_axis_pos(20.0) - mw_axis_pos(10.0);
    for pair in MW_AXIS_TICKS.windows(2) {
      assert!((mw_axis_pos(pair[1]) - mw_axis_pos(pair[0]) - tick_gap).abs() < 1e-9);
    }
    assert!(mw_axis_pos(8.0).abs() < 1e-9);
    assert!((mw_axis_pos(52.0) - 100.0).abs() < 1e-9);
    // 三段按原文范围中心落位：10.25 / 24.125 / 47.1 GHz。
    let centers: Vec<f64> = MW_BAND_META.iter().map(mw_band_center).collect();
    assert!((centers[0] - 10.25).abs() < 1e-9);
    assert!((centers[1] - 24.125).abs() < 1e-9);
    assert!((centers[2] - 47.1).abs() < 1e-9);
    assert_eq!(
      MW_BAND_META.map(|meta| mw_band_center_ghz(&meta)),
      [10, 24, 47]
    );
    let pins: Vec<f64> = MW_BAND_META.iter().map(mw_band_pin_pos).collect();
    for pin in &pins {
      assert!(*pin > 0.0 && *pin < 100.0);
    }
    assert!(pins[0] < pins[1] && pins[1] < pins[2]);
    assert!((pins[0] - 5.1136).abs() < 0.001);
    assert!((pins[1] - 36.6477).abs() < 0.001);
    assert!((pins[2] - 88.8636).abs() < 0.001);
  }

  #[test]
  fn microwave_segments_are_eighteen_distinct_strings() {
    let mut all: Vec<&str> = Vec::new();
    for &(band, freq, desc) in MICROWAVE_BANDS {
      all.extend([band, freq, desc]);
    }
    for &(term, desc) in MICROWAVE_CONCEPTS {
      all.extend([term, desc]);
    }
    all.extend(MICROWAVE_TIPS.iter().copied());
    assert_eq!(all.len(), mw_segment_count());
    assert_eq!(mw_segment_count(), 18);
    let unique: std::collections::HashSet<&str> = all.iter().copied().collect();
    assert_eq!(unique.len(), all.len());
  }
}
