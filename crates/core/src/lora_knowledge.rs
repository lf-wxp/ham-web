//! LoRa / Meshtastic / AREDN：三种「数据网络」技术的入门与国内合规口径。
//!
//! 三者都在「数字通信」这条线上，但法律身份完全不同：
//! - LoRa 是调制技术（CSS 线性调频扩频）；
//! - Meshtastic 是基于 LoRa 的开源网状网，多工作在**免执照的微功率频段**；
//! - AREDN 是**业余**高速数据网，工作在业余频段、需要执照。
//!
//! 合规数字以工信部现行规定为准（470–510 MHz ≤ 50 mW 有工信部 2019 年 52 号公告口径）。

/// 核心概念（名称 / 说明）。
pub const LORA_CONCEPTS: &[(&str, &str)] = &[
  (
    "LoRa",
    "Long Range，线性调频扩频（CSS）调制：每个符号包含多个码片，以低速换远距离与低功耗，典型速率约 0.3–50 kbps。",
  ),
  (
    "Meshtastic",
    "基于 LoRa 的开源离网网状通信项目，用廉价 LoRa 模块组网，适合无基础设施的场景；多工作在免执照的 ISM / 微功率频段。",
  ),
  (
    "AREDN",
    "Amateur Radio Emergency Data Network：在 2.4 / 5.8 GHz 用改固件的商用 Wi-Fi 设备搭高速数据网，用于应急通信骨干，需要业余执照。",
  ),
  (
    "扩频因子 SF",
    "每个符号包含 2^SF 个码片；SF 越大越抗噪、越慢，SF7 最快、SF12 传得最远。",
  ),
  ("带宽 BW", "调制带宽（kHz）；越宽速率越高、灵敏度越低。"),
  (
    "编码率 CR",
    "前向纠错的冗余比例，从 4/5 到 4/8；冗余越少越快、越容易被干扰破坏。",
  ),
];

/// LoRa 调制关键参数（参数 / 取值 / 对速率与灵敏度的取舍）。
pub const LORA_PARAMS: &[(&str, &str, &str)] = &[
  (
    "扩频因子 SF",
    "7–12",
    "带宽不变时，SF 每升一级，灵敏度提高约 2.5 dB、符号速率减半：SF 越大传得越远但越慢。",
  ),
  (
    "带宽 BW",
    "62.5–500 kHz",
    "越宽速率越高、灵敏度越低；越窄越抗噪但越慢。",
  ),
  (
    "编码率 CR",
    "4/5、4/6、4/7、4/8",
    "冗余越少越快、越容易被干扰破坏。",
  ),
  (
    "低速率优化",
    "符号时间 > 16 ms 时建议开启（125 kHz 下即 SF11 / SF12）",
    "符号时间太长时，晶振误差会让收发失同步；开启可纠正长时间符号的漂移。",
  ),
];

/// 国内合规差异（频段 / 法律身份 / 执照与功率）。数字以工信部现行规定为准。
pub const LORA_COMPLIANCE: &[(&str, &str, &str)] = &[
  (
    "430–440 MHz",
    "业余业务（次要业务）",
    "需业余执照，功率按执照等级；用 LoRa 技术在此频段通信同样需要执照。",
  ),
  (
    "433.05–434.79 MHz",
    "ISM / 通用微功率设备",
    "免执照，功率极低（毫瓦级）；具体限值以工信部现行规定为准。",
  ),
  (
    "470–510 MHz",
    "LoRa 民用计量仪表类微功率设备",
    "免执照，发射功率 ≤ 50 mW（e.r.p.）；限无线抄表等组网用途。",
  ),
  (
    "868 / 915 MHz",
    "欧美 LoRa 常用频段",
    "中国大陆不适用，不要套用。",
  ),
];

/// 要点。
pub const LORA_TIPS: &[&str] = &[
  "LoRa 以低速换远距离与低功耗，适合传感器、短报文、位置上报，不适合语音和视频。",
  "Meshtastic 走免执照的微功率频段：功率受限、通信不加密，别当高可用或保密链路用。",
  "AREDN 是业余高速数据骨干，需要执照，用于应急通信的站点互联。",
  "同一段 430–440 MHz 里，业余台（次要业务、需执照、可大功率）与微功率设备（免执照、毫瓦级）并存，法律身份不能混用。",
  "频率与功率以工信部现行规定为准，国外常用的 868 / 915 MHz 不能照搬到国内。",
];

pub mod glyph;

/// 三种数据网技术身份：顺序与 [`LORA_CONCEPTS`] 前三条一致。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum LoraIdentity {
  LoRa,
  Meshtastic,
  Aredn,
}

impl LoraIdentity {
  /// 显示顺序：LoRa → Meshtastic → AREDN。
  pub const ALL: [Self; 3] = [Self::LoRa, Self::Meshtastic, Self::Aredn];

  /// 在 [`LORA_CONCEPTS`] 中的下标（0–2）。
  #[must_use]
  pub const fn concept_index(self) -> usize {
    match self {
      Self::LoRa => 0,
      Self::Meshtastic => 1,
      Self::Aredn => 2,
    }
  }

  /// 术语与说明原文（来自 [`LORA_CONCEPTS`]）。
  #[must_use]
  pub fn concept(self) -> (&'static str, &'static str) {
    LORA_CONCEPTS[self.concept_index()]
  }
}

/// 三个调制旋钮：SF / BW / CR，与 [`LORA_CONCEPTS`] 后三条和 [`LORA_PARAMS`] 前三条对应。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum LoraKnob {
  Sf,
  Bw,
  Cr,
}

impl LoraKnob {
  /// 显示顺序：SF → BW → CR。
  pub const ALL: [Self; 3] = [Self::Sf, Self::Bw, Self::Cr];

  /// 与设计板 `data-key` 一致的标识。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Sf => "SF",
      Self::Bw => "BW",
      Self::Cr => "CR",
    }
  }

  /// 在 [`LORA_CONCEPTS`] 中的下标（3–5）。
  #[must_use]
  pub const fn concept_index(self) -> usize {
    match self {
      Self::Sf => 3,
      Self::Bw => 4,
      Self::Cr => 5,
    }
  }

  /// 在 [`LORA_PARAMS`] 中的下标（0–2）。
  #[must_use]
  pub const fn param_index(self) -> usize {
    match self {
      Self::Sf => 0,
      Self::Bw => 1,
      Self::Cr => 2,
    }
  }

  /// 概念名（含缩写，如「扩频因子 SF」）。
  #[must_use]
  pub fn term(self) -> &'static str {
    LORA_CONCEPTS[self.concept_index()].0
  }

  /// 概念说明原文（「是什么」）。
  #[must_use]
  pub fn what(self) -> &'static str {
    LORA_CONCEPTS[self.concept_index()].1
  }

  /// 参数取值原文。
  #[must_use]
  pub fn value(self) -> &'static str {
    LORA_PARAMS[self.param_index()].1
  }

  /// 参数取舍原文。
  #[must_use]
  pub fn trade(self) -> &'static str {
    LORA_PARAMS[self.param_index()].2
  }
}

/// 低速率优化在 [`LORA_PARAMS`] 中的下标（第 4 条）。
pub const LOW_RATE_PARAM: usize = 3;

/// 低速率优化行（名称 / 取值 / 原因原文）。
#[must_use]
pub fn low_rate_param() -> (&'static str, &'static str, &'static str) {
  LORA_PARAMS[LOW_RATE_PARAM]
}

/// SF 阶梯固定带宽，不能把示例中的优化区间套到其他带宽。
pub const SF_EXAMPLE_BW_KHZ: u32 = 125;

/// SF 阶梯的一级：SF 值、每符号码片数（2^SF）与相对符号速率。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct SfStep {
  pub sf: u8,
  pub chips: u32,
  pub speed: &'static str,
}

impl SfStep {
  /// 示例与空中时间计算器共用符号时间判据。
  #[must_use]
  pub fn low_rate(self) -> bool {
    crate::lora::low_data_rate_optimize_auto(self.sf, f64::from(SF_EXAMPLE_BW_KHZ) * 1_000.0)
      == Some(true)
  }
}

const SF_MIN: u8 = 7;
const SF_MAX: u8 = 12;
const SF_SPEEDS: [&str; 6] = ["1×", "1/2", "1/4", "1/8", "1/16", "1/32"];

const fn sf_steps() -> [SfStep; 6] {
  let mut steps = [SfStep {
    sf: 0,
    chips: 0,
    speed: "",
  }; 6];
  let mut sf = SF_MIN;
  while sf <= SF_MAX {
    let i = (sf - SF_MIN) as usize;
    steps[i] = SfStep {
      sf,
      chips: 1u32 << sf,
      speed: SF_SPEEDS[i],
    };
    sf += 1;
  }
  steps
}

/// SF7–SF12 六阶阶梯：固定带宽下，相对符号速率每级减半。
pub const SF_STEPS: [SfStep; 6] = sf_steps();

/// 编码率 4/N 的分母：4/5、4/6、4/7、4/8。
pub const CR_RATIOS: [u8; 4] = [5, 6, 7, 8];

/// 编码率每行的数据位数（前 4 格为数据位，其余为冗余位）。
pub const CR_DATA_BITS: usize = 4;

/// 带宽取值两端（`62.5 kHz` / `500 kHz`），从 [`LORA_PARAMS`] 的取值列派生。
#[must_use]
pub fn bandwidth_ends() -> (String, String) {
  split_bandwidth_ends(LORA_PARAMS[1].1)
}

/// 拆「低–高 kHz」；缺少分隔符时两端都取整串，不 panic（页面文案可编辑，不该把页面炸掉）。
fn split_bandwidth_ends(value: &str) -> (String, String) {
  let (low, high) = value.split_once('–').unwrap_or((value, ""));
  let low = if low.ends_with("kHz") {
    low.trim().to_owned()
  } else {
    format!("{} kHz", low.trim())
  };
  let high = high.trim();
  let high = if high.is_empty() {
    low.clone()
  } else {
    high.to_owned()
  };
  (low, high)
}

/// 频段执照身份：需执照 / 免执照 / 不适用。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum LoraLicense {
  Licensed,
  Exempt,
  NotApplicable,
}

impl LoraLicense {
  /// 该执照身份在 [`LORA_COMPLIANCE`] 中出现的次数。
  #[must_use]
  pub fn count(self) -> usize {
    LORA_LICENSES.iter().filter(|&&l| l == self).count()
  }
}

/// [`LORA_COMPLIANCE`] 的四行下标：频段尺、图注与卡片都按名字取行，不依赖数组顺序。
pub const BAND_AMATEUR: usize = 0;
pub const BAND_ISM: usize = 1;
pub const BAND_METERING: usize = 2;
pub const BAND_ABROAD: usize = 3;

/// 与 [`LORA_COMPLIANCE`] 同序的执照身份：430–440 需执照；433.05–434.79 与 470–510 免执照；868 / 915 不适用。
pub const LORA_LICENSES: [LoraLicense; LORA_COMPLIANCE.len()] = [
  LoraLicense::Licensed,
  LoraLicense::Exempt,
  LoraLicense::Exempt,
  LoraLicense::NotApplicable,
];

/// 源行下标所属的执照身份；越界返回 `None`。
#[must_use]
pub fn license_of_index(index: usize) -> Option<LoraLicense> {
  LORA_LICENSES.get(index).copied()
}

/// 把 [`LORA_COMPLIANCE`] 的频段列拆成「范围 + 单位」。
#[must_use]
pub fn band_parts(raw: &str) -> (&str, &str) {
  match raw.strip_suffix(" MHz") {
    Some(range) => (range, "MHz"),
    None => (raw, ""),
  }
}

/// 频段尺上 433.05–434.79 MHz 子段在 430–440 MHz 内的左边界（30.5%）。
pub const ISM_SUBBAND_LEFT_PCT: f64 = 30.5;
/// 频段尺上 433.05–434.79 MHz 子段的宽度（17.4%）。
pub const ISM_SUBBAND_WIDTH_PCT: f64 = 17.4;

#[cfg(test)]
mod derived_tests {
  use super::*;

  #[test]
  fn identities_match_the_first_three_concepts() {
    assert_eq!(LoraIdentity::ALL.len(), 3);
    for (i, identity) in LoraIdentity::ALL.into_iter().enumerate() {
      assert_eq!(identity.concept_index(), i);
      assert_eq!(identity.concept(), LORA_CONCEPTS[i]);
    }
  }

  #[test]
  fn knobs_pair_concepts_and_params() {
    assert_eq!(LoraKnob::ALL.len(), 3);
    for (i, knob) in LoraKnob::ALL.into_iter().enumerate() {
      assert_eq!(knob.concept_index(), i + 3);
      assert_eq!(knob.param_index(), i);
      assert_eq!(knob.term(), LORA_CONCEPTS[i + 3].0);
      assert_eq!(knob.what(), LORA_CONCEPTS[i + 3].1);
      assert_eq!(knob.value(), LORA_PARAMS[i].1);
      assert_eq!(knob.trade(), LORA_PARAMS[i].2);
    }
    assert_eq!(LoraKnob::Sf.as_str(), "SF");
    assert_eq!(LoraKnob::Bw.as_str(), "BW");
    assert_eq!(LoraKnob::Cr.as_str(), "CR");
    assert_eq!(
      low_rate_param(),
      (
        LORA_PARAMS[LOW_RATE_PARAM].0,
        LORA_PARAMS[3].1,
        LORA_PARAMS[3].2
      )
    );
    assert_eq!(LOW_RATE_PARAM, 3);
  }

  #[test]
  fn sf_steps_follow_powers_of_two_and_rate_halving() {
    assert_eq!(LORA_PARAMS[0].1, format!("{SF_MIN}–{SF_MAX}"));
    assert_eq!(SF_STEPS.len(), 6);
    for (i, step) in SF_STEPS.iter().enumerate() {
      let sf = SF_MIN + i as u8;
      assert_eq!(step.sf, sf);
      assert_eq!(step.chips, 1u32 << sf);
    }
    assert_eq!(SF_STEPS[0].chips, 128);
    assert_eq!(SF_STEPS[5].chips, 4096);
    assert_eq!(SF_STEPS[0].speed, "1×");
    assert_eq!(SF_STEPS[5].speed, "1/32");
  }

  #[test]
  fn sf_ladder_uses_the_bandwidth_from_the_low_rate_example() {
    assert!(
      low_rate_param()
        .1
        .contains(&format!("{SF_EXAMPLE_BW_KHZ} kHz 下即 SF11 / SF12"))
    );
    assert_eq!(
      SF_STEPS.map(SfStep::low_rate),
      [false, false, false, false, true, true]
    );
    for step in SF_STEPS {
      assert_eq!(
        Some(step.low_rate()),
        crate::lora::low_data_rate_optimize_auto(step.sf, 125_000.0)
      );
    }
  }

  #[test]
  fn cr_ratios_and_bandwidth_ends_derive_from_source_rows() {
    assert_eq!(CR_RATIOS, [5, 6, 7, 8]);
    assert_eq!(
      LORA_PARAMS[2].1,
      CR_RATIOS
        .iter()
        .map(|d| format!("4/{d}"))
        .collect::<Vec<_>>()
        .join("、")
    );
    assert_eq!(CR_DATA_BITS, 4);
    let (low, high) = bandwidth_ends();
    assert_eq!(low, "62.5 kHz");
    assert_eq!(high, "500 kHz");
    assert!(LORA_PARAMS[1].1.contains(&format!("62.5–{}", high)));
    // 文案改坏（缺分隔符）时退化到同一串，不 panic。
    assert_eq!(
      split_bandwidth_ends("125 kHz"),
      ("125 kHz".to_owned(), "125 kHz".to_owned())
    );
    assert_eq!(
      split_bandwidth_ends("62.5–500"),
      ("62.5 kHz".to_owned(), "500".to_owned())
    );
  }

  #[test]
  fn licenses_and_band_parts_match_the_compliance_rows() {
    assert_eq!(LORA_LICENSES.len(), LORA_COMPLIANCE.len());
    assert!(LORA_COMPLIANCE[BAND_AMATEUR].0.starts_with("430–440"));
    assert!(LORA_COMPLIANCE[BAND_ISM].0.starts_with("433.05–434.79"));
    assert!(LORA_COMPLIANCE[BAND_METERING].0.starts_with("470–510"));
    assert!(LORA_COMPLIANCE[BAND_ABROAD].0.starts_with("868 / 915"));
    assert_eq!(LORA_LICENSES[BAND_AMATEUR], LoraLicense::Licensed);
    assert_eq!(LORA_LICENSES[BAND_ISM], LoraLicense::Exempt);
    assert_eq!(LORA_LICENSES[BAND_METERING], LoraLicense::Exempt);
    assert_eq!(LORA_LICENSES[BAND_ABROAD], LoraLicense::NotApplicable);
    assert_eq!(LoraLicense::Licensed.count(), 1);
    assert_eq!(LoraLicense::Exempt.count(), 2);
    assert_eq!(LoraLicense::NotApplicable.count(), 1);
    assert_eq!(license_of_index(0), Some(LoraLicense::Licensed));
    assert_eq!(license_of_index(1), Some(LoraLicense::Exempt));
    assert_eq!(license_of_index(2), Some(LoraLicense::Exempt));
    assert_eq!(license_of_index(3), Some(LoraLicense::NotApplicable));
    assert_eq!(license_of_index(4), None);
    assert_eq!(
      LORA_COMPLIANCE
        .iter()
        .map(|row| band_parts(row.0))
        .collect::<Vec<_>>(),
      [
        ("430–440", "MHz"),
        ("433.05–434.79", "MHz"),
        ("470–510", "MHz"),
        ("868 / 915", "MHz"),
      ]
    );
    assert_eq!(band_parts("no unit"), ("no unit", ""));
    let left = (433.05 - 430.0) / (440.0 - 430.0) * 100.0;
    let width = (434.79 - 433.05) / (440.0 - 430.0) * 100.0;
    assert!((left - ISM_SUBBAND_LEFT_PCT).abs() < 0.01);
    assert!((width - ISM_SUBBAND_WIDTH_PCT).abs() < 0.01);
  }
}
