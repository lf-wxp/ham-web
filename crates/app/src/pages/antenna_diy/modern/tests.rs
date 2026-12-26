//! 这里只核对词条与显示结果；数量、比例与轨型由 core 的测试覆盖。

use ham_web_core::antenna_diy::{DIY_ANTENNAS, diy_model_name};

use super::labels::*;
use crate::i18n::t;

#[test]
fn counts_and_meta_follow_the_source_rows() {
  assert_eq!(build_count_text(), "4 种");
  assert_eq!(template_count_text(), "4 模板");
  assert_eq!(segment_count_text(), "16 段文字");
  assert_eq!(readout_builds_sub_text(), "4 张工单 · 全部列出");
  assert_eq!(readout_models_sub_text(), "4/4 挂 .nec 模板");
  assert_eq!(readout_origin_sub_text(), "143/f 与 71.5/f");
  assert_eq!(related_count(), 3);
  assert_eq!(related_sub_text(), "天线型式 · 天线建模 · NVIS");
  assert_eq!(register_meta_text(), "4 种 · 5 字段 · 4/4 挂模型");
  assert_eq!(origin_meta_text(), "2 个公式 · 4 种尺寸");
  assert_eq!(handoff_meta_text(), "4 模板 · 一次性交接");
}

#[test]
fn figure_labels_are_short_names_in_row_order() {
  assert_eq!(figure_label_key("B1"), "knowledge.ad-fig-dipole");
  assert_eq!(figure_label_key("B2"), "knowledge.ad-fig-gp");
  assert_eq!(figure_label_key("B3"), "knowledge.ad-fig-jpole");
  assert_eq!(figure_label_key("B4"), "knowledge.ad-fig-yagi");
  for no in ["B1", "B2", "B3", "B4"] {
    let text = t(figure_label_key(no));
    assert!(
      !text.is_empty() && text != figure_label_key(no),
      "{no} 缺少译文"
    );
  }
}

#[test]
fn reader_copy_has_no_design_notes() {
  for key in [
    "knowledge.ad-scope",
    "knowledge.ad-figure-title",
    "knowledge.ad-figure-aria",
    "knowledge.ad-fig-legend-lambda",
    "knowledge.ad-figure-note",
    "knowledge.ad-register-title",
    "knowledge.ad-register-meta",
    "knowledge.ad-register-intro",
    "knowledge.ad-register-note",
    "knowledge.ad-origin-title",
    "knowledge.ad-origin-intro",
    "knowledge.ad-eq-title",
    "knowledge.ad-eq-note",
    "knowledge.ad-jpole-note",
    "knowledge.ad-yagi-note",
    "knowledge.ad-handoff-title",
    "knowledge.ad-handoff-once",
    "knowledge.ad-handoff-intro",
    "knowledge.ad-flow-aria",
    "knowledge.ad-models-col-no",
    "knowledge.ad-models-col-main",
    "knowledge.ad-models-col-name",
    "knowledge.ad-model-ready",
    "knowledge.ad-open-aria",
    "knowledge.ad-readout-models",
    "knowledge.ad-readout-origin",
    "knowledge.ad-readout-models-sub",
    "knowledge.ad-readout-origin-sub",
  ] {
    let text = t(key);
    assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
    for forbidden in [
      "逐字照录",
      "照录",
      "原文顺序",
      "顺序不变",
      "源自 core",
      "取自 core",
      "DIY_ANTENNAS",
      "crates/",
      "路由外壳",
      "页尾",
      "版式状态",
      "数据契约",
      "族级参考",
      "呈现派生",
      "STATIC",
      "SIG ·",
      "不写 URL",
    ] {
      assert!(
        !text.contains(forbidden),
        "{key} 含设计期说明「{forbidden}」：{text}"
      );
    }
  }
}

#[test]
fn model_name_keys_match_the_solver_names() {
  for &(_name, _material, _size, _desc, template) in DIY_ANTENNAS {
    let key = model_name_key(template);
    assert!(!key.is_empty(), "{template} 缺少模型名词条");
    assert_eq!(t(key), diy_model_name(template).unwrap());
    assert_eq!(model_name_text(template), diy_model_name(template).unwrap());
  }
}

#[test]
fn unknown_template_falls_back_to_the_solver_name_or_id() {
  assert_eq!(model_name_key("not-a-template"), "");
  assert_eq!(model_name_text("not-a-template"), "not-a-template");
}
