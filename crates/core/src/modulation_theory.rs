//! 调制理论：把信息加载到射频载波上的原理——调幅 / 调频的数学、带宽、
//! 调制指数与解调方式，是理解 SSB / AM / FM 与数字调制的基础。

use std::borrow::Cow;

use crate::text::{has_cjk, is_han};

pub mod wave;

/// 核心概念。
pub const MOD_CONCEPTS: &[(&str, &str)] = &[
  (
    "调制 Modulation",
    "用信息信号（基带）去改变载波的幅度、频率或相位，使信息便于天线辐射与传输。",
  ),
  (
    "载波 Carrier",
    "未调制的射频正弦波；频率高、便于天线高效辐射，本身不携带信息。",
  ),
  (
    "基带 Baseband",
    "原始的音频或数据信号，频谱从接近直流开始，必须搬移到射频才能有效辐射。",
  ),
  (
    "包络 Envelope",
    "已调波振幅的轮廓；AM 的包络直接反映音频，因此可用包络检波恢复。",
  ),
  (
    "边带 Sideband",
    "调制在载波频率上下两侧新生出的频率分量，真正承载信息。",
  ),
  (
    "调制指数 m / β",
    "信息改变载波的深度：AM 用调幅系数 m，FM 用 β = Δf / fm（峰值频偏 ÷ 音频频率）。",
  ),
];

/// 模拟调制方式对比。
pub const MOD_SCHEMES: &[(&str, &str, &str)] = &[
  (
    "AM 调幅",
    "m（0–100%）",
    "载波 + 上下两个边带。100% 调制时载波占 2/3 功率、每边带各占 1/6，承载信息的功率仅 1/3，效率低但解调简单。",
  ),
  (
    "DSB / SSB 单边带",
    "—",
    "先抑制载波（DSB），再抑制一个边带（SSB）。全部功率集中在单个边带，功率与带宽效率最高，是 HF 话音主力。",
  ),
  (
    "FM 调频",
    "β = Δf / fm",
    "幅度恒定、频率随音频变化；抗幅度噪声强、有捕获效应，但占用带宽大（见 Carson 公式）。",
  ),
  (
    "PM 调相",
    "β（相位偏移）",
    "相位随音频变化；许多标称“调频”的电台实际采用相位调制（发射标识 G3E）。",
  ),
];

/// 带宽与调制指数。
pub const MOD_BANDWIDTH: &[(&str, &str, &str)] = &[
  (
    "AM",
    "BW = 2 · fm(max)",
    "上下边带各占一段等于音频最高频率 fm 的频谱，总带宽为音频带宽的两倍（话音约 6 kHz）。",
  ),
  (
    "SSB",
    "BW ≈ fm(max)",
    "只传一个边带，带宽等于音频带宽（话音约 2.4–2.7 kHz）。",
  ),
  (
    "FM（Carson 公式）",
    "BW ≈ 2(Δf + fm)",
    "宽带 FM 占用带宽约为峰值频偏 Δf 与最高音频 fm 之和的两倍。",
  ),
  (
    "窄带 FM",
    "β < 1",
    "调制指数小于 1，带宽接近 2 · fm，常用于对讲与低速数据。",
  ),
];

/// FM 的四个关键效应。
pub const FM_EFFECTS: &[(&str, &str)] = &[
  (
    "捕获效应 Capture",
    "FM 解调时较强信号压制较弱信号，强弱幅度比约 2:1（数 dB）以上时强台完全胜出——这既是同频“盖台”的原因，也是 FM 同频复用受限的根源。",
  ),
  (
    "门限效应 Threshold",
    "输入信噪比低于约 10 dB 的门限时，鉴频器输出信噪比急剧恶化（出现脉冲噪声“噼啪”声），故弱信号宜用窄带或改用 SSB。",
  ),
  (
    "信噪比改善",
    "宽带 FM 靠增大调制指数换取输出信噪比改善（大 β 时改善量约正比于 β²，即约 3β²）；代价是占用带宽变宽。",
  ),
  (
    "预加重 / 去加重",
    "发射端预加重提升音频高频（时间常数 75 µs 美制 / 50 µs 欧制），接收端去加重等量衰减，从而改善高频信噪比。",
  ),
];

/// 解调（检波）方式。
pub const DEMOD_METHODS: &[(&str, &str, &str)] = &[
  (
    "包络检波",
    "AM",
    "二极管 + RC 低通，取出已调波包络即恢复音频，简单但要求载波足够强。",
  ),
  (
    "乘积（同步）检波",
    "DSB / SSB",
    "本地恢复的载波与接收信号相乘再低通；SSB 常用拍频振荡器（BFO）注入，因此需要稳定 BFO。",
  ),
  (
    "鉴频器",
    "FM",
    "把频率变化转换为幅度变化（Foster-Seeley / 比例鉴频器），或用 PLL 锁相解调。",
  ),
  (
    "相干解调",
    "数字 PSK / QAM",
    "用与发端同频同相的本地载波相乘，配合载波恢复环（如 Costas 环）。",
  ),
];

/// 要点。
pub const MOD_TIPS: &[&str] = &[
  "同一种信息（话音）用不同调制方式，占用带宽与所需功率差别很大：SSB 最省带宽与功率，FM 最费带宽但抗噪最好。",
  "AM 的“功率利用率”指信息功率占总功率的比例，100% 调制时也只有 1/3，故同等信息功率下 SSB 明显更省电（常记作效率约高 4 倍 / 6 dB）。",
  "调制指数决定占用带宽：AM 过调制会产生谐波与邻道干扰，FM 频偏过大同样会超出允许带宽。",
  "用「带宽」与「信噪比」两个维度比较调制方式，就能理解为何 HF 远距离用 SSB、VHF 本地用 FM。",
];

/// 顺序与 [`MOD_SCHEMES`] 一致，双边带与单边带共用一条原文。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Scheme {
  Am,
  DsbSsb,
  Fm,
  Pm,
}

impl Scheme {
  /// 源名中的方式缩写不随界面语言变化。
  #[must_use]
  pub fn code(self) -> &'static str {
    split_source_code(MOD_SCHEMES[self as usize].0).0
  }
}

/// 双边带与单边带两个缩写按原文顺序分别标注。
#[must_use]
pub fn sideband_codes() -> Option<(&'static str, &'static str)> {
  Scheme::DsbSsb.code().split_once(" / ")
}

/// 按首个汉字拆分源名，保留 `DSB / SSB` 内部的空格。
#[must_use]
pub fn split_source_code(source: &str) -> (&str, &str) {
  let (code, label) = source.split_at(source.find(is_han).unwrap_or(source.len()));
  (code.trim(), label.trim())
}

/// 只提取译名开头的完整缩写；翻译调整了语序时整段保留，不额外补缩写。
#[must_use]
pub fn scheme_parts<'s, 'l>(source: &'s str, localized: &'l str) -> (&'s str, &'l str) {
  let (code, _) = split_source_code(source);
  match localized
    .strip_prefix(code)
    .and_then(|s| s.strip_prefix(' '))
  {
    Some(label) => (code, label.trim()),
    None => ("", localized.trim()),
  }
}

/// 中文词头后的拉丁名或符号单列；中文组合词和纯译文保持整段。
#[must_use]
pub fn split_term(localized: &str) -> (&str, Option<&str>) {
  match localized.split_once(' ') {
    Some((head, tail)) if has_cjk(head) && !tail.is_empty() && !has_cjk(tail) => (head, Some(tail)),
    _ => (localized, None),
  }
}

/// 由同一参数组的方式源名派生缩写串；单项直接借用原文。
#[must_use]
pub fn param_modes_text(schemes: &[Scheme]) -> Cow<'static, str> {
  let (mut text, rest) = match schemes {
    [] => return Cow::Borrowed(""),
    [only] => return Cow::Borrowed(only.code()),
    [first, second, rest @ ..] => ([first.code(), second.code()].join(" · "), rest),
  };
  for scheme in rest {
    text.push_str(" · ");
    text.push_str(scheme.code());
  }
  Cow::Owned(text)
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn modulation_data_populated() {
    assert!(MOD_CONCEPTS.len() >= 5);
    assert!(MOD_SCHEMES.len() >= 4);
    assert!(MOD_BANDWIDTH.len() >= 4);
    assert!(FM_EFFECTS.len() >= 4);
    assert!(DEMOD_METHODS.len() >= 4);
    assert!(!MOD_TIPS.is_empty());
    // Carson 公式与 SSB 带宽应出现在带宽表中。
    assert!(
      MOD_BANDWIDTH
        .iter()
        .any(|(_, f, _)| f.contains("2(Δf + fm)"))
    );
  }

  #[test]
  fn source_code_splits_at_the_first_han_character() {
    assert_eq!(split_source_code(MOD_SCHEMES[1].0), ("DSB / SSB", "单边带"));
    assert_eq!(split_source_code(" AM 㐀"), ("AM", "㐀"));
    assert_eq!(split_source_code(" FM "), ("FM", ""));
    assert_eq!(split_source_code("调幅"), ("", "调幅"));
  }

  #[test]
  fn scheme_parts_strip_only_a_complete_prefix() {
    for &(name, _, _) in MOD_SCHEMES {
      assert_eq!(scheme_parts(name, name), split_source_code(name));
    }
    assert_eq!(
      scheme_parts("AM 调幅", "AM (amplitude modulation)"),
      ("AM", "(amplitude modulation)")
    );
    assert_eq!(
      scheme_parts("DSB / SSB 单边带", "DSB / SSB de banda lateral única"),
      ("DSB / SSB", "de banda lateral única")
    );
    assert_eq!(scheme_parts("AM 调幅", "AMX mode"), ("", "AMX mode"));
    assert_eq!(
      scheme_parts("AM 调幅", " Modulación AM "),
      ("", "Modulación AM")
    );
  }

  #[test]
  fn bilingual_terms_keep_only_non_cjk_suffixes_separate() {
    assert_eq!(split_term("载波 Carrier"), ("载波", Some("Carrier")));
    assert_eq!(split_term("调制指数 m / β"), ("调制指数", Some("m / β")));
    assert_eq!(
      split_term("捕获效应 Capture"),
      ("捕获效应", Some("Capture"))
    );
    for term in [
      "预加重 / 去加重",
      "载波 （Carrier）",
      "载波 ",
      "Carrier",
      "Capture effect",
    ] {
      assert_eq!(split_term(term), (term, None));
    }
  }

  #[test]
  fn mode_codes_follow_the_source_rows_without_copying_single_codes() {
    assert_eq!(sideband_codes(), Some(("DSB", "SSB")));
    assert_eq!(param_modes_text(&[]), "");
    assert_eq!(
      param_modes_text(&[Scheme::Am, Scheme::DsbSsb]),
      "AM · DSB / SSB"
    );
    assert!(matches!(
      param_modes_text(&[Scheme::Fm]),
      Cow::Borrowed("FM")
    ));
    assert!(matches!(
      param_modes_text(&[Scheme::Pm]),
      Cow::Borrowed("PM")
    ));
  }
}
