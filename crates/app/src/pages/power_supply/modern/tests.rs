//! 这里只核对词条与显示结果；拆段、分色、摘词与段数由 core 的测试覆盖。

use ham_web_core::power_supply::{
  SUPPLY_CHECK_META, SUPPLY_CONCEPTS, SUPPLY_TYPES, supply_segment_count,
};

use super::labels::*;
use crate::i18n::t;

/// 读者文案（导语、面板口径、读数小注、读法、母线示意的语义名与注记）不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let texts = [
    t("knowledge.pws-kicker"),
    t("knowledge.pws-title-en"),
    t("knowledge.pws-intro"),
    t("knowledge.pws-readpath-topology"),
    t("knowledge.pws-readpath-bus"),
    t("knowledge.pws-readpath-wire"),
    t("knowledge.pws-scope"),
    t("knowledge.pws-side-note"),
    t("knowledge.pws-net-title"),
    t("knowledge.pws-net-flag"),
    t("knowledge.pws-net-bus-cap"),
    t("knowledge.pws-net-load-en"),
    t("knowledge.pws-net-note"),
    t("knowledge.pws-readout-types"),
    t("knowledge.pws-readout-bus"),
    t("knowledge.pws-readout-concepts"),
    t("knowledge.pws-readout-checks"),
    t("knowledge.pws-readout-types-sub"),
    t("knowledge.pws-readout-concepts-sub"),
    t("knowledge.pws-readout-checks-sub"),
    t("knowledge.pws-types-title"),
    t("knowledge.pws-types-meta"),
    t("knowledge.pws-types-intro"),
    t("knowledge.pws-legend-aria"),
    t("knowledge.pws-legend-gain"),
    t("knowledge.pws-legend-cost"),
    t("knowledge.pws-legend-stage"),
    t("knowledge.pws-rail-title"),
    t("knowledge.pws-rail-meta"),
    t("knowledge.pws-rail-intro"),
    t("knowledge.pws-rail-foot"),
    t("knowledge.pws-fig-12v"),
    t("knowledge.pws-fig-float"),
    t("knowledge.pws-trace-switch"),
    t("knowledge.pws-fig-wire"),
    t("knowledge.pws-fig-limit"),
    t("knowledge.pws-checks-title"),
    t("knowledge.pws-checks-intro"),
    t("knowledge.pws-check-flag"),
    t("knowledge.pws-check-key-margin"),
    t("knowledge.pws-check-key-wire"),
    t("knowledge.pws-tag-base"),
    t("knowledge.pws-tag-portable"),
    t("knowledge.pws-tag-lifepo4"),
    t("knowledge.pws-tag-hf-rx"),
    t("knowledge.pws-tag-rated-current"),
    t("knowledge.pws-tag-max-tx-current"),
    t("knowledge.pws-tag-headroom"),
    t("knowledge.pws-tag-gauge"),
    t("knowledge.pws-tag-crimp"),
    t("knowledge.pws-tag-drop-heat"),
    type_count_text(),
    concept_count_text(),
    check_count_text(),
    segment_count_text(),
    intro_text(),
    net_aria_text(),
    types_meta_text(),
    rail_meta_text(),
    checks_meta_text(),
    readout_types_sub(),
    readout_bus_sub(),
    readout_concepts_sub(),
    readout_checks_sub(),
    stage_hint_text(SUPPLY_TYPES[0].1),
    stage_hint_text(SUPPLY_TYPES[2].1),
  ];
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
    "knowledge.pws-kicker",
    "knowledge.pws-title-en",
    "knowledge.pws-count-types",
    "knowledge.pws-intro",
    "knowledge.pws-readpath-topology",
    "knowledge.pws-readpath-bus",
    "knowledge.pws-readpath-wire",
    "knowledge.pws-scope",
    "knowledge.pws-side-note",
    "knowledge.pws-net-title",
    "knowledge.pws-net-flag",
    "knowledge.pws-net-aria",
    "knowledge.pws-net-bus-cap",
    "knowledge.pws-net-load-en",
    "knowledge.pws-net-note",
    "knowledge.pws-readout-types",
    "knowledge.pws-readout-bus",
    "knowledge.pws-readout-concepts",
    "knowledge.pws-readout-checks",
    "knowledge.pws-readout-types-sub",
    "knowledge.pws-readout-concepts-sub",
    "knowledge.pws-readout-checks-sub",
    "knowledge.pws-types-title",
    "knowledge.pws-types-meta",
    "knowledge.pws-types-intro",
    "knowledge.pws-legend-aria",
    "knowledge.pws-legend-gain",
    "knowledge.pws-legend-cost",
    "knowledge.pws-legend-stage",
    "knowledge.pws-rail-title",
    "knowledge.pws-rail-meta",
    "knowledge.pws-rail-intro",
    "knowledge.pws-rail-foot",
    "knowledge.pws-fig-12v",
    "knowledge.pws-fig-float",
    "knowledge.pws-trace-switch",
    "knowledge.pws-fig-wire",
    "knowledge.pws-fig-limit",
    "knowledge.pws-checks-title",
    "knowledge.pws-checks-intro",
    "knowledge.pws-check-flag",
    "knowledge.pws-check-key-margin",
    "knowledge.pws-check-key-wire",
    "knowledge.pws-tag-base",
    "knowledge.pws-tag-portable",
    "knowledge.pws-tag-lifepo4",
    "knowledge.pws-tag-hf-rx",
    "knowledge.pws-tag-rated-current",
    "knowledge.pws-tag-max-tx-current",
    "knowledge.pws-tag-headroom",
    "knowledge.pws-tag-gauge",
    "knowledge.pws-tag-crimp",
    "knowledge.pws-tag-drop-heat",
    "shell.power-supplies",
    "tools.linear-supplies-switch-mode",
    "common.principle",
    "common.power-supply-types",
    "exam.reference-phrases-col-scene",
    "knowledge.anz-tag-noise",
    "knowledge.anz-scope-label",
    "knowledge.mdt-role-output",
    "knowledge.dvn-hop-radio",
    "knowledge.aa-aperture-flag",
    "knowledge.pw-bus-reading",
    "knowledge.pw-readout-bus-sub",
    "knowledge.pt-chip-choke",
    "knowledge.cn-word-shield",
    "knowledge.wspr-segment-count",
    "exam.confusables-concepts-count",
    "knowledge.cw-tip-count",
    "knowledge.rst-level-count",
    "knowledge.exam-comparison-count-systems",
    "knowledge.pol-readpath-label",
    "knowledge.fl-readpath-aria",
    "knowledge.fl-readout-aria",
    "tools.stub-match-short",
  ];
  for key in keys {
    let text = t(key);
    assert!(!text.is_empty() && text != key, "缺少词条：{key}");
  }
}

/// 中文界面下：查项与摘词词条取值与 core 元数据逐字一致。
#[test]
fn chinese_labels_match_the_core_meta() {
  for meta in SUPPLY_CHECK_META {
    assert_eq!(t(check_key_key(meta.key)), meta.key);
    for tag in meta.tags {
      assert_eq!(t(tag_key(tag)), tag);
    }
  }
  let checks_text = t("knowledge.pws-check-flag");
  assert!(!checks_text.is_empty());
  assert!(!SUPPLY_TYPES.is_empty() && !SUPPLY_CONCEPTS.is_empty());
}

/// core 的每条查项与摘词都在映射表里显式登记：core 新增条目时在此拦下，
/// 不会静默落到兜底词条。
#[test]
fn every_core_check_key_and_tag_is_registered() {
  for meta in SUPPLY_CHECK_META {
    assert!(
      CHECK_KEY_ENTRIES.iter().any(|(name, _)| *name == meta.key),
      "查项「{}」未在 labels.rs 登记",
      meta.key
    );
    for tag in meta.tags {
      assert!(
        TAG_ENTRIES.iter().any(|(name, _)| *name == tag),
        "摘词「{}」未在 labels.rs 登记",
        tag
      );
    }
  }
  for (name, key) in CHECK_KEY_ENTRIES {
    assert_eq!(check_key_key(name), key, "查项映射错位：{name}");
  }
  for (tag, key) in TAG_ENTRIES {
    assert_eq!(tag_key(tag), key, "摘词映射错位：{tag}");
  }
}

/// 级联链段数提示由本地化后的整句拆段派生，不在页面里写死数字。
#[test]
fn stage_hints_derive_from_the_principle_text() {
  assert_eq!(stage_hint_text(SUPPLY_TYPES[0].1), "3 级");
  assert_eq!(stage_hint_text(SUPPLY_TYPES[1].1), "2 级");
  assert_eq!(stage_hint_text(SUPPLY_TYPES[2].1), "2 体系");
  assert_eq!(stage_hint_text("Lead-acid / LiFePO4"), "2 体系");
  assert_eq!(
    stage_hint_text("High-frequency switching + transformer"),
    "2 级"
  );
}

/// 计数与口径都由源表长度派生，不写死数字。
#[test]
fn counts_and_meta_texts_derive_from_the_source_tables() {
  assert_eq!(type_count_text(), format!("{} 类电源", SUPPLY_TYPES.len()));
  assert_eq!(
    concept_count_text(),
    format!("{} 个概念", SUPPLY_CONCEPTS.len())
  );
  assert_eq!(
    check_count_text(),
    format!("{} 条要点", SUPPLY_CHECK_META.len())
  );
  assert_eq!(segment_count_text(), "21 段文字");
  assert_eq!(
    types_meta_text(),
    format!(
      "{} 类 · {} × 3 字段",
      SUPPLY_TYPES.len(),
      SUPPLY_TYPES.len()
    )
  );
  assert_eq!(
    rail_meta_text(),
    format!("{} 站 · 图形为示意", SUPPLY_CONCEPTS.len())
  );
  assert_eq!(
    checks_meta_text(),
    format!("{} 条", SUPPLY_CHECK_META.len())
  );
  assert_eq!(readout_types_sub(), "线性 · 开关 · 电池直供");
  assert_eq!(readout_bus_sub(), "对应 12V 铅酸浮充");
  assert_eq!(readout_concepts_sub(), "电压 · 纹波 · 压降 · 保护");
  assert_eq!(readout_checks_sub(), "场景 · 干扰 · 余量 · 接线");
  assert_eq!(supply_segment_count(), 21);
  let intro = intro_text();
  assert!(intro.contains(&format!("{} 类电源", SUPPLY_TYPES.len())));
  assert!(intro.contains(&format!("（{}）", SUPPLY_CONCEPTS.len())));
  assert!(intro.contains(&format!("（{}）", SUPPLY_CHECK_META.len())));
  let aria = net_aria_text();
  assert_eq!(aria.matches("13.8V").count(), 2, "{aria}");
}
