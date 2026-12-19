//! LoRa / Meshtastic / AREDN（现代风）：按设计板 `pg_lora` 落成 S9「数据网身份梯」
//! （DATA NET IDENTITY LADDER）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 / 副标题 / 范围说明 +
//! 静态标签、320px 三种数据网身份梯）→ 身份三读（LoRa / Meshtastic / AREDN 三张
//! 技术卡，SF / BW / CR 不在此重复）→ 调制台（SF / BW / CR 三旋钮 + SF7–SF12
//! 六阶阶梯 + 低速率优化通栏）→ 频段与法律身份（嵌套 ISM 子段的频段尺 + 4 张
//! 执照卡 2×2）→ 要点（5 行序号 + 派生标签 + 原文）。
//!
//! 数据口径：6 条概念、4 条参数、4 条合规与 5 条要点全部来自
//! `ham_web_core::lora_knowledge`（编译期常量）；中文原文经 `kt_tracked` 走知识库
//! 词典。身份拆分、SF 阶梯、带宽梯度、编码率格子、频段尺与标签只是呈现派生，
//! 原文整句仍完整显示；所有计数由数组长度派生。页面无输入 / 判分 / 筛选 / 存储 /
//! 请求；`/lora` 未登记自测与相关主题，页尾不出现外壳块；设计板专用的版式状态 /
//! 数据契约 / 族级参考 / 页尾位置面板不进产品页。

mod band_card;
mod band_rail;
mod bands_panel;
mod bench_panel;
mod bw_glyph;
mod cr_glyph;
mod head;
mod identities_panel;
mod identity_card;
mod identity_glyph;
mod knob_card;
mod layer_monitor;
mod page;
mod panel_foot;
mod sf_glyph;
mod tips_panel;

use crate::i18n::{pair, t, tf, tp};
use ham_web_core::lora_knowledge::{
  BAND_ABROAD, BAND_AMATEUR, BAND_ISM, BAND_METERING, ISM_SUBBAND_LEFT_PCT, ISM_SUBBAND_WIDTH_PCT,
  LORA_COMPLIANCE, LORA_CONCEPTS, LORA_PARAMS, LORA_TIPS, LoraIdentity, LoraKnob, LoraLicense,
  SF_EXAMPLE_BW_KHZ, SF_STEPS, band_parts, license_of_index,
};

pub(crate) use page::ModernLoraPage;

/// 身份卡示意图形种类（与 [`LoraIdentity::ALL`] 一一对应）。
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum GlyphKind {
  Chirp,
  Mesh,
  Backbone,
}

impl GlyphKind {
  pub(super) const fn as_str(self) -> &'static str {
    match self {
      Self::Chirp => "chirp",
      Self::Mesh => "mesh",
      Self::Backbone => "backbone",
    }
  }
}

/// 一种数据网身份的展示派生信息（角色、身份标签、色轨、英文全称、英文小标与事实标签）。
pub(super) struct IdentityMeta {
  pub role_key: &'static str,
  pub identity_key: &'static str,
  pub tone: &'static str,
  pub latin: &'static str,
  pub meta: &'static str,
  pub glyph: GlyphKind,
  pub facts: [&'static str; 3],
}

/// 与 [`LoraIdentity::ALL`] 同序：LoRa → Meshtastic → AREDN。
pub(super) const IDENTITY_META: [IdentityMeta; LoraIdentity::ALL.len()] = [
  IdentityMeta {
    role_key: "rpg.station-modulation",
    identity_key: "knowledge.lor-id-lora",
    tone: "blue",
    latin: "LONG RANGE",
    meta: "CSS",
    glyph: GlyphKind::Chirp,
    facts: [
      "knowledge.lor-fact-css",
      "knowledge.lor-fact-rate",
      "knowledge.lor-fact-low-speed",
    ],
  },
  IdentityMeta {
    role_key: "knowledge.lor-role-mesh",
    identity_key: "knowledge.lor-id-meshtastic",
    tone: "green",
    latin: "MESH",
    meta: "ISM",
    glyph: GlyphKind::Mesh,
    facts: [
      "knowledge.mdm-license-open",
      "knowledge.lor-fact-offgrid",
      "knowledge.lor-fact-ism",
    ],
  },
  IdentityMeta {
    role_key: "knowledge.lor-role-backbone",
    identity_key: "knowledge.lor-id-aredn",
    tone: "gold",
    latin: "AMATEUR RADIO EMERGENCY DATA NETWORK",
    meta: "2.4 / 5.8 GHz",
    glyph: GlyphKind::Backbone,
    facts: [
      "knowledge.lor-fact-ghz",
      "knowledge.lor-fact-reflash",
      "knowledge.lor-fact-backbone",
    ],
  },
];

/// 三个旋钮的英文小标（与 [`LoraKnob::ALL`] 同序）。
pub(super) const KNOB_LATINS: [&str; LoraKnob::ALL.len()] =
  ["SPREADING FACTOR", "BANDWIDTH", "CODING RATE"];

/// 四张频段卡的「功率 / 适用」派生短语（与 [`LORA_COMPLIANCE`] 同序）。
pub(super) const BAND_POWER_KEYS: [&str; LORA_COMPLIANCE.len()] = [
  "knowledge.lor-band-power-430",
  "knowledge.lor-band-power-ism",
  "knowledge.lor-band-power-metering",
  "knowledge.lor-band-power-abroad",
];

/// 频段尺的一段：源行下标、角色标签与版面跨距权重。
pub(super) struct RailSegment {
  pub band_index: usize,
  pub role_key: &'static str,
  pub span: u8,
}

/// 频段尺三段：430–440（内含 ISM 子段）→ 470–510 → 868 / 915；跨距 10 / 18 / 8 非等比。
pub(super) const RAIL_SEGMENTS: [RailSegment; 3] = [
  RailSegment {
    band_index: BAND_AMATEUR,
    role_key: "knowledge.lor-rail-role-amateur",
    span: 10,
  },
  RailSegment {
    band_index: BAND_METERING,
    role_key: "knowledge.lor-rail-role-metering",
    span: 18,
  },
  RailSegment {
    band_index: BAND_ABROAD,
    role_key: "knowledge.lor-rail-role-abroad",
    span: 8,
  },
];

/// 五条要点的派生标签（下标与 `LORA_TIPS` 对应）。
pub(super) const TIP_TAG_KEYS: [&str; LORA_TIPS.len()] = [
  "common.uses",
  "knowledge.lor-tip-tag-boundary",
  "knowledge.lor-tip-tag-role",
  "knowledge.lor-tip-tag-coexist",
  "knowledge.lor-tip-tag-currency",
];

/// 执照身份的可见标签。
pub(super) fn license_key(license: LoraLicense) -> &'static str {
  match license {
    LoraLicense::Licensed => "knowledge.lor-band-license-licensed",
    LoraLicense::Exempt => "knowledge.lor-band-license-exempt",
    LoraLicense::NotApplicable => "knowledge.lor-band-license-na",
  }
}

/// 执照身份对应的色轨语气：需执照金 / 免执照绿 / 不适用中性虚线。
pub(super) fn license_tone(license: LoraLicense) -> &'static str {
  match license {
    LoraLicense::Licensed => "gold",
    LoraLicense::Exempt => "green",
    LoraLicense::NotApplicable => "muted",
  }
}

/// 带数量的词条种类。`tp` 的 key 保持字面量，`check-i18n` 靠它核对复数变体。
#[derive(Clone, Copy)]
pub(super) enum CountKind {
  Concept,
  Param,
  Band,
  Tip,
}

/// 按当前语言选复数词形并填入唯一的 `{}`。
pub(super) fn count_text(kind: CountKind, count: usize) -> String {
  let n = count.to_string();
  match kind {
    CountKind::Concept => tp("knowledge.mdm-concept-count", count, &[&n]),
    CountKind::Param => tp("knowledge.lor-param-count", count, &[&n]),
    CountKind::Band => tp("knowledge.lor-band-count", count, &[&n]),
    CountKind::Tip => tp("knowledge.lc-tip-count", count, &[&n]),
  }
}

/// 页头读数：`6 概念 · 4 参数 · 4 频段 · 5 要点`（与设计板同序）。
pub(super) fn summary_text() -> String {
  pair(
    &pair(
      &pair(
        &count_text(CountKind::Concept, LORA_CONCEPTS.len()),
        &count_text(CountKind::Param, LORA_PARAMS.len()),
      ),
      &count_text(CountKind::Band, LORA_COMPLIANCE.len()),
    ),
    &count_text(CountKind::Tip, LORA_TIPS.len()),
  )
}

/// 身份梯右上角序号范围：`03–01`（随身份条数派生）。
pub(super) fn monitor_range_text() -> String {
  format!("{:02}–01", LoraIdentity::ALL.len())
}

/// 身份三读面板头口径：`3 技术 · 6 概念去重`。
pub(super) fn identities_meta_text() -> String {
  let technologies = LoraIdentity::ALL.len();
  let concepts = LORA_CONCEPTS.len();
  tp(
    "knowledge.lor-identities-meta",
    technologies,
    &[&technologies.to_string(), &concepts.to_string()],
  )
}

/// 调制台面板头口径：`3 旋钮 + SF 阶梯 · 4 参数`。
pub(super) fn bench_meta_text() -> String {
  let knobs = LoraKnob::ALL.len();
  let params = LORA_PARAMS.len();
  tp(
    "knowledge.lor-bench-meta",
    knobs,
    &[&knobs.to_string(), &params.to_string()],
  )
}

/// 频段面板头口径：`4 频段 · 需执照 1 · 免执照 2 · 境外 1`。
pub(super) fn bands_meta_text() -> String {
  let total = LORA_COMPLIANCE.len();
  let licensed = LoraLicense::Licensed.count().to_string();
  let exempt = LoraLicense::Exempt.count().to_string();
  let outside = LoraLicense::NotApplicable.count().to_string();
  tp(
    "knowledge.lor-bands-meta",
    total,
    &[&total.to_string(), &licensed, &exempt, &outside],
  )
}

/// 身份面板脚注：三条技术条目逐字照录原文，角色与身份标签是呈现派生。
pub(super) fn identities_foot_text() -> String {
  t("knowledge.lor-identities-foot")
}

/// 调制台脚注：SF 阶梯的码片数与相对速率是呈现派生。
pub(super) fn bench_foot_text() -> String {
  t("knowledge.lor-bench-foot")
}

/// 频段面板脚注：频段尺只示意位置与嵌套关系。
pub(super) fn bands_foot_text() -> String {
  t("knowledge.lor-bands-foot")
}

/// 要点脚注：标签词条与正文条数。
pub(super) fn tips_foot_text() -> String {
  crate::kit_modern::five_tip_foot(TIP_TAG_KEYS)
}

/// SF 阶梯读屏说明：两端 SF 与低速率档位都由阶梯常量派生。
pub(super) fn sf_aria_text() -> String {
  let low = SF_STEPS[0].sf.to_string();
  let high = SF_STEPS[SF_STEPS.len() - 1].sf.to_string();
  let low_rates = SF_STEPS
    .iter()
    .filter(|step| step.low_rate())
    .map(|step| format!("SF{}", step.sf))
    .collect::<Vec<_>>()
    .join(" / ");
  tf(
    "knowledge.lor-sf-aria",
    &[&low, &high, &SF_EXAMPLE_BW_KHZ.to_string(), &low_rates],
  )
}

/// 频段尺读屏说明：四个频段范围取自合规常量。
pub(super) fn rail_aria_text() -> String {
  let ranges: [&str; 4] = [
    band_parts(LORA_COMPLIANCE[BAND_AMATEUR].0).0,
    band_parts(LORA_COMPLIANCE[BAND_ISM].0).0,
    band_parts(LORA_COMPLIANCE[BAND_METERING].0).0,
    band_parts(LORA_COMPLIANCE[BAND_ABROAD].0).0,
  ];
  tf("knowledge.lor-rail-aria", &ranges)
}

/// 频段尺图注：内嵌 ISM 子段与业余段范围取自合规常量。
pub(super) fn rail_caption_text() -> String {
  let ism = band_parts(LORA_COMPLIANCE[BAND_ISM].0).0;
  let amateur = band_parts(LORA_COMPLIANCE[BAND_AMATEUR].0).0;
  tf("knowledge.lor-rail-caption", &[ism, amateur])
}

/// 频段尺内嵌 ISM 子段的位置（左边界与宽度百分比）。
pub(super) fn rail_inner_style() -> String {
  format!("left:{ISM_SUBBAND_LEFT_PCT:.1}%;width:{ISM_SUBBAND_WIDTH_PCT:.1}%")
}

/// 频段尺某段的执照语气（由 [`license_of_index`] 派生）。
pub(super) fn rail_segment_tone(band_index: usize) -> &'static str {
  license_of_index(band_index).map_or("muted", license_tone)
}

#[cfg(test)]
mod tests {
  use super::*;
  use ham_web_core::lora_knowledge::{CR_RATIOS, LoraIdentity};

  #[test]
  fn counts_match_the_core_tables() {
    assert_eq!(summary_text(), "6 概念 · 4 参数 · 4 频段 · 5 要点");
    assert_eq!(identities_meta_text(), "3 技术 · 6 概念去重");
    assert_eq!(bench_meta_text(), "3 旋钮 + SF 阶梯 · 4 参数");
    assert_eq!(bands_meta_text(), "4 频段 · 需执照 1 · 免执照 2 · 境外 1");
    assert_eq!(monitor_range_text(), "03–01");
  }

  #[test]
  fn footnotes_quote_the_source_and_name_derived_parts() {
    assert!(identities_foot_text().contains("逐字照录原文"));
    assert!(identities_foot_text().contains("SF / BW / CR"));
    assert!(bench_foot_text().contains("逐字照录原文"));
    assert!(bench_foot_text().contains("2^SF"));
    assert!(bands_foot_text().contains("逐字照录原文"));
    assert!(bands_foot_text().contains("430–440"));
    assert_eq!(
      tips_foot_text(),
      "标签（用途 / 边界 / 网络角色 / 并存 / 时效）是呈现派生；5 条正文逐字照录原文，顺序不变。"
    );
  }

  #[test]
  fn identity_meta_stays_aligned_with_the_core_identities() {
    assert_eq!(IDENTITY_META.len(), LoraIdentity::ALL.len());
    assert_eq!(LoraIdentity::ALL[0].concept().0, "LoRa");
    assert_eq!(LoraIdentity::ALL[1].concept().0, "Meshtastic");
    assert_eq!(LoraIdentity::ALL[2].concept().0, "AREDN");
    let tones: Vec<&str> = IDENTITY_META.iter().map(|m| m.tone).collect();
    assert_eq!(tones, ["blue", "green", "gold"]);
    assert_eq!(
      IDENTITY_META.each_ref().map(|m| m.latin),
      ["LONG RANGE", "MESH", "AMATEUR RADIO EMERGENCY DATA NETWORK"]
    );
    assert_eq!(
      IDENTITY_META.each_ref().map(|m| m.glyph),
      [GlyphKind::Chirp, GlyphKind::Mesh, GlyphKind::Backbone]
    );
    for meta in &IDENTITY_META {
      for key in meta.facts {
        assert!(!t(key).is_empty(), "事实标签 {key} 应有译文");
      }
    }
  }

  #[test]
  fn knobs_bands_and_tips_keep_core_order() {
    assert_eq!(KNOB_LATINS.len(), LoraKnob::ALL.len());
    assert_eq!(BAND_POWER_KEYS.len(), LORA_COMPLIANCE.len());
    assert_eq!(RAIL_SEGMENTS.len(), 3);
    assert_eq!(RAIL_SEGMENTS.each_ref().map(|s| s.span), [10, 18, 8]);
    assert_eq!(
      RAIL_SEGMENTS
        .each_ref()
        .map(|s| rail_segment_tone(s.band_index)),
      ["gold", "green", "muted"]
    );
    assert_eq!(
      [
        LoraLicense::Licensed,
        LoraLicense::Exempt,
        LoraLicense::NotApplicable
      ]
      .each_ref()
      .map(|l| license_key(*l)),
      [
        "knowledge.lor-band-license-licensed",
        "knowledge.lor-band-license-exempt",
        "knowledge.lor-band-license-na",
      ]
    );
    assert_eq!(TIP_TAG_KEYS.len(), LORA_TIPS.len());
    let tags: Vec<String> = TIP_TAG_KEYS.iter().map(|k| t(k)).collect();
    assert_eq!(tags, ["用途", "边界", "网络角色", "并存", "时效"]);
    assert_eq!(CR_RATIOS, [5, 6, 7, 8]);
    assert_eq!(rail_inner_style(), "left:30.5%;width:17.4%");
    assert_eq!(
      sf_aria_text(),
      "SF7 到 SF12 的扩频因子阶梯：每符号码片数按 2 的 SF 次方增加，符号速率每级减半；带宽为 125 kHz 时，SF11 / SF12 建议开启低速率优化"
    );
    assert!(rail_aria_text().contains("430–440"));
    assert!(rail_caption_text().contains("433.05–434.79"));
  }

  #[test]
  fn band_power_phrases_quote_the_compliance_source() {
    for (index, key) in BAND_POWER_KEYS.iter().enumerate() {
      let phrase = t(key);
      assert!(
        LORA_COMPLIANCE[index].2.contains(&phrase),
        "第 {index} 张卡的功率短语「{phrase}」应逐字来自合规原文"
      );
    }
  }
}
