//! EME 月面反射（现代风）：按设计板 `eme` 落成 S9「地月地链路台」。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 `5 概念 · 3 要求 · 3 要点 ·
//! 8 频段` / 副标题 / 范围说明 + 340px 地月地链路仪）→ 01 计划器（频段键 + 参数表单 +
//! 此刻读数）→ 02 仰角剖面与未来 24 小时时刻表 → 03 本台与共同窗口条 →
//! 04 五概念卡 → 05 设备要求台账 → 06 操作要点。页尾自测与相关主题仍由路由外壳追加。
//!
//! 数据口径：五条概念、三项设备要求与三条要点来自 `ham_web_core::eme`
//! （编译期常量）；计划器读数、24 小时时刻表与窗口由 `ham_web_core::eme_plan::plan`
//! 本地同步计算。读法键、编码、英文名、摘录 chip、剖面与窗口条只是呈现派生，
//! 原文整句仍完整显示；所有计数由数组长度派生。设计板专用的版式状态 / 数据契约 /
//! 族级参考 / 页尾位置面板与页头签名徽标不进产品页。

mod concept_card;
mod concepts_panel;
mod head;
mod horizon_panel;
mod link_section;
mod link_svg;
mod ops_panel;
mod page;
mod planner_panel;
mod profile_svg;
mod requirement_row;
mod requirements_panel;
mod time_axis;
mod tip_row;
mod window_block;
mod window_item;
mod windows_panel;

use ham_web_core::eme::{EME_BANDS_MHZ, EME_INPUT_COUNT};

use crate::data::kt_tracked;
use crate::i18n::tp;

pub(crate) use page::ModernEmePage;

/// 各卡与台账共用同一种文本闭包，减少视图泛型实例；词典到达后仍由视图重新取译文。
pub(super) fn translated(text: &'static str) -> impl Fn() -> String {
  move || kt_tracked(text)
}

/// 概念计数：`5 概念`（复用既有计数词条，带复数）。
pub(super) fn concept_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.mdm-concept-count", count, &[&n])
}

/// 要求计数：`3 要求`（带复数）。
pub(super) fn req_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.eme-req-count", count, &[&n])
}

/// 要点计数：`3 要点`（复用既有计数词条，带复数）。
pub(super) fn tip_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.lc-tip-count", count, &[&n])
}

/// 频段计数：`8 频段`（带复数）。
pub(super) fn band_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.lor-band-count", count, &[&n])
}

/// `5 条`（复用既有计数词条，带复数）。
pub(super) fn item_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.formula-item-count", count, &[&n])
}

/// 01 计划器面板口径：`8 档频段 · 4 项输入 · 此刻读数`（频段与输入项数由常量派生）。
pub(super) fn planner_meta_text() -> String {
  let bands = EME_BANDS_MHZ.len();
  let (n, inputs) = (bands.to_string(), EME_INPUT_COUNT.to_string());
  tp("knowledge.eme-planner-meta", bands, &[&n, &inputs])
}

/// 02 面板口径：`10 个时刻 · 只列月球在地平线之上`。
pub(super) fn horizon_meta_text(rows: usize) -> String {
  let n = rows.to_string();
  tp("knowledge.eme-horizon-meta", rows, &[&n])
}

/// 03 只统计本台窗口；两端的共同窗口是子区间，不能相加。
pub(super) fn windows_meta_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.eme-windows-meta", count, &[&n])
}

/// 05 面板口径：`3 项 · 项目 / 要求 / 说明`。
pub(super) fn requirements_meta_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.eme-reqs-meta", count, &[&n])
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::i18n::t;
  use ham_web_core::eme::{EME_BANDS_MHZ, EME_CONCEPTS, EME_REQUIREMENTS, EME_TIPS, text_count};

  #[test]
  fn counts_and_meta_derive_from_the_core_tables() {
    assert_eq!(concept_count_text(EME_CONCEPTS.len()), "5 概念");
    assert_eq!(req_count_text(EME_REQUIREMENTS.len()), "3 要求");
    assert_eq!(tip_count_text(EME_TIPS.len()), "3 要点");
    assert_eq!(band_count_text(EME_BANDS_MHZ.len()), "8 频段");
    assert_eq!(item_count_text(5), "5 条");
    assert_eq!(planner_meta_text(), "8 档频段 · 4 项输入 · 此刻读数");
    assert_eq!(horizon_meta_text(10), "10 个时刻 · 只列月球在地平线之上");
    assert_eq!(windows_meta_text(1), "本台 1 个窗口 · 1 分钟精度");
    assert_eq!(requirements_meta_text(3), "3 项 · 项目 / 要求 / 说明");
    assert_eq!(text_count(), 22);
  }

  #[test]
  fn scope_and_notes_keep_only_reader_facing_copy() {
    let keys = [
      "knowledge.eme-scope",
      "knowledge.eme-link-note",
      "knowledge.eme-band-note",
      "knowledge.eme-profile-note",
      "knowledge.eme-horizon-foot",
      "knowledge.eme-windows-foot",
    ];
    for key in keys {
      let text = t(key);
      assert!(
        !text.trim().is_empty() && text != key && !text.contains("{}"),
        "{key} missing translation: {text}"
      );
      for forbidden in [
        "原文",
        "逐字",
        "照录",
        "core",
        "crates/",
        "派生",
        "单测",
        "本板",
        "路由外壳",
        "页尾",
        "STATIC",
        "SIG ·",
        "LOCAL ·",
        "数据契约",
        "版式状态",
        "族级参考",
        "静态",
      ] {
        assert!(
          !text.contains(forbidden),
          "{key} contains design note '{forbidden}': {text}"
        );
      }
    }
  }
}
