//! 这里只核对词条与显示结果；元数据长度、标记与段数由 core 的测试覆盖。

use ham_web_core::sat_operation::{
  DOPPLER_TIPS, FM_STEPS, INVERT_RULES, SAT_DOPPLER_META, SAT_ETIQUETTE, SAT_ETIQUETTE_META,
  SAT_INVERT_META, SAT_PHASES, SAT_STEP_META, sat_segment_count,
};

use super::labels::*;
use crate::i18n::t;

/// 读者文案（页头、过境窗、面板说明 / 口径、读图注、卡片标题与读法注）用到的词条。
const PAGE_KEYS: &[&str] = &[
  "knowledge.so-kicker",
  "knowledge.so-title-en",
  "knowledge.so-intro",
  "knowledge.so-scope",
  "knowledge.so-readpath-final",
  "knowledge.so-phase-pre",
  "knowledge.so-phase-aos",
  "knowledge.so-pass-title",
  "knowledge.so-pass-aria",
  "knowledge.so-pass-phases-aria",
  "knowledge.so-pass-note",
  "knowledge.so-readout-steps",
  "knowledge.so-readout-steps-sub",
  "knowledge.so-readout-invert",
  "knowledge.so-readout-invert-sub",
  "knowledge.so-readout-doppler",
  "knowledge.so-readout-doppler-sub",
  "knowledge.so-readout-etiquette",
  "knowledge.so-readout-etiquette-sub",
  "knowledge.so-readout-strings",
  "knowledge.so-steps-meta",
  "knowledge.so-steps-intro",
  "knowledge.so-phasebar-aria",
  "knowledge.so-steps-aria",
  "knowledge.so-invert-meta",
  "knowledge.so-invert-intro",
  "knowledge.so-mirror-title",
  "knowledge.so-mirror-route",
  "knowledge.so-mirror-aria",
  "knowledge.so-mirror-legend-aria",
  "knowledge.so-mirror-legend-tx",
  "knowledge.so-mirror-legend-mirror",
  "knowledge.so-mirror-legend-rx",
  "knowledge.so-mirror-note",
  "knowledge.so-doppler-meta",
  "knowledge.so-doppler-intro",
  "knowledge.so-scope-title",
  "knowledge.so-scope-tag",
  "knowledge.so-doppler-aria",
  "knowledge.so-doppler-note",
  "knowledge.so-dop-note-aos",
  "knowledge.so-dop-note-tca",
  "knowledge.so-dop-note-los",
  "knowledge.so-doppler-notes-aria",
  "knowledge.so-etiquette-meta",
  "knowledge.so-etiquette-intro",
  "knowledge.so-dop-1-title",
  "knowledge.so-dop-2-title",
  "knowledge.so-dop-3-title",
  "knowledge.so-dop-4-title",
  "knowledge.so-eti-1-title",
  "knowledge.so-eti-2-title",
  "knowledge.so-eti-3-title",
  "knowledge.so-eti-4-title",
  "knowledge.satellite-operating",
  "knowledge.the-complete-qso-procedure",
  "knowledge.first-go-to",
  "knowledge.amateur-satellites",
  "knowledge.to-look-up-pass",
  "knowledge.so-steps-title",
  "knowledge.so-invert-title",
  "knowledge.so-doppler-title",
  "knowledge.so-etiquette-title",
  "knowledge.doppler-compensation",
  "knowledge.qso-format-and-etiquette",
  "knowledge.anz-scope-label",
  "knowledge.fl-readout-aria",
  "knowledge.dcm-fig-tag",
  "radio.uplink",
  "radio.downlink",
  "knowledge.dcm-step-count",
  "knowledge.wspr-segment-count",
  "exam.formula-item-count",
];

/// 读者文案不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let mut texts: Vec<String> = PAGE_KEYS.iter().map(|key| t(key)).collect();
  texts.extend([
    steps_title_text(),
    invert_title_text(),
    doppler_title_text(),
    etiquette_title_text(),
    steps_meta_text(),
    invert_meta_text(),
    doppler_meta_text(),
    etiquette_meta_text(),
    count_steps_text(),
    count_items_text(INVERT_RULES.len()),
    count_segments_text(),
    segment_formula_text(),
  ]);
  for text in texts {
    assert!(
      !text.trim().is_empty() && !text.contains("knowledge."),
      "{text}"
    );
    for forbidden in [
      "逐字照录",
      "照录",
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
      "不标数值",
      "独立路由",
      "不写 URL",
      "不落盘",
      "译键",
    ] {
      assert!(
        !text.contains(forbidden),
        "含设计期说明「{forbidden}」：{text}"
      );
    }
  }
}

/// 页面用到的词条都能解析，且没有把语义 key 当文案显示。
#[test]
fn every_page_label_resolves() {
  for key in PAGE_KEYS {
    let text = t(key);
    assert!(!text.is_empty() && text != *key, "缺少词条：{key}");
  }
  for key in PHASE_KEYS {
    let text = t(key);
    assert!(!text.is_empty() && text != key, "缺少词条：{key}");
  }
  for key in DOPPLER_TITLE_KEYS.iter().chain(ETIQUETTE_TITLE_KEYS.iter()) {
    let text = t(key);
    assert!(!text.is_empty() && text != *key, "缺少词条：{key}");
  }
}

/// 中文界面下：相位名与摘词映射的取值与 core 元数据逐字一致。
#[test]
fn chinese_labels_match_the_core_meta() {
  for (index, meta) in SAT_PHASES.iter().enumerate() {
    assert_eq!(t(phase_key(index)), meta.zh);
  }
  for (zh, key) in CHIP_KEYS {
    assert_eq!(t(key), zh, "摘词词条与 core 原值不一致：{zh}");
  }
  for phase in SAT_PHASES {
    assert!(!phase.en.is_empty() && !phase.short.is_empty() && !phase.step_short.is_empty());
  }
}

/// 含汉字的摘词都在映射表里，纯数字 / 缩写 / 符号类摘词按原样显示。
#[test]
fn chips_are_mapped_or_plain_codes() {
  let chips: Vec<&str> = SAT_STEP_META
    .iter()
    .flat_map(|meta| meta.keys.iter().copied())
    .chain(
      SAT_INVERT_META
        .iter()
        .flat_map(|meta| meta.keys.iter().copied()),
    )
    .chain(
      SAT_DOPPLER_META
        .iter()
        .flat_map(|meta| meta.keys.iter().copied()),
    )
    .chain(
      SAT_ETIQUETTE_META
        .iter()
        .flat_map(|meta| meta.keys.iter().copied()),
    )
    .collect();
  assert!(!chips.is_empty());
  for chip in chips {
    if has_han(chip) {
      let key = chip_key(chip).unwrap_or_else(|| panic!("摘词没有词条：{chip}"));
      assert_eq!(t(key), chip);
      assert_eq!(chip_text(chip), chip);
    } else {
      assert!(chip_key(chip).is_none(), "纯代码摘词不应登记：{chip}");
      assert_eq!(chip_text(chip), chip);
    }
  }
}

/// 页头计数、面板口径、段数算式与步骤名都由源表派生。
#[test]
fn counts_and_meta_are_derived() {
  assert_eq!(sat_segment_count(), 30);
  assert_eq!(FM_STEPS.len(), 6);
  assert_eq!(SAT_STEP_META.len(), FM_STEPS.len());
  assert!(count_steps_text().contains(&FM_STEPS.len().to_string()));
  assert!(count_items_text(INVERT_RULES.len()).contains(&INVERT_RULES.len().to_string()));
  assert!(count_segments_text().contains(&sat_segment_count().to_string()));
  assert!(steps_meta_text().contains(&FM_STEPS.len().to_string()));
  assert!(invert_meta_text().contains(&INVERT_RULES.len().to_string()));
  assert!(doppler_meta_text().contains(&DOPPLER_TIPS.len().to_string()));
  assert!(etiquette_meta_text().contains(&SAT_ETIQUETTE.len().to_string()));
  assert_eq!(segment_formula_text(), "12 + 10 + 4 + 4 = 30");
  for (index, (title, _)) in FM_STEPS.iter().enumerate() {
    let name = step_name_text(index);
    assert!(!name.is_empty() && name != *title, "{name}");
    assert!(!name.starts_with(char::is_numeric), "{name}");
  }
  assert_eq!(step_name_text(0), "查过境");
  assert_eq!(step_name_text(5), "结束让台");
  assert!(steps_title_text().starts_with("01 "));
  assert!(steps_title_text().contains("QSO SIX BEATS"));
  assert!(invert_title_text().starts_with("02 "));
  assert!(invert_title_text().contains("INVERTING TRANSPONDER"));
  assert!(doppler_title_text().starts_with("03 "));
  assert!(doppler_title_text().contains("DOPPLER TRACK"));
  assert!(etiquette_title_text().starts_with("04 "));
  assert!(etiquette_title_text().contains("OPERATING DISCIPLINE"));
  // 越界索引与映射表回落（不 panic）。
  assert_eq!(phase_key(SAT_PHASES.len()), phase_key(0));
  assert_eq!(doppler_title_key(DOPPLER_TIPS.len()), doppler_title_key(0));
  assert_eq!(
    etiquette_title_key(SAT_ETIQUETTE.len()),
    etiquette_title_key(0)
  );
}

/// 读者需要的读图提示保留：过境窗只画相位、镜像条不标频率、方向屏不表示真实 Hz。
#[test]
fn reader_hints_are_kept() {
  assert!(t("knowledge.so-pass-note").contains("不标时间"));
  assert!(t("knowledge.so-mirror-note").contains("不标具体频率"));
  assert!(t("knowledge.so-doppler-note").contains("Hz"));
  assert!(t("knowledge.so-doppler-aria").contains("Hz"));
  assert!(t("knowledge.so-steps-intro").contains("不是真实时刻"));
}
