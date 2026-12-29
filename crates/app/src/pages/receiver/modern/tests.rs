//! 这里只核对词条与显示结果；元数据长度、分组与段数由 core 的测试覆盖。

use ham_web_core::receiver::{
  NOISE_BASICS, RCV_GROUPS, RCV_METRIC_META, RCV_NOISE_META, RCV_TIP_META, RECEIVER_METRICS,
  RECEIVER_TIPS, receiver_group_count, receiver_segment_count,
};

use super::figure::{FIGURE_KINDS, figure_markup};
use super::labels::*;
use crate::i18n::t;

/// 读者文案（导语、范围说明、读图注、面板口径与读数小注）不得残留设计期说明。
#[test]
fn reader_copy_has_no_design_notes() {
  let texts = [
    t("knowledge.rcv-kicker"),
    t("knowledge.rcv-title-en"),
    t("knowledge.rcv-readpath-window"),
    t("knowledge.trx-readpath-spec"),
    t("knowledge.rcv-readpath-adjust"),
    t("knowledge.rcv-scope"),
    t("knowledge.rcv-window-title"),
    t("knowledge.rcv-window-aria"),
    t("knowledge.rcv-axis-strong"),
    t("knowledge.rcv-axis-weak"),
    t("knowledge.rcv-zone-ceil"),
    t("knowledge.rcv-zone-floor"),
    t("knowledge.rcv-chip-p1db"),
    t("knowledge.rcv-chip-ip3"),
    t("knowledge.rcv-chip-floor"),
    t("knowledge.rcv-dr-sub"),
    t("knowledge.rcv-side-sens"),
    t("knowledge.rcv-side-sel"),
    t("knowledge.rcv-window-note"),
    t("knowledge.rcv-readout-metrics"),
    t("knowledge.rcv-readout-noise"),
    t("knowledge.rcv-readout-tips"),
    t("knowledge.rcv-readout-noise-sub"),
    t("knowledge.rcv-readout-tips-sub"),
    t("knowledge.rcv-spec-title"),
    t("knowledge.rcv-spec-intro"),
    t("knowledge.rcv-legend-aria"),
    t("knowledge.rcv-legend-fig"),
    t("knowledge.rcv-legend-text"),
    t("knowledge.rcv-legend-group"),
    t("knowledge.rcv-group-core"),
    t("knowledge.rcv-group-spur"),
    t("knowledge.rcv-hint-core"),
    t("knowledge.rcv-hint-spur"),
    t("knowledge.rcv-fig-weakest"),
    t("knowledge.rcv-fig-passband"),
    t("knowledge.rcv-fig-adjacent"),
    t("knowledge.rcv-fig-strong-adjacent"),
    t("knowledge.rcv-fig-wanted"),
    t("knowledge.rcv-noise-title"),
    t("knowledge.rcv-noise-intro"),
    t("knowledge.rcv-chain-aria"),
    t("knowledge.rcv-noise-tag-limit"),
    t("knowledge.rcv-noise-tag-device"),
    t("knowledge.rcv-noise-tag-threshold"),
    t("knowledge.rcv-noise-tag-bandwidth"),
    t("knowledge.rcv-noise-tag-typical"),
    t("knowledge.rcv-noise-tag-equivalent"),
    t("knowledge.rcv-noise-tag-cascade"),
    t("knowledge.rcv-adjust-title"),
    t("knowledge.rcv-adjust-intro"),
    t("knowledge.rcv-flow-aria"),
    t("knowledge.rcv-scene-always"),
    t("knowledge.rcv-scene-cw"),
    t("knowledge.rcv-scene-qrm"),
    t("knowledge.rcv-tip-label-pick"),
    t("knowledge.rcv-tip-label-not"),
    t("knowledge.rcv-tip-label-cost"),
    t("knowledge.rcv-tip-label-gain"),
    t("knowledge.rcv-tip-label-goal"),
    t("knowledge.rcv-tip-action-pick"),
    t("knowledge.rcv-tip-action-preamp"),
    t("knowledge.rcv-tip-action-narrow"),
    t("knowledge.rcv-tip-action-notch"),
    t("knowledge.rcv-tip-key-not-power"),
    t("knowledge.rcv-tip-key-cost"),
    t("knowledge.rcv-tip-key-gain"),
    t("knowledge.rcv-tip-key-goal"),
    t("knowledge.meaning"),
    t("knowledge.deciding-factors"),
    t("knowledge.trx-chip-dynamic-range"),
    t("knowledge.trx-fig-range-low-text"),
    t("knowledge.trx-fig-slope-product"),
    t("knowledge.trx-node-image"),
    t("knowledge.dsp-spec-suppress"),
    t("knowledge.mdt-role-input"),
    t("knowledge.mdt-role-action"),
    t("knowledge.rt-family-weak"),
    t("knowledge.pws-net-flag"),
    t("knowledge.anz-scope-label"),
    t("morse.level"),
    metric_count_text(),
    noise_count_text(),
    tip_count_text(),
    segment_count_text(),
    intro_text(),
    spec_meta_text(),
    spec_intro_text(),
    group_count_text("core"),
    group_count_text("spur"),
    noise_meta_text(),
    noise_intro_text(),
    adjust_meta_text(),
    adjust_intro_text(),
    readout_metrics_sub(),
    readout_noise_sub(),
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
      "原文",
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
    "knowledge.rcv-kicker",
    "knowledge.rcv-title-en",
    "knowledge.rcv-count-metrics",
    "knowledge.rcv-count-noise",
    "knowledge.rcv-count-tips",
    "knowledge.rcv-intro",
    "knowledge.rcv-readpath-window",
    "knowledge.trx-readpath-spec",
    "knowledge.rcv-readpath-adjust",
    "knowledge.rcv-scope",
    "knowledge.rcv-window-title",
    "knowledge.rcv-window-aria",
    "knowledge.rcv-axis-strong",
    "knowledge.rcv-axis-weak",
    "knowledge.rcv-zone-ceil",
    "knowledge.rcv-zone-floor",
    "knowledge.rcv-chip-p1db",
    "knowledge.rcv-chip-ip3",
    "knowledge.rcv-chip-floor",
    "knowledge.rcv-dr-sub",
    "knowledge.rcv-side-sens",
    "knowledge.rcv-side-sel",
    "knowledge.rcv-window-note",
    "knowledge.rcv-readout-metrics",
    "knowledge.rcv-readout-noise",
    "knowledge.rcv-readout-tips",
    "knowledge.rcv-readout-metrics-sub",
    "knowledge.rcv-readout-noise-sub",
    "knowledge.rcv-readout-tips-sub",
    "knowledge.rcv-spec-title",
    "knowledge.rcv-spec-meta",
    "knowledge.rcv-spec-intro",
    "knowledge.rcv-legend-aria",
    "knowledge.rcv-legend-fig",
    "knowledge.rcv-legend-text",
    "knowledge.rcv-legend-group",
    "knowledge.rcv-group-core",
    "knowledge.rcv-group-spur",
    "knowledge.rcv-hint-core",
    "knowledge.rcv-hint-spur",
    "knowledge.rcv-fig-weakest",
    "knowledge.rcv-fig-passband",
    "knowledge.rcv-fig-adjacent",
    "knowledge.rcv-fig-strong-adjacent",
    "knowledge.rcv-fig-wanted",
    "knowledge.rcv-noise-title",
    "knowledge.rcv-noise-meta",
    "knowledge.rcv-noise-intro",
    "knowledge.rcv-chain-aria",
    "knowledge.rcv-noise-tag-limit",
    "knowledge.rcv-noise-tag-device",
    "knowledge.rcv-noise-tag-threshold",
    "knowledge.rcv-noise-tag-bandwidth",
    "knowledge.rcv-noise-tag-typical",
    "knowledge.rcv-noise-tag-equivalent",
    "knowledge.rcv-noise-tag-cascade",
    "knowledge.rcv-adjust-title",
    "knowledge.rcv-adjust-intro",
    "knowledge.rcv-flow-aria",
    "knowledge.rcv-scene-always",
    "knowledge.rcv-scene-cw",
    "knowledge.rcv-scene-qrm",
    "knowledge.rcv-tip-label-pick",
    "knowledge.rcv-tip-label-not",
    "knowledge.rcv-tip-label-cost",
    "knowledge.rcv-tip-label-gain",
    "knowledge.rcv-tip-label-goal",
    "knowledge.rcv-tip-action-pick",
    "knowledge.rcv-tip-action-preamp",
    "knowledge.rcv-tip-action-narrow",
    "knowledge.rcv-tip-action-notch",
    "knowledge.rcv-tip-key-not-power",
    "knowledge.rcv-tip-key-cost",
    "knowledge.rcv-tip-key-gain",
    "knowledge.rcv-tip-key-goal",
    "shell.receiver-specs",
    "knowledge.sensitivity-selectivity-dynamic-range",
    "knowledge.meaning",
    "knowledge.deciding-factors",
    "knowledge.bn-readout-segments",
    "knowledge.wspr-segment-count",
    "knowledge.trx-chip-dynamic-range",
    "knowledge.trx-fig-range-low-text",
    "knowledge.trx-fig-slope-product",
    "knowledge.trx-node-image",
    "knowledge.dsp-spec-suppress",
    "knowledge.trx-readout-strings-sub",
    "knowledge.mdt-role-input",
    "knowledge.mdt-role-action",
    "knowledge.rt-family-weak",
    "knowledge.pws-net-flag",
    "knowledge.anz-scope-label",
    "knowledge.pol-readpath-label",
    "knowledge.fl-readpath-aria",
    "knowledge.fl-readout-aria",
    "exam.formula-item-count",
    "learning.exam-schedule-count-checks",
    "morse.level",
  ];
  for key in keys {
    let text = t(key);
    assert!(!text.is_empty() && text != key, "缺少词条：{key}");
  }
}

/// 中文界面下：分组 / 噪声标签 / 场景 / 摘词词条取值与 core 元数据逐字一致。
#[test]
fn chinese_labels_match_the_core_meta() {
  for group in RCV_GROUPS {
    assert_eq!(t(group_name_key(group.name)), group.name);
    assert_eq!(t(group_hint_key(group.hint)), group.hint);
  }
  for meta in RCV_NOISE_META {
    assert_eq!(t(noise_tag_key(meta.tag)), meta.tag);
  }
  for meta in RCV_TIP_META {
    assert_eq!(t(scene_key(meta.scene)), meta.scene);
    assert_eq!(t(action_label_key(meta.action_label)), meta.action_label);
    assert_eq!(t(action_key(meta.action)), meta.action);
    assert_eq!(t(key_label_key(meta.key_label)), meta.key_label);
    assert_eq!(t(result_key(meta.key)), meta.key);
  }
  assert!(!RECEIVER_METRICS.is_empty() && !NOISE_BASICS.is_empty() && !RECEIVER_TIPS.is_empty());
}

/// core 的每条分组 / 标签 / 场景 / 摘词都在映射表里显式登记：
/// core 新增条目时在此拦下，不会静默落到兜底词条。
#[test]
fn every_core_label_is_registered() {
  for group in RCV_GROUPS {
    assert!(
      GROUP_NAME_ENTRIES
        .iter()
        .any(|(name, _)| *name == group.name),
      "分组名「{}」未在 labels.rs 登记",
      group.name
    );
    assert!(
      GROUP_HINT_ENTRIES
        .iter()
        .any(|(name, _)| *name == group.hint),
      "分组提示「{}」未在 labels.rs 登记",
      group.hint
    );
  }
  for meta in RCV_NOISE_META {
    assert!(
      NOISE_TAG_ENTRIES.iter().any(|(name, _)| *name == meta.tag),
      "噪声标签「{}」未在 labels.rs 登记",
      meta.tag
    );
  }
  for meta in RCV_TIP_META {
    assert!(
      SCENE_ENTRIES.iter().any(|(name, _)| *name == meta.scene),
      "场景「{}」未在 labels.rs 登记",
      meta.scene
    );
    assert!(
      ACTION_LABEL_ENTRIES
        .iter()
        .any(|(name, _)| *name == meta.action_label),
      "动作标签「{}」未在 labels.rs 登记",
      meta.action_label
    );
    assert!(
      ACTION_ENTRIES.iter().any(|(name, _)| *name == meta.action),
      "动作「{}」未在 labels.rs 登记",
      meta.action
    );
    assert!(
      KEY_LABEL_ENTRIES
        .iter()
        .any(|(name, _)| *name == meta.key_label),
      "代价 / 目的标签「{}」未在 labels.rs 登记",
      meta.key_label
    );
    assert!(
      RESULT_ENTRIES.iter().any(|(name, _)| *name == meta.key),
      "代价 / 目的「{}」未在 labels.rs 登记",
      meta.key
    );
  }
  for (name, key) in GROUP_NAME_ENTRIES {
    assert_eq!(group_name_key(name), key, "分组名映射错位：{name}");
  }
  for (name, key) in GROUP_HINT_ENTRIES {
    assert_eq!(group_hint_key(name), key, "分组提示映射错位：{name}");
  }
  for (name, key) in NOISE_TAG_ENTRIES {
    assert_eq!(noise_tag_key(name), key, "噪声标签映射错位：{name}");
  }
  for (name, key) in SCENE_ENTRIES {
    assert_eq!(scene_key(name), key, "场景映射错位：{name}");
  }
  for (name, key) in ACTION_LABEL_ENTRIES {
    assert_eq!(action_label_key(name), key, "动作标签映射错位：{name}");
  }
  for (name, key) in ACTION_ENTRIES {
    assert_eq!(action_key(name), key, "动作映射错位：{name}");
  }
  for (name, key) in KEY_LABEL_ENTRIES {
    assert_eq!(key_label_key(name), key, "代价 / 目的标签映射错位：{name}");
  }
  for (name, key) in RESULT_ENTRIES {
    assert_eq!(result_key(name), key, "代价 / 目的映射错位：{name}");
  }
}

/// 计数与口径都由源表长度派生，不写死数字。
#[test]
fn counts_and_meta_texts_derive_from_the_source_tables() {
  assert_eq!(
    metric_count_text(),
    format!("{} 项指标", RECEIVER_METRICS.len())
  );
  assert_eq!(
    noise_count_text(),
    format!("{} 条噪声基础", NOISE_BASICS.len())
  );
  assert_eq!(
    tip_count_text(),
    format!("{} 条改善要点", RECEIVER_TIPS.len())
  );
  assert_eq!(segment_count_text(), "36 段文字");
  assert_eq!(
    spec_meta_text(),
    format!(
      "{} 项 · {} 核心 + {} 失真与假响应",
      RECEIVER_METRICS.len(),
      receiver_group_count("core"),
      receiver_group_count("spur")
    )
  );
  assert_eq!(group_count_text("core"), "3 项");
  assert_eq!(group_count_text("spur"), "3 项");
  assert_eq!(
    noise_meta_text(),
    format!("{} 条 · 物理极限 → 可辨门限 → 级联", NOISE_BASICS.len())
  );
  assert_eq!(adjust_meta_text(), format!("{} 条", RECEIVER_TIPS.len()));
  assert_eq!(readout_metrics_sub(), "3 核心 + 3 失真与假响应");
  assert_eq!(readout_noise_sub(), "物理极限 → 可辨门限 → 级联");
  assert_eq!(readout_tips_sub(), "优先 → preamp → 窄带 → 陷波");
  assert_eq!(readout_strings_sub(), "6 × 3 + 7 × 2 + 4");
  assert_eq!(receiver_segment_count(), 36);
  let intro = intro_text();
  assert!(intro.contains(&format!("{} 项指标", RECEIVER_METRICS.len())));
  assert!(intro.contains(&format!("{} 条噪声基础", NOISE_BASICS.len())));
  assert!(intro.contains(&format!("{} 条改善要点", RECEIVER_TIPS.len())));
  assert!(spec_intro_text().starts_with(&format!("{} 项指标", RECEIVER_METRICS.len())));
  assert!(noise_intro_text().starts_with(&format!("{} 条基础", NOISE_BASICS.len())));
  assert!(adjust_intro_text().starts_with(&format!("{} 条要点", RECEIVER_TIPS.len())));
}

/// 每项指标都有一张关系小图，未知图键返回空串而不是拼出坏标记。
#[test]
fn every_metric_has_a_figure() {
  for meta in RCV_METRIC_META {
    let markup = figure_markup(meta.figure);
    assert!(!markup.is_empty(), "关系小图缺失：{}", meta.figure);
    assert!(markup.contains("md-rcv-fig-grid"));
    assert!(markup.contains("md-rcv-fig-axis"));
  }
  assert!(figure_markup("unknown").is_empty());
}

/// 组件白名单与 core 的 6 个图键一一对应，不丢不多。
#[test]
fn figure_kind_whitelist_matches_the_core_meta() {
  let mut listed = FIGURE_KINDS.to_vec();
  listed.sort_unstable();
  let mut expected = RCV_METRIC_META
    .iter()
    .map(|meta| meta.figure)
    .collect::<Vec<_>>();
  expected.sort_unstable();
  assert_eq!(listed, expected);
}
