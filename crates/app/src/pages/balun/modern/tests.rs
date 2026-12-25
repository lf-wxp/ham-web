//! 这里只核对词条与显示结果；数量、分组和区间由 core 的测试覆盖。

use ham_web_core::balun::{BALUN_MIXES, BALUN_TURNS_RANGES, BalunRatioGroup, BalunReading};
use leptos::prelude::{GetUntracked, Set};

use super::labels::*;
use crate::i18n::{Locale, locale, t};

#[test]
fn counts_and_meta_use_the_translated_labels() {
  assert_eq!(concept_count_text(), "5 概念");
  assert_eq!(ratio_count_text(), "5 阻抗比");
  assert_eq!(tip_count_text(), "4 条要点");
  assert_eq!(segment_count_text(), "29 段文字");
  assert_eq!(index_aria_text(), "5 条概念索引");
  assert_eq!(identify_meta_text(), "5 条 · 2 转换方向 + 3 实现方式");
  assert_eq!(subcount_a_text(), "2 条 · 先看两端是什么");
  assert_eq!(subcount_b_text(), "3 条 · 扼流或变压");
  assert_eq!(ratios_meta_text(), "5 条 · 4 个比值 · 1 条易混对照");
  assert_eq!(build_meta_text(), "4 条 · 材质 3 档 · 匝数 2 档");
  assert_eq!(concepts_sub_text(), "2 转换方向 · 3 实现方式");
  assert_eq!(ratios_sub_text(), "4 个比值 · 含 2 条 4:1");
  assert_eq!(segments_sub_text(), "10 + 15 + 4 · 概念 / 阻抗比 / 要点");
  assert_eq!(
    scope_text(),
    "只做速查：先把 5 条概念分成「转换方向」与「实现方式」，再按阻抗比读 5 条典型用途，最后用 4 条要点选材质、匝数与功率。不提供选型 / 匝数 / 阻抗计算，也不联网取器件参数。"
  );
}

#[test]
fn mix_keys_match_the_model_on_each_row() {
  for (mix, (name_key, use_key)) in BALUN_MIXES.iter().zip(MIX_LABELS) {
    assert!(t(name_key).contains(*mix));
    assert_eq!(name_key.strip_suffix("-name"), use_key.strip_suffix("-use"));
    assert_ne!(t(use_key), use_key);
  }
}

#[test]
fn turns_labels_match_the_accessible_description() {
  let [toroid, air] = BALUN_TURNS_RANGES;
  assert_eq!(turns_value_text(toroid), "4–8 匝");
  assert_eq!(turns_value_text(air), "8–12 匝");
  assert_eq!(
    turns_aria_text(),
    "匝数尺：磁环 4–8 匝，空心 ugly balun 8–12 匝"
  );
}

#[test]
fn reading_labels_distinguish_untransformed_and_unknown_impedances() {
  assert_eq!(op_text(BalunRatioGroup::Ratio4To1), "÷ 4");
  assert_eq!(op_text(BalunRatioGroup::Ratio1To1), "不变换");
  assert_eq!(reading_text(BalunReading::Feedpoint), "天线馈电点");
  assert_eq!(reading_text(BalunReading::Coax), "同轴");
  assert_eq!(reading_text(BalunReading::LongWire), "高阻长线");
}

#[test]
fn spanish_readouts_use_decimal_comma() {
  let signal = locale();
  let prev = signal.get_untracked();
  signal.set(Locale::Es);
  let reading = BalunReading::Value("2.5–3.2 kΩ");
  let spanish = reading_text(reading);
  signal.set(prev);
  assert_eq!(spanish, "2,5–3,2 kΩ");
  assert_eq!(reading_text(reading), "2.5–3.2 kΩ");
}

#[test]
fn reader_copy_has_no_design_notes() {
  for key in [
    "knowledge.bn-scope",
    "knowledge.bn-figure-note",
    "knowledge.bn-figure-aria",
    "knowledge.bn-ratio-legend-note",
    "knowledge.bn-ratio-col-use",
    "knowledge.bn-trap-windom",
    "knowledge.bn-trap-folded",
    "knowledge.bn-trap-note",
    "knowledge.bn-note-unchanged",
    "knowledge.bn-note-windom",
    "knowledge.bn-note-folded",
    "knowledge.bn-note-long-wire",
    "knowledge.bn-note-efhw",
    "knowledge.bn-raw-01",
    "knowledge.bn-subhead-a",
    "knowledge.bn-subhead-b",
    "knowledge.bn-subhead-mix",
    "knowledge.bn-mix-aria",
  ] {
    let text = t(key);
    assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
    for forbidden in [
      "逐字照录",
      "照录",
      "原文顺序",
      "顺序不变",
      "取自 core",
      "BALUN_CONCEPTS",
      "BALUN_RATIOS",
      "BALUN_TIPS",
      "crates/",
      "路由外壳",
      "页尾",
      "版式状态",
      "数据契约",
      "族级参考",
      "STATIC",
      "SIG ·",
    ] {
      assert!(
        !text.contains(forbidden),
        "{key} 含设计期说明「{forbidden}」：{text}"
      );
    }
  }
}
