//! 这里只核对词条与显示结果；派生、分组与覆盖由 core 的测试覆盖。

use ham_web_core::filters::{
  FILTER_GROUPS, FILTER_SELECT_META, FILTER_TIPS, FILTER_TYPE_META, FILTER_TYPES,
  filter_covered_count, filter_group_count, filter_segment_count,
};

use super::curve::{CURVE_VIEW_HEIGHT, CURVE_VIEW_WIDTH, curve_markup};
use super::labels::*;
use crate::i18n::t;

/// 读者文案（导语、读图注、面板口径与读数小注）不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let texts = [
    t("knowledge.flt-kicker"),
    t("knowledge.flt-title-en"),
    t("knowledge.flt-intro"),
    t("knowledge.flt-readpath-curve"),
    t("knowledge.flt-readpath-source"),
    t("knowledge.flt-matrix-title"),
    t("knowledge.flt-matrix-aria"),
    t("knowledge.flt-matrix-note"),
    t("knowledge.flt-atlas-title"),
    t("knowledge.flt-atlas-intro"),
    t("knowledge.flt-legend-pass"),
    t("knowledge.flt-legend-line"),
    t("knowledge.flt-legend-chip"),
    t("knowledge.flt-legend-aria"),
    t("knowledge.flt-group-gate"),
    t("knowledge.flt-group-gate-hint"),
    t("knowledge.flt-group-special"),
    t("knowledge.flt-group-special-hint"),
    t("knowledge.flt-chip-label"),
    t("knowledge.flt-select-title"),
    t("knowledge.flt-select-intro"),
    t("knowledge.flt-cover-title"),
    t("knowledge.flt-cover-note"),
    t("knowledge.flt-cover-aria"),
    t("knowledge.flt-cover-unlit"),
    t("knowledge.flt-guard-label"),
    t("knowledge.flt-short-notch"),
    t("knowledge.flt-short-duplex"),
    t("knowledge.flt-short-crystal"),
    t("knowledge.flt-key-lpf"),
    t("knowledge.flt-key-hpf"),
    t("knowledge.flt-key-bpf"),
    t("knowledge.flt-key-notch"),
    t("knowledge.flt-key-duplex"),
    t("knowledge.flt-key-crystal"),
    t("knowledge.flt-scene-tx"),
    t("knowledge.flt-scene-contest"),
    t("knowledge.flt-scene-repeater"),
    t("knowledge.flt-scene-rx"),
    t("knowledge.flt-guard-tx"),
    t("knowledge.flt-guard-contest"),
    t("knowledge.flt-guard-repeater"),
    t("knowledge.flt-guard-rx"),
    t("knowledge.flt-skey-tx-1"),
    t("knowledge.flt-skey-tx-3"),
    t("knowledge.flt-skey-contest-2"),
    t("knowledge.flt-skey-repeater-1"),
    t("knowledge.flt-skey-repeater-2"),
    type_count_text(),
    tip_count_text(),
    segment_count_text(),
    atlas_meta_text(),
    selection_meta_text(),
    group_count_text(3),
    readout_types_sub(),
    readout_tips_sub(),
    readout_source_sub(),
    readout_shell_sub(),
    cover_foot_text(),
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
      "FILTER_TYPES",
      "FILTER_TIPS",
      "FILTER_METRICS",
      "FILTER_RESPONSES",
      "TOPIC_TOPS",
      "RELATED",
      "ProvenanceNote",
      "呈现派生",
      "外壳条目",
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
    "knowledge.flt-kicker",
    "knowledge.flt-title-en",
    "knowledge.flt-count-tips",
    "knowledge.flt-intro",
    "knowledge.flt-readpath-curve",
    "knowledge.flt-readpath-source",
    "knowledge.flt-matrix-title",
    "knowledge.flt-matrix-aria",
    "knowledge.flt-matrix-note",
    "knowledge.flt-short-notch",
    "knowledge.flt-short-duplex",
    "knowledge.flt-short-crystal",
    "knowledge.flt-key-lpf",
    "knowledge.flt-key-hpf",
    "knowledge.flt-key-bpf",
    "knowledge.flt-key-notch",
    "knowledge.flt-key-duplex",
    "knowledge.flt-key-crystal",
    "knowledge.flt-readout-types-sub",
    "knowledge.flt-readout-source-sub",
    "knowledge.flt-readout-shell-sub",
    "knowledge.flt-atlas-title",
    "knowledge.flt-atlas-meta",
    "knowledge.flt-atlas-intro",
    "knowledge.flt-legend-pass",
    "knowledge.flt-legend-line",
    "knowledge.flt-legend-chip",
    "knowledge.flt-legend-aria",
    "knowledge.flt-group-gate",
    "knowledge.flt-group-gate-hint",
    "knowledge.flt-group-special",
    "knowledge.flt-group-special-hint",
    "knowledge.flt-chip-label",
    "knowledge.flt-chip-lpf-1",
    "knowledge.flt-chip-lpf-2",
    "knowledge.flt-chip-hpf-1",
    "knowledge.flt-chip-hpf-2",
    "knowledge.flt-chip-bpf-1",
    "knowledge.flt-chip-bpf-2",
    "knowledge.flt-chip-notch-1",
    "knowledge.flt-chip-notch-2",
    "knowledge.flt-chip-duplex-1",
    "knowledge.flt-chip-duplex-2",
    "knowledge.flt-chip-crystal-1",
    "knowledge.flt-chip-crystal-2",
    "knowledge.flt-select-title",
    "knowledge.flt-select-intro",
    "knowledge.flt-cover-title",
    "knowledge.flt-cover-note",
    "knowledge.flt-cover-aria",
    "knowledge.flt-cover-unlit",
    "knowledge.flt-cover-foot",
    "knowledge.flt-guard-label",
    "knowledge.flt-scene-tx",
    "knowledge.flt-scene-contest",
    "knowledge.flt-scene-repeater",
    "knowledge.flt-scene-rx",
    "knowledge.flt-guard-tx",
    "knowledge.flt-guard-contest",
    "knowledge.flt-guard-repeater",
    "knowledge.flt-guard-rx",
    "knowledge.flt-skey-tx-1",
    "knowledge.flt-skey-tx-3",
    "knowledge.flt-skey-contest-2",
    "knowledge.flt-skey-repeater-1",
    "knowledge.flt-skey-repeater-2",
    "shell.filters-duplexers",
    "tools.low-pass-band-pass",
    "tools.component-type",
    "tools.selection-notes",
    "knowledge.low-pass",
    "knowledge.high-pass",
    "knowledge.band-pass",
    "knowledge.dm-kind-count",
    "exam.formula-item-count",
    "knowledge.wspr-segment-count",
    "knowledge.ai-readout-records",
    "knowledge.af-readout-after",
    "knowledge.pol-readpath-label",
    "knowledge.fl-readpath-aria",
    "knowledge.qcode-alias-sep",
    "knowledge.fl-count-devices",
    "knowledge.pt-readpath-select",
    "knowledge.dcm-fig-tag",
    "tools.intermod-kind-harmonic",
    "tools.signal-to-noise-ratio",
  ];
  for key in keys {
    let text = t(key);
    assert!(!text.is_empty() && text != key, "缺少词条：{key}");
  }
}

/// 中文界面下：词条取值与 core 摘词逐字一致。
#[test]
fn chinese_labels_match_the_core_meta() {
  for group in FILTER_GROUPS {
    assert_eq!(t(group_name_key(group.key)), group.name);
    assert_eq!(t(group_hint_key(group.key)), group.hint);
    assert!(!group.en.is_empty());
  }
  for meta in FILTER_TYPE_META {
    assert_eq!(t(short_key(meta.kind)), meta.short);
    assert_eq!(t(curve_key(meta.kind)), meta.key);
    for (chip_index, chip) in meta.chips.iter().enumerate() {
      let key = chip_key(meta.kind, chip_index);
      assert!(!key.is_empty(), "未映射的摘词：{}#{chip_index}", meta.kind);
      assert_eq!(t(key), *chip);
    }
  }
  // 场景词在中文下用「发射端」而不是 core 的「发射」：中文释义全站唯一（「发射」已是
  // `rpg.attack` 的释义），其余三个场景与 core 摘词逐字一致。
  for (index, meta) in FILTER_SELECT_META.iter().enumerate() {
    let expected_scene = match index {
      0 => "发射端",
      _ => meta.scene,
    };
    assert_eq!(t(scene_key(index)), expected_scene);
    assert_eq!(t(guard_key(index)), meta.guard);
    for (key_index, key_text) in meta.keys.iter().enumerate() {
      let key = select_key_key(index, key_index);
      assert!(!key.is_empty(), "未映射的摘词：要点 {index}#{key_index}");
      assert_eq!(t(key), *key_text);
    }
  }
}

/// 计数、口径与底注都由源表长度派生，不写死数字。
#[test]
fn counts_and_meta_texts_derive_from_the_source_tables() {
  assert_eq!(type_count_text(), format!("{} 器件", FILTER_TYPES.len()));
  assert_eq!(tip_count_text(), format!("{} 条选型", FILTER_TIPS.len()));
  assert_eq!(segment_count_text(), "22 段文字");
  assert_eq!(
    atlas_meta_text(),
    format!(
      "{} 种 · {} 频率门 + {} 专用",
      FILTER_TYPES.len(),
      filter_group_count("gate"),
      filter_group_count("special")
    )
  );
  assert_eq!(selection_meta_text(), format!("{} 条", FILTER_TIPS.len()));
  assert_eq!(group_count_text(3), "3 种");
  assert_eq!(
    readout_types_sub(),
    format!(
      "{} 频率门 · {} 专用",
      filter_group_count("gate"),
      filter_group_count("special")
    )
  );
  assert_eq!(readout_tips_sub(), "发射端 · 多机竞赛台 · 中继台 · 接收端");
  assert_eq!(
    readout_source_sub(),
    format!("{} × 3 + {}", FILTER_TYPES.len(), FILTER_TIPS.len())
  );
  assert_eq!(related_count(), 3);
  assert_eq!(shell_item_count(), 6);
  assert_eq!(readout_shell_sub(), "自测 3 题 · 相关主题 3 条");
  assert_eq!(
    cover_foot_text(),
    format!(
      "高通滤波器、晶体滤波器只在上方器件册出现，四条要点没有点名；这里保持未点亮，不补推荐。"
    )
  );
  assert_eq!(filter_covered_count(), 4);
  assert_eq!(filter_segment_count(), 22);
  assert_eq!(
    cover_chip_aria(0, true),
    "低通滤波器",
    "点亮项的无障碍名只有器件名"
  );
  assert_eq!(
    cover_chip_aria(1, false),
    "高通滤波器（四条要点未点名）",
    "未点亮项补文字说明"
  );
  assert_eq!(uncovered_indices(), vec![1, 5]);
}

/// 六种曲线键都有非空标记；未知键不 panic，只是没有曲线与通带。
#[test]
fn every_core_curve_kind_has_markup() {
  assert_eq!(CURVE_VIEW_WIDTH, 220.0);
  assert_eq!(CURVE_VIEW_HEIGHT, 96.0);
  for meta in FILTER_TYPE_META {
    let full = curve_markup(meta.kind, false);
    assert!(
      full.contains("md-flt-curve-line\" d=\"M"),
      "缺少曲线路径：{}",
      meta.kind
    );
    assert!(
      full.contains("md-flt-curve-pass"),
      "缺少通带色块：{}",
      meta.kind
    );
    assert!(
      full.contains("md-flt-curve-lab"),
      "全尺寸应有轴标：{}",
      meta.kind
    );
    let mini = curve_markup(meta.kind, true);
    assert!(!mini.contains("<text"), "迷你版不带轴标：{}", meta.kind);
    assert!(
      mini.contains("md-flt-curve-line"),
      "迷你版应有曲线：{}",
      meta.kind
    );
  }
  let notch = curve_markup("notch", false);
  assert!(notch.contains("f0") && notch.contains("md-flt-curve-mark"));
  let crystal = curve_markup("crystal", false);
  assert!(crystal.contains("XTAL") && crystal.contains("md-flt-curve-mark"));
  let duplex = curve_markup("duplex", false);
  assert!(duplex.contains(">TX<") && duplex.contains(">RX<"));
  let unknown = curve_markup("missing", false);
  assert!(unknown.contains("md-flt-curve-grid"));
  assert!(!unknown.contains("md-flt-curve-line\" d=\"M"));
  assert!(!unknown.contains("md-flt-curve-pass"));
}
