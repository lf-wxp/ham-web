//! 现代风 `/ardf` 的文案与派生单测：词条齐全、无设计期说明、摘词映射覆盖 core。
//!
//! 这里只核对词条与显示结果；元数据长度、原文顺序与几何由 core 的测试覆盖。

use ham_web_core::ardf::{ARDF_BAND_META, ARDF_CONCEPT_META, ardf_df_rows};
use ham_web_core::df_fix::DfFix;

use super::labels::*;
use super::page::FIX_PLACEHOLDER;
use crate::i18n::t;

/// 页面用到的词条（含复用的既有词条）。
const PAGE_KEYS: &[&str] = &[
  "shell.ardf-title",
  "knowledge.amateur-radio-direction-finding",
  "knowledge.ardf-kicker",
  "knowledge.ardf-title-en",
  "exam.confusables-concepts-count",
  "knowledge.ws-band-count",
  "knowledge.ardf-count-rows",
  "knowledge.ardf-scope",
  "knowledge.ardf-scope-links",
  "knowledge.ardf-dial-group",
  "knowledge.ardf-dial-title",
  "knowledge.ardf-dial-aria",
  "knowledge.ardf-dial-bands-aria",
  "knowledge.ardf-dial-note",
  "knowledge.ardf-alias",
  "knowledge.ardf-chain-title",
  "knowledge.ardf-chain-foot",
  "knowledge.ardf-out-fix",
  "knowledge.ardf-out-rule",
  "knowledge.ardf-out-go",
  "knowledge.ardf-bands-title",
  "knowledge.ardf-bands-foot",
  "knowledge.ardf-loop-lg-aria",
  "knowledge.ardf-loop-sm-aria",
  "knowledge.ardf-glyph-bidirectional",
  "knowledge.ardf-glyph-cardioid",
  "knowledge.ardf-fix-title",
  "knowledge.ardf-fix-meta",
  "knowledge.ardf-ledger-aria",
  "knowledge.ardf-col-lat",
  "knowledge.ardf-col-lon",
  "knowledge.ardf-col-az",
  "knowledge.ardf-col-sigma",
  "radio.latitude",
  "radio.longitude",
  "knowledge.ardf-short-az",
  "knowledge.ardf-short-sigma",
  "knowledge.ardf-rule-lat",
  "knowledge.ardf-rule-lon",
  "knowledge.ardf-rule-sigma",
  "knowledge.ardf-rule-sigma-default",
  "knowledge.ardf-rule-empty-row",
  "knowledge.ardf-readguide-label",
  "log.grid",
  "knowledge.ardf-readguide-grid-text",
  "knowledge.ardf-readguide-ellipse",
  "knowledge.ardf-readguide-ellipse-text",
  "knowledge.ardf-readguide-rms",
  "knowledge.ardf-readguide-rms-text",
  "knowledge.ardf-readguide-behind",
  "knowledge.ardf-readguide-behind-text",
  "knowledge.ardf-state-waiting",
  "knowledge.ardf-state-invalid",
  "knowledge.ardf-state-parallel",
  "knowledge.ardf-state-fix",
  "knowledge.ardf-state-wide",
  "knowledge.ardf-state-behind",
  "knowledge.ardf-used",
  "knowledge.ardf-grid-label",
  "knowledge.ardf-grid-unit",
  "knowledge.ardf-ellipse-label",
  "knowledge.ardf-ellipse-axis",
  "knowledge.ardf-result-note",
  "knowledge.ardf-plot-note",
  "knowledge.ardf-plot-aria",
  "knowledge.ardf-read-role",
  "knowledge.ardf-read-source",
  "knowledge.ardf-read-clue",
  "knowledge.ardf-read-bidirectional",
  "knowledge.ardf-read-vertical",
  "knowledge.ardf-read-cardioid",
  "knowledge.ardf-read-directional",
  "knowledge.ardf-read-loop-yagi",
  "knowledge.ardf-read-triangulate",
  "knowledge.ardf-band-tag-longwave",
  "knowledge.ardf-read-small",
  "knowledge.ardf-read-good",
  "knowledge.ardf-read-loop-antenna",
  "knowledge.ardf-read-larger",
  "knowledge.ardf-read-long",
  "knowledge.mw-chip-beacon",
  "knowledge.nvis-form-loop",
  "knowledge.ardf-read-locate",
  "knowledge.common",
  "log.antenna",
  "knowledge.mlab-tag-directivity",
  "tools.nec-r-wavelength",
  "ardf.df-desc",
  "ardf.df-need-more",
  "ardf.df-bad-input",
  "ardf.df-parallel",
  "ardf.df-wide",
  "ardf.df-behind",
  "ardf.df-lat-n",
  "ardf.df-lon-n",
  "ardf.df-azimuth-n",
  "ardf.df-sigma-n",
];

/// 读者文案（页头、面板、读法与状态）不得残留设计期说明。
const DESIGN_PHRASES: &[&str] = &[
  "逐字照录",
  "原文照录",
  "呈现派生",
  "取自 core",
  "crates/",
  "STATIC",
  "SIG ·",
  "LOCAL ·",
  "数据契约",
  "版式状态",
  "族级参考",
  "路由外壳",
  "页尾位置",
  "TOPIC_TOPS",
  "RELATED",
  "不写 URL",
  "不落盘",
  "静态页",
  "原文顺序",
  "设计板",
  "不请求后端",
  "样本值",
];

fn sample_fix(major: f64, minor: f64, behind: usize) -> DfFix {
  DfFix {
    lat: 39.89950,
    lon: 116.39948,
    semi_major_m: major,
    semi_minor_m: minor,
    major_bearing_deg: 71.0,
    rms_deg: 0.35,
    used: 3,
    behind,
  }
}

#[test]
fn page_keys_resolve_and_have_no_design_notes() {
  for key in PAGE_KEYS {
    let text = t(key);
    assert_ne!(text, *key, "缺少中文词条：{key}");
    assert!(!text.trim().is_empty(), "词条为空：{key}");
    for phrase in DESIGN_PHRASES {
      assert!(
        !text.contains(phrase),
        "词条 {key} 残留设计期说明「{phrase}」：{text}"
      );
    }
  }
}

#[test]
fn derived_texts_match_the_chinese_copy() {
  assert_eq!(concept_count_text(), "4 个概念");
  assert_eq!(band_count_text(), "2 个频段");
  assert_eq!(row_count_text(), "4 条方位线");
  assert_eq!(fix_meta_text(), "4 条方位线 · ≥ 2 条可解 · 本地计算");
  assert_eq!(scope_link_parts().len(), 4);
  assert_eq!(related_links().len(), 3);
  assert_eq!(ardf_df_rows(), 4);
  assert_eq!(used_text(3, 4), "3 / 4 条参与");
  assert_eq!(lat_value_text(39.8995), "39.89950");
  assert_eq!(lon_value_text(116.39948), "116.39948");
  assert_eq!(
    ellipse_value_text(&sample_fix(354.0, 344.0, 0)),
    "354 m × 344 m"
  );
  assert_eq!(ellipse_sub_text(&sample_fix(354.0, 344.0, 0)), "长轴 71°");
  assert_eq!(rms_value_text(&sample_fix(354.0, 344.0, 0)), "0.35°");
  assert_eq!(rms_sub_text(3), "3 条方位线");
  assert_eq!(
    plot_aria_text(3),
    "几何示意：3 条方位线从测向点指向同一个交点，交点周围是放大的 95% 误差椭圆"
  );
  assert_eq!(
    behind_text(1),
    "有 1 条方位线的交点落在测向点身后，请核对它们的方位角（可能抄反了 180°）。"
  );
  assert_eq!(state_code("fix"), "FIX");
  assert_eq!(state_code("behind"), "BEHIND");
  for key in ["waiting", "invalid", "parallel", "fix", "wide", "behind"] {
    assert!(!state_text(key).is_empty(), "{key}");
  }
}

#[test]
fn fix_state_key_maps_wide_and_behind() {
  assert_eq!(fix_state_key(&sample_fix(354.0, 344.0, 0)), "fix");
  assert_eq!(fix_state_key(&sample_fix(60_000.0, 500.0, 0)), "wide");
  assert_eq!(fix_state_key(&sample_fix(354.0, 344.0, 1)), "behind");
  // 两种告警同时出现时，状态芯片先报几何过宽（告警文案两条都会显示）。
  assert_eq!(fix_state_key(&sample_fix(60_000.0, 500.0, 2)), "wide");
}

#[test]
fn excerpt_mapping_covers_core_and_matches_chinese_copy() {
  for meta in ARDF_CONCEPT_META {
    for &(key, value) in meta.read {
      assert!(
        EXCERPT_ENTRIES.iter().any(|&(excerpt, _)| excerpt == key),
        "摘词未登记：{key}"
      );
      assert!(
        EXCERPT_ENTRIES.iter().any(|&(excerpt, _)| excerpt == value),
        "摘词未登记：{value}"
      );
    }
  }
  for meta in ARDF_BAND_META {
    assert!(
      EXCERPT_ENTRIES
        .iter()
        .any(|&(excerpt, _)| excerpt == meta.tag),
      "频段标签未登记：{}",
      meta.tag
    );
    for &(key, value) in meta.read {
      assert!(
        EXCERPT_ENTRIES.iter().any(|&(excerpt, _)| excerpt == key),
        "摘词未登记：{key}"
      );
      assert!(
        EXCERPT_ENTRIES.iter().any(|&(excerpt, _)| excerpt == value),
        "摘词未登记：{value}"
      );
    }
  }
  for &(excerpt, key) in &EXCERPT_ENTRIES {
    assert_eq!(t(key), excerpt, "映射词条与 core 摘词不一致：{key}");
  }
  assert_eq!(excerpt_text("未知摘词"), "未知摘词");
}

#[test]
fn field_labels_match_the_panel_contract() {
  assert_eq!(DfField::Lat.row_label(1), "第 1 次测向的纬度");
  assert_eq!(DfField::Lon.row_label(2), "第 2 次测向的经度");
  assert_eq!(DfField::Azimuth.row_label(3), "第 3 次测向的方位角");
  assert_eq!(DfField::Sigma.row_label(4), "第 4 次测向的误差");
  assert_eq!(DfField::Lat.col_text(), "纬度 LAT");
  assert_eq!(DfField::Lon.col_text(), "经度 LON");
  assert_eq!(DfField::Azimuth.col_text(), "方位角 AZ°");
  assert_eq!(DfField::Sigma.col_text(), "误差 σ°");
  assert_eq!(DfField::Lat.short_text(), "纬度");
  assert_eq!(DfField::Azimuth.short_text(), "方位角 °");
}

#[test]
fn placeholder_is_below_the_floor() {
  let rem: f64 = FIX_PLACEHOLDER
    .trim_end_matches("rem")
    .parse()
    .expect("占位高度应为 rem 数值");
  // 占位只用于首帧；30rem = 480px 低于三语 × 多档宽度实测最低高度 494px。
  assert!((28.0..=34.0).contains(&rem), "{rem}");
}
