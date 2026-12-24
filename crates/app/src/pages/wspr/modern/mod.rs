//! WSPR 弱信号传播报告（现代风）：按设计板 `pg_wspr` 落成 S9「mW 链路台」
//! （MILLIWATT LINK）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 `3 概念 · 4 要点 · 10 段文字` /
//! 副标题 / 范围说明 + 340px 1 mW 链路仪）→ 01 三概念链（编号 / 英文 / 字形 / 术语 /
//! 说明 / 读法键）→ 02 报告链四站（发射 → 解码 → 查看 → 读图）→ 03 功率下限 + 四行要点
//! 台账（第 4 行单独标出使用边界）。页尾「自测 3 题」与「相关主题」仍由路由外壳追加。
//!
//! 数据口径：三条概念、四条要点来自 `ham_web_core::wspr::{WSPR_CONCEPTS, WSPR_NOTES}`
//! （编译期常量）；读法键、字形、报告链、功率下限与链路仪只是呈现派生，原文整句仍完整
//! 显示；所有计数由数组长度派生。页面无输入 / 判分 / 筛选 / 存储 / 请求；设计板专用的
//! 版式状态 / 数据契约 / 族级参考 / 页尾位置面板与页头签名徽标不进产品页。

mod concept_card;
mod concept_glyph;
mod concepts_panel;
mod globe_svg;
mod head;
mod link_section;
mod note_row;
mod ops_panel;
mod page;
mod path_panel;
mod path_step;
mod power_floor;
mod step_glyph;

use ham_web_core::wspr::WSPR_NOTES;

use crate::data::kt_tracked;
use crate::i18n::{pair, t, tp};

pub(crate) use page::ModernWsprPage;

/// 各卡共用同一种文本闭包，减少视图泛型实例；词典到达后仍由视图重新取译文。
pub(super) fn translated(text: &'static str) -> impl Fn() -> String {
  move || kt_tracked(text)
}

/// 概念计数：`3 概念`（复用既有计数词条，带复数）。
pub(super) fn concept_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.mdm-concept-count", count, &[&n])
}

/// 要点计数：`4 要点`（复用既有计数词条，带复数）。
pub(super) fn note_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.lc-tip-count", count, &[&n])
}

/// 原文段计数：`10 段文字`（带复数）。
pub(super) fn segment_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.wspr-segment-count", count, &[&n])
}

/// 报告链站数：`4 站`（复用既有计数词条，带复数）。
pub(super) fn station_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("rpg.unit-stations", count, &[&n])
}

/// `N 条`（复用既有计数词条，带复数）。
pub(super) fn item_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.formula-item-count", count, &[&n])
}

/// 03 使用要点面板口径：`4 条 · 功率 / 时间 / 核验 / 边界`。
pub(super) fn notes_meta_text() -> String {
  let tags = t("knowledge.wspr-notes-meta-tags");
  pair(&item_count_text(WSPR_NOTES.len()), &tags)
}

#[cfg(test)]
mod tests {
  use super::*;
  use ham_web_core::wspr::{WP_CONCEPT_META, WP_PATH, WSPR_CONCEPTS, text_count};

  #[test]
  fn counts_and_meta_derive_from_the_core_tables() {
    assert_eq!(concept_count_text(WSPR_CONCEPTS.len()), "3 概念");
    assert_eq!(note_count_text(WSPR_NOTES.len()), "4 要点");
    assert_eq!(segment_count_text(text_count()), "10 段文字");
    assert_eq!(station_count_text(WP_PATH.len()), "4 站");
    assert_eq!(item_count_text(3), "3 条");
    assert_eq!(notes_meta_text(), "4 条 · 功率 / 时间 / 核验 / 边界");
    assert_eq!(
      [
        concept_count_text(WSPR_CONCEPTS.len()),
        note_count_text(WSPR_NOTES.len()),
        segment_count_text(text_count()),
      ]
      .join(" · "),
      "3 概念 · 4 要点 · 10 段文字"
    );
    assert_eq!(WP_CONCEPT_META.len(), WSPR_CONCEPTS.len());
    assert_eq!(text_count(), 10);
  }

  #[test]
  fn scope_and_notes_keep_only_reader_facing_copy() {
    for key in [
      "knowledge.wspr-scope",
      "knowledge.wspr-link-note",
      "knowledge.wspr-concepts-foot",
      "knowledge.wspr-path-foot",
      "knowledge.wspr-ops-foot",
      "knowledge.wspr-lite-aria",
    ] {
      let text = t(key);
      assert!(
        !text.trim().is_empty() && text != key,
        "{key} missing translation"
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
        "数据契约",
        "版式状态",
        "族级参考",
        "静态",
        "新数据",
      ] {
        assert!(
          !text.contains(forbidden),
          "{key} contains design note '{forbidden}': {text}"
        );
      }
    }
  }
}
