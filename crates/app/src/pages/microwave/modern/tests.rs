//! 这里只核对词条与显示结果；元数据长度、频率尺落位与段数由 core 的测试覆盖。

use ham_web_core::microwave::{
  MICROWAVE_BANDS, MICROWAVE_CONCEPTS, MICROWAVE_TIPS, MW_BAND_META, MW_CONCEPT_META, MW_TIP_META,
  mw_segment_count,
};

use super::labels::*;
use super::tip_glyph::glyph_markup;
use crate::i18n::t;

/// 读者文案（导语、范围说明、读图注、面板口径与读数小注）不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let texts = [
    t("knowledge.mw-kicker"),
    t("knowledge.mw-title-en"),
    t("knowledge.mw-intro"),
    t("knowledge.mw-scope"),
    t("knowledge.mw-readpath-band"),
    t("knowledge.trx-readpath-chain"),
    t("knowledge.mw-link-title"),
    t("knowledge.mw-link-aria"),
    t("knowledge.mw-link-read-aria"),
    t("knowledge.mw-link-beam-sub"),
    t("knowledge.mw-link-aim-title"),
    t("knowledge.mw-link-aim-sub"),
    t("knowledge.mw-link-note"),
    t("knowledge.mw-readout-tips"),
    t("knowledge.mw-readout-concepts-sub"),
    t("knowledge.mw-readout-tips-sub"),
    t("knowledge.mw-bands-title"),
    t("knowledge.mw-bands-intro"),
    t("knowledge.mw-axis-title"),
    t("knowledge.mw-axis-range"),
    t("knowledge.mw-axis-aria"),
    t("knowledge.mw-axis-note"),
    t("knowledge.mw-chain-title"),
    t("knowledge.mw-chain-intro"),
    t("knowledge.mw-screen-title"),
    t("knowledge.mw-dish-aria"),
    t("knowledge.mw-legend-aria"),
    t("knowledge.mw-legend-dish"),
    t("knowledge.mw-legend-waveguide"),
    t("knowledge.mw-legend-aim"),
    t("knowledge.mw-figure-note"),
    t("knowledge.mw-tips-title"),
    t("knowledge.mw-tips-intro"),
    t("knowledge.mw-tip-title-aim"),
    t("knowledge.mw-tip-title-aperture"),
    t("knowledge.mw-tip-title-safety"),
    t("knowledge.dcm-fig-tag"),
    t("knowledge.anz-scope-label"),
    t("knowledge.flt-chip-label"),
    t("knowledge.pol-readpath-label"),
    t("knowledge.fl-readpath-aria"),
    t("knowledge.fl-readout-aria"),
    t("radio.band"),
    band_count_text(),
    concept_count_text(),
    tip_count_text(),
    segment_count_text(),
    intro_text(),
    bands_meta_text(),
    bands_intro_text(),
    axis_range_text(),
    axis_aria_text(),
    chain_meta_text(),
    tips_meta_text(),
    readout_bands_sub(),
    readout_concepts_sub(),
    readout_tips_sub(),
    readout_strings_sub(),
  ];
  for text in texts {
    assert!(
      !text.trim().is_empty() && !text.contains("knowledge."),
      "{text}"
    );
    for forbidden in [
      "逐字照录",
      "照录",
      "原句",
      "原文顺序",
      "顺序不变",
      "取自 core",
      "crates/",
      "路由外壳",
      "页尾",
      "版式状态",
      "数据契约",
      "族级参考",
      "STATIC",
      "SIG ·",
      "TOPIC_TOPS",
      "RELATED",
      "呈现派生",
      "设计标注",
      "独立路由",
      "不写 URL",
      "不落盘",
    ] {
      assert!(
        !text.contains(forbidden),
        "含设计期说明「{forbidden}」：{text}"
      );
    }
  }
}

/// 页面自己用的每条新词条与复用词条都能解析。
#[test]
fn every_page_label_resolves() {
  let keys = [
    "knowledge.mw-kicker",
    "knowledge.mw-title-en",
    "knowledge.rt-band-count",
    "knowledge.atv-op-tip-count",
    "knowledge.bc-stat-bands",
    "knowledge.mw-intro",
    "knowledge.mw-scope",
    "knowledge.mw-readpath-band",
    "knowledge.mw-tip-title-aim",
    "knowledge.mw-link-title",
    "knowledge.mw-link-aria",
    "knowledge.mw-link-read-aria",
    "knowledge.mw-link-beam-code",
    "knowledge.mw-link-beam-sub",
    "knowledge.mw-link-aim-code",
    "knowledge.mw-link-aim-title",
    "knowledge.mw-link-aim-sub",
    "knowledge.mw-link-note",
    "knowledge.mw-readout-tips",
    "knowledge.mw-readout-concepts-sub",
    "knowledge.mw-readout-tips-sub",
    "knowledge.mw-readout-strings-sub",
    "knowledge.mw-bands-title",
    "knowledge.mw-bands-meta",
    "knowledge.mw-bands-intro",
    "knowledge.mw-axis-title",
    "knowledge.mw-axis-range",
    "knowledge.mw-axis-aria",
    "knowledge.mw-axis-note",
    "knowledge.mw-chip-most-active",
    "knowledge.mw-chip-dish-main",
    "knowledge.mw-chip-narrow-beam",
    "knowledge.mw-chip-point-to-point",
    "knowledge.mw-chip-mmwave",
    "knowledge.mw-chip-wide-band",
    "knowledge.mw-chip-range-limited",
    "knowledge.mw-chain-title",
    "knowledge.mw-chain-meta",
    "knowledge.mw-chain-intro",
    "knowledge.mw-screen-title",
    "knowledge.mw-dish-aria",
    "knowledge.mw-legend-aria",
    "knowledge.mw-legend-dish",
    "knowledge.mw-legend-waveguide",
    "knowledge.mw-legend-aim",
    "knowledge.mw-figure-note",
    "knowledge.mw-key-dish",
    "knowledge.mw-key-waveguide",
    "knowledge.mw-key-aim",
    "knowledge.mw-tips-title",
    "knowledge.mw-tips-meta",
    "knowledge.mw-tips-intro",
    "knowledge.mw-tip-title-aperture",
    "knowledge.mw-tip-title-safety",
    "knowledge.mw-chip-beacon",
    "knowledge.mw-chip-field-strength",
    "knowledge.mw-chip-tens-km",
    "knowledge.mw-chip-small-dish",
    "knowledge.mw-chip-larger-aperture",
    "knowledge.mw-chip-local-contest",
    "knowledge.mw-chip-power-safety",
    "shell.microwave",
    "knowledge.10-ghz-parabolic-dishes",
    "knowledge.microwave-bands",
    "knowledge.trx-count-concepts",
    "knowledge.trx-readout-concepts",
    "knowledge.trx-readpath-chain",
    "knowledge.wspr-segment-count",
    "knowledge.bn-readout-segments",
    "knowledge.ft8-plate-key-contest",
    "knowledge.dcm-fig-tag",
    "knowledge.anz-scope-label",
    "knowledge.pol-readpath-label",
    "knowledge.fl-readpath-aria",
    "knowledge.fl-readout-aria",
    "radio.band",
    "exam.formula-item-count",
  ];
  for key in keys {
    let text = t(key);
    assert!(!text.is_empty() && text != key, "缺少词条：{key}");
  }
}

/// 中文界面下：摘词 / 摘词标题的取值与 core 元数据逐字一致。
#[test]
fn chinese_labels_match_the_core_meta() {
  for meta in MW_BAND_META {
    for chip in meta.chips {
      assert_eq!(t(band_chip_key(chip)), *chip);
    }
  }
  for meta in MW_CONCEPT_META {
    assert_eq!(t(concept_key_key(meta.key)), meta.key);
  }
  for meta in MW_TIP_META {
    assert_eq!(t(tip_title_key(meta.title)), meta.title);
    for key in meta.keys {
      assert_eq!(t(tip_key_key(key)), *key);
    }
  }
}

/// core 的每条派生值都在映射表里显式登记：core 新增条目时在此拦下，不会静默落到兜底词条。
#[test]
fn every_core_label_is_registered() {
  for meta in MW_BAND_META {
    for chip in meta.chips {
      assert!(
        BAND_CHIP_ENTRIES.iter().any(|(name, _)| name == chip),
        "波段摘词「{chip}」未在 labels.rs 登记"
      );
    }
  }
  for meta in MW_CONCEPT_META {
    assert!(
      CONCEPT_KEY_ENTRIES
        .iter()
        .any(|(name, _)| *name == meta.key),
      "概念摘词「{}」未在 labels.rs 登记",
      meta.key
    );
  }
  for meta in MW_TIP_META {
    assert!(
      TIP_TITLE_ENTRIES
        .iter()
        .any(|(name, _)| *name == meta.title),
      "要点标题「{}」未在 labels.rs 登记",
      meta.title
    );
    for key in meta.keys {
      assert!(
        TIP_KEY_ENTRIES.iter().any(|(name, _)| name == key),
        "要点摘词「{key}」未在 labels.rs 登记"
      );
    }
  }
  for (name, key) in BAND_CHIP_ENTRIES {
    assert_eq!(band_chip_key(name), key, "摘词映射错位：{name}");
  }
  for (name, key) in CONCEPT_KEY_ENTRIES {
    assert_eq!(concept_key_key(name), key, "摘词映射错位：{name}");
  }
  for (name, key) in TIP_TITLE_ENTRIES {
    assert_eq!(tip_title_key(name), key, "标题映射错位：{name}");
  }
  for (name, key) in TIP_KEY_ENTRIES {
    assert_eq!(tip_key_key(name), key, "摘词映射错位：{name}");
  }
}

/// 计数与口径都由源表长度派生，不写死数字。
#[test]
fn counts_and_meta_texts_derive_from_the_source_tables() {
  assert_eq!(
    band_count_text(),
    format!("{} 个波段", MICROWAVE_BANDS.len())
  );
  assert_eq!(
    concept_count_text(),
    format!("{} 个核心概念", MICROWAVE_CONCEPTS.len())
  );
  assert_eq!(
    tip_count_text(),
    format!("{} 条操作要点", MICROWAVE_TIPS.len())
  );
  assert_eq!(segment_count_text(), "18 段文字");
  assert!(intro_text().contains("3cm / 1.2cm / 6mm"));
  assert_eq!(
    bands_meta_text(),
    format!(
      "微波频段 · {} 段 · 波长 → 频率 → 用法",
      MICROWAVE_BANDS.len()
    )
  );
  assert_eq!(
    bands_intro_text(),
    "从 3cm 到 6mm：波长越短，频率越高。三段依次落在 10 / 24 / 47 GHz 附近；频率尺只标先后位置，每行给出频率范围与用法。"
  );
  assert_eq!(axis_range_text(), "8–52 GHz · 线性刻度 · 示意");
  assert_eq!(
    axis_aria_text(),
    "频率尺示意：3cm 约在 10 GHz、1.2cm 约在 24 GHz、6mm 约在 47 GHz；刻度只标位置，不按带宽画宽度。"
  );
  assert_eq!(
    chain_meta_text(),
    format!(
      "核心概念 · {} 条 · 抛物面 → 波导 → 对准",
      MICROWAVE_CONCEPTS.len()
    )
  );
  assert_eq!(
    tips_meta_text(),
    format!(
      "操作要点 · {} 条 · 顺序 / 口径 / 边界",
      MICROWAVE_TIPS.len()
    )
  );
  assert_eq!(readout_bands_sub(), "3cm / 1.2cm / 6mm");
  assert_eq!(readout_concepts_sub(), "抛物面 / 波导 / 对准");
  assert_eq!(readout_tips_sub(), "对准 / 口径 / 功率");
  assert_eq!(readout_strings_sub(), "9 + 6 + 3 = 18");
  assert_eq!(mw_segment_count(), 18);
}

/// 未知取值统一回落到各映射表的首项（与 core 元数据的首条一致）。
#[test]
fn unknown_labels_fall_back_to_the_first_entry() {
  assert_eq!(band_chip_key("unknown"), BAND_CHIP_ENTRIES[0].1);
  assert_eq!(concept_key_key("unknown"), CONCEPT_KEY_ENTRIES[0].1);
  assert_eq!(tip_title_key("unknown"), TIP_TITLE_ENTRIES[0].1);
  assert_eq!(tip_key_key("unknown"), TIP_KEY_ENTRIES[0].1);
}

/// 每枚要点字形都有标记（未知键回退为空串），页头链路台几何非空。
#[test]
fn every_tip_glyph_has_markup() {
  for meta in MW_TIP_META {
    assert!(
      !glyph_markup(meta.glyph).is_empty(),
      "字形缺失：{}",
      meta.glyph
    );
  }
  assert!(glyph_markup("unknown").is_empty());
  assert!(
    !ham_web_core::page_head_svg::mw_link_geometry(300.0)
      .markup
      .is_empty()
  );
}
