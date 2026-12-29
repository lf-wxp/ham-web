//! 这里只核对词条与显示结果；元数据长度、分组与段数由 core 的测试覆盖。

use ham_web_core::amplifier::{
  PA_CHAIN_NODES, PA_CLASS_LEVERS, PA_CONCEPT_META, PA_GROUPS, PA_TIP_META, pa_segment_count,
};

use super::glyph::glyph_markup;
use super::labels::*;
use crate::i18n::t;

/// 读者文案（导语、范围说明、读图注、面板口径与读数小注）不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let texts = [
    t("knowledge.amp-kicker"),
    t("knowledge.amp-title-en"),
    t("knowledge.amp-intro"),
    t("knowledge.amp-scope"),
    t("knowledge.amp-readpath-final"),
    t("knowledge.amp-readpath-linear"),
    t("knowledge.amp-readpath-class"),
    t("knowledge.amp-bench-title"),
    t("knowledge.amp-bench-aria"),
    t("knowledge.amp-chain-aria"),
    t("knowledge.amp-q1-title"),
    t("knowledge.amp-q1-en"),
    t("knowledge.amp-q1-note"),
    t("knowledge.amp-q2-title"),
    t("knowledge.amp-q2-en"),
    t("knowledge.amp-q2-note"),
    t("knowledge.amp-probe-comp"),
    t("knowledge.amp-q3-title"),
    t("knowledge.amp-q3-en"),
    t("knowledge.amp-q3-note"),
    t("knowledge.amp-bench-note"),
    t("knowledge.amp-class-aria"),
    t("knowledge.amp-class-a"),
    t("knowledge.amp-class-ab"),
    t("knowledge.amp-class-c"),
    t("knowledge.amp-class-dir"),
    t("knowledge.amp-readout-tips"),
    t("knowledge.amp-readout-concepts-sub"),
    t("knowledge.amp-concepts-title"),
    t("knowledge.amp-concepts-intro"),
    t("knowledge.amp-group-chain"),
    t("knowledge.amp-group-chain-hint"),
    t("knowledge.amp-group-linear"),
    t("knowledge.amp-group-linear-hint"),
    t("knowledge.amp-tips-title"),
    t("knowledge.amp-tips-intro"),
    t("knowledge.amp-guardrail-aria"),
    t("knowledge.amp-tip-key-mode"),
    t("knowledge.amp-tip-key-swr"),
    t("knowledge.amp-tip-key-drive"),
    t("knowledge.amp-tip-key-heat"),
    t("knowledge.amp-fig-chain-note"),
    t("knowledge.amp-fig-gain-note"),
    t("knowledge.amp-fig-comp-note"),
    t("knowledge.amp-fig-imd-note"),
    t("knowledge.amp-fig-class-note"),
    t("knowledge.amp-node-low"),
    t("knowledge.amp-node-low-sub"),
    t("knowledge.amp-node-pa"),
    t("knowledge.dcm-fig-tag"),
    t("tools.intermod-kind-intermod"),
    t("knowledge.mdt-role-input"),
    t("knowledge.mdt-role-output"),
    t("knowledge.dsp-spec-efficiency"),
    t("knowledge.anz-scope-label"),
    t("knowledge.fl-readpath-aria"),
    t("knowledge.fl-readout-aria"),
    t("knowledge.flt-chip-label"),
    t("knowledge.af-readout-after"),
    t("knowledge.bn-readout-segments"),
    t("knowledge.wspr-segment-count"),
    t("knowledge.pol-readpath-label"),
    t("log.mode"),
    t("log.antenna"),
    t("knowledge.rcv-fig-adjacent"),
    t("knowledge.pw-node-source"),
    t("knowledge.pws-check-key-margin"),
    t("knowledge.vna-solt-load"),
    concept_count_text(),
    tip_count_text(),
    segment_count_text(),
    concepts_meta_text(),
    concepts_intro_text(),
    group_count_text("chain"),
    group_count_text("linear"),
    tips_meta_text(),
    readout_concepts_sub(),
    readout_tips_sub(),
    readout_strings_sub(),
    readout_shell_sub(),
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
    "knowledge.amp-kicker",
    "knowledge.amp-title-en",
    "knowledge.amp-count-tips",
    "knowledge.amp-intro",
    "knowledge.amp-scope",
    "knowledge.amp-readpath-final",
    "knowledge.amp-readpath-linear",
    "knowledge.amp-readpath-class",
    "knowledge.amp-bench-title",
    "knowledge.amp-bench-aria",
    "knowledge.amp-chain-aria",
    "knowledge.amp-node-low",
    "knowledge.amp-node-low-sub",
    "knowledge.amp-node-pa",
    "knowledge.amp-q1-title",
    "knowledge.amp-q1-en",
    "knowledge.amp-q1-note",
    "knowledge.amp-q2-title",
    "knowledge.amp-q2-en",
    "knowledge.amp-q2-note",
    "knowledge.amp-probe-comp",
    "knowledge.amp-q3-title",
    "knowledge.amp-q3-en",
    "knowledge.amp-q3-note",
    "knowledge.amp-bench-note",
    "knowledge.amp-class-aria",
    "knowledge.amp-class-a",
    "knowledge.amp-class-ab",
    "knowledge.amp-class-c",
    "knowledge.amp-class-lin",
    "knowledge.amp-class-dir",
    "knowledge.amp-readout-tips",
    "knowledge.amp-readout-concepts-sub",
    "knowledge.amp-readout-strings-sub",
    "knowledge.amp-concepts-title",
    "knowledge.amp-concepts-meta",
    "knowledge.amp-concepts-intro",
    "knowledge.amp-group-chain",
    "knowledge.amp-group-chain-hint",
    "knowledge.amp-group-linear",
    "knowledge.amp-group-linear-hint",
    "knowledge.amp-key-pa",
    "knowledge.amp-key-gain",
    "knowledge.amp-key-comp",
    "knowledge.amp-key-imd",
    "knowledge.amp-key-class",
    "knowledge.amp-fig-chain-note",
    "knowledge.amp-fig-gain-note",
    "knowledge.amp-fig-comp-note",
    "knowledge.amp-fig-imd-note",
    "knowledge.amp-fig-class-note",
    "knowledge.amp-tips-title",
    "knowledge.amp-tips-intro",
    "knowledge.amp-guardrail-aria",
    "knowledge.amp-tip-short-swr",
    "knowledge.amp-tip-short-drive",
    "knowledge.amp-tip-short-heat",
    "knowledge.amp-tip-guard-mode",
    "knowledge.amp-tip-guard-swr",
    "knowledge.amp-tip-guard-drive",
    "knowledge.amp-tip-guard-heat",
    "knowledge.amp-tip-rail-mode",
    "knowledge.amp-tip-rail-swr",
    "knowledge.amp-tip-rail-drive",
    "knowledge.amp-tip-rail-heat",
    "knowledge.amp-tip-key-mode",
    "knowledge.amp-tip-key-swr",
    "knowledge.amp-tip-key-drive",
    "knowledge.amp-tip-key-heat",
    "knowledge.amp-chip-ssb",
    "knowledge.amp-chip-spectrum",
    "knowledge.amp-chip-swr-protect",
    "knowledge.amp-chip-drive-power",
    "knowledge.amp-chip-overdrive",
    "knowledge.amp-chip-distortion",
    "knowledge.amp-chip-burnout",
    "knowledge.amp-chip-long-run",
    "shell.amplifiers",
    "knowledge.power-amplification-linearity-imd",
    "knowledge.trx-count-concepts",
    "knowledge.trx-readout-concepts",
    "knowledge.wspr-segment-count",
    "knowledge.bn-readout-segments",
    "knowledge.af-readout-after",
    "knowledge.flt-readout-shell-sub",
    "exam.formula-item-count",
    "knowledge.anz-scope-label",
    "knowledge.pol-readpath-label",
    "knowledge.fl-readpath-aria",
    "knowledge.fl-readout-aria",
    "knowledge.dcm-fig-tag",
    "tools.intermod-kind-intermod",
    "knowledge.mdt-role-input",
    "knowledge.mdt-role-output",
    "knowledge.dsp-spec-efficiency",
    "knowledge.flt-chip-label",
    "log.mode",
    "log.antenna",
    "knowledge.rcv-fig-adjacent",
    "knowledge.pw-node-source",
    "knowledge.pws-check-key-margin",
    "knowledge.vna-solt-load",
  ];
  for key in keys {
    let text = t(key);
    assert!(!text.is_empty() && text != key, "缺少词条：{key}");
  }
}

/// 中文界面下：分组 / 摘词 / 短名 / 边界 / 关键行 / 站名 / 类别标签的取值与 core 元数据逐字一致。
#[test]
fn chinese_labels_match_the_core_meta() {
  for group in PA_GROUPS {
    assert_eq!(t(group_name_key(group.key)), group.name);
    assert_eq!(t(group_hint_key(group.key)), group.hint);
  }
  for meta in PA_CONCEPT_META {
    assert_eq!(t(concept_key_key(meta.key)), meta.key);
    assert!(!fig_note_key(meta.fig).is_empty());
  }
  for meta in PA_TIP_META {
    assert_eq!(t(short_key(meta.short)), meta.short);
    assert_eq!(t(guard_key(meta.guard)), meta.guard);
    assert_eq!(t(rail_key(meta.rail)), meta.rail);
    assert_eq!(t(tip_key_key(meta.key)), meta.key);
    for chip in meta.chips {
      assert_eq!(t(chip_key(chip)), *chip);
    }
  }
  for node in PA_CHAIN_NODES {
    assert_eq!(t(node_label_key(node.label)), node.label);
    if node.concept.is_none() {
      assert_eq!(t(node_sub_key(node.sub)), node.sub);
    }
  }
  for lever in PA_CLASS_LEVERS {
    assert_eq!(t(class_tag_key(lever.tag)), lever.tag);
  }
}

/// core 的每条派生值都在映射表里显式登记：core 新增条目时在此拦下，不会静默落到兜底词条。
#[test]
fn every_core_label_is_registered() {
  for group in PA_GROUPS {
    assert!(
      GROUP_NAME_KEYS.contains(&group_name_key(group.key))
        && GROUP_HINT_KEYS.contains(&group_hint_key(group.key)),
      "分组「{}」未在 labels.rs 登记",
      group.key
    );
  }
  for meta in PA_CONCEPT_META {
    assert!(
      CONCEPT_KEY_ENTRIES
        .iter()
        .any(|(name, _)| *name == meta.key),
      "摘词「{}」未在 labels.rs 登记",
      meta.key
    );
    assert!(
      FIG_NOTE_ENTRIES.iter().any(|(name, _)| *name == meta.fig),
      "关系图键「{}」未在 labels.rs 登记",
      meta.fig
    );
  }
  for meta in PA_TIP_META {
    assert!(
      TIP_SHORT_ENTRIES
        .iter()
        .any(|(name, _)| *name == meta.short),
      "短名「{}」未在 labels.rs 登记",
      meta.short
    );
    assert!(
      TIP_GUARD_ENTRIES
        .iter()
        .any(|(name, _)| *name == meta.guard),
      "边界名「{}」未在 labels.rs 登记",
      meta.guard
    );
    assert!(
      TIP_RAIL_ENTRIES.iter().any(|(name, _)| *name == meta.rail),
      "边界条短名「{}」未在 labels.rs 登记",
      meta.rail
    );
    assert!(
      TIP_KEY_ENTRIES.iter().any(|(name, _)| *name == meta.key),
      "关键行「{}」未在 labels.rs 登记",
      meta.key
    );
    for chip in meta.chips {
      assert!(
        CHIP_ENTRIES.iter().any(|(name, _)| *name == *chip),
        "摘词「{chip}」未在 labels.rs 登记"
      );
    }
  }
  for node in PA_CHAIN_NODES {
    assert!(
      NODE_LABEL_ENTRIES
        .iter()
        .any(|(name, _)| *name == node.label),
      "站名「{}」未在 labels.rs 登记",
      node.label
    );
    if node.concept.is_none() {
      assert!(
        NODE_SUB_ENTRIES.iter().any(|(name, _)| *name == node.sub),
        "站副名「{}」未在 labels.rs 登记",
        node.sub
      );
    }
  }
  for lever in PA_CLASS_LEVERS {
    assert!(
      CLASS_TAG_ENTRIES.iter().any(|(name, _)| *name == lever.tag),
      "类别标签「{}」未在 labels.rs 登记",
      lever.tag
    );
  }
  for (name, key) in CONCEPT_KEY_ENTRIES {
    assert_eq!(concept_key_key(name), key, "摘词映射错位：{name}");
  }
  for (name, key) in FIG_NOTE_ENTRIES {
    assert_eq!(fig_note_key(name), key, "关系图键映射错位：{name}");
  }
  for (name, key) in TIP_SHORT_ENTRIES {
    assert_eq!(short_key(name), key, "短名映射错位：{name}");
  }
  for (name, key) in TIP_GUARD_ENTRIES {
    assert_eq!(guard_key(name), key, "边界名映射错位：{name}");
  }
  for (name, key) in TIP_RAIL_ENTRIES {
    assert_eq!(rail_key(name), key, "边界条短名映射错位：{name}");
  }
  for (name, key) in TIP_KEY_ENTRIES {
    assert_eq!(tip_key_key(name), key, "关键行映射错位：{name}");
  }
  for (name, key) in CHIP_ENTRIES {
    assert_eq!(chip_key(name), key, "摘词映射错位：{name}");
  }
  for (name, key) in NODE_LABEL_ENTRIES {
    assert_eq!(node_label_key(name), key, "站名映射错位：{name}");
  }
  for (name, key) in NODE_SUB_ENTRIES {
    assert_eq!(node_sub_key(name), key, "站副名映射错位：{name}");
  }
  for (name, key) in CLASS_TAG_ENTRIES {
    assert_eq!(class_tag_key(name), key, "类别标签映射错位：{name}");
  }
}

/// 计数与口径都由源表长度派生，不写死数字。
#[test]
fn counts_and_meta_texts_derive_from_the_source_tables() {
  assert_eq!(
    concept_count_text(),
    format!("{} 个核心概念", PA_CONCEPT_META.len())
  );
  assert_eq!(
    tip_count_text(),
    format!("{} 条使用要点", PA_TIP_META.len())
  );
  assert_eq!(segment_count_text(), "14 段文字");
  assert_eq!(
    concepts_meta_text(),
    format!("{} 条 · {} + {} 分组", PA_CONCEPT_META.len(), 2, 3)
  );
  assert!(concepts_intro_text().starts_with("5 个概念"));
  assert_eq!(group_count_text("chain"), "2 条");
  assert_eq!(group_count_text("linear"), "3 条");
  assert_eq!(tips_meta_text(), format!("{} 条", PA_TIP_META.len()));
  assert_eq!(readout_concepts_sub(), "末级 · 增益 · 压缩 · IMD · 类别");
  assert_eq!(readout_tips_sub(), "模式 → 驻波 → 推动 → 散热");
  assert_eq!(readout_strings_sub(), "5 × 2 + 4");
  assert_eq!(readout_shell_sub(), "自测 3 题 · 相关主题 3 条");
  assert_eq!(shell_item_count(), 6);
  assert_eq!(pa_segment_count(), 14);
}

/// 未知取值统一回落到各映射表的首项（与 core 元数据的首条一致）。
#[test]
fn unknown_labels_fall_back_to_the_first_entry() {
  assert_eq!(group_name_key("unknown"), GROUP_NAME_KEYS[0]);
  assert_eq!(group_hint_key("unknown"), GROUP_HINT_KEYS[0]);
  assert_eq!(concept_key_key("unknown"), CONCEPT_KEY_ENTRIES[0].1);
  assert_eq!(fig_note_key("unknown"), FIG_NOTE_ENTRIES[0].1);
  assert_eq!(short_key("unknown"), TIP_SHORT_ENTRIES[0].1);
  assert_eq!(guard_key("unknown"), TIP_GUARD_ENTRIES[0].1);
  assert_eq!(rail_key("unknown"), TIP_RAIL_ENTRIES[0].1);
  assert_eq!(tip_key_key("unknown"), TIP_KEY_ENTRIES[0].1);
  assert_eq!(chip_key("unknown"), CHIP_ENTRIES[0].1);
  assert_eq!(node_label_key("unknown"), NODE_LABEL_ENTRIES[0].1);
  assert_eq!(node_sub_key("unknown"), NODE_SUB_ENTRIES[0].1);
  assert_eq!(class_tag_key("unknown"), CLASS_TAG_ENTRIES[0].1);
}

/// 每站都有站形符号（未知键回退为空串），压缩与交调两张关系图的几何非空。
#[test]
fn every_node_has_a_glyph() {
  for node in PA_CHAIN_NODES {
    assert!(
      !glyph_markup(node.kind).is_empty(),
      "站形符号缺失：{}",
      node.kind
    );
  }
  assert!(glyph_markup("unknown").is_empty());
  assert!(
    !ham_web_core::page_head_svg::pa_comp_geometry(200.0)
      .markup
      .is_empty()
  );
  assert!(
    !ham_web_core::page_head_svg::pa_imd_geometry(200.0)
      .markup
      .is_empty()
  );
}
