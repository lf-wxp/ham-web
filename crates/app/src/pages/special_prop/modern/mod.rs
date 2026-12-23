//! 特殊传播方式（现代风）：按设计板 `pg_special_prop` 落成 S9「三层路径图版」
//! （PATH PLATE）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 `6 种方式 · 3 层路径 · 18 条` /
//! 副标题 / 范围说明 + 340px 三层分层仪）→ 01 六条路径（A 地外 / B 电离层 / C 对流层
//! 三组，每组两卡：编码 / 类别 / 峰值 / 420×120 路径剖面 / 名称 / 英文 / 原理 / 特点 /
//! 读法键）。
//!
//! 数据口径：六条方式、原理与特点全部来自 `ham_web_core::special_prop::SPECIAL_MODES`
//! （编译期常量）；中文原文与派生标签经 `kt_tracked` 走知识库词典。分层、编码、峰值、
//! 剖面形态与读法键只是呈现派生，原文整句仍完整显示；所有计数由数组长度派生。页面无
//! 输入 / 判分 / 筛选 / 存储 / 请求；页尾「自测 3 题」与「相关主题」仍由路由外壳追加；
//! 设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置面板与页头签名徽标不进产品页。

mod group;
mod head;
mod mode_card;
mod page;
mod paths_panel;
mod section;
mod trace;

use ham_web_core::special_prop::{SP_GROUPS, SPECIAL_MODES};

use crate::data::kt_tracked;
use crate::i18n::{pair, tf, tp};

pub(crate) use page::ModernSpecialPropPage;

/// 各卡共用同一种文本闭包，减少视图泛型实例；词典到达后仍由视图重新取译文。
pub(super) fn translated(text: &'static str) -> impl Fn() -> String {
  move || kt_tracked(text)
}

/// 传播方式计数：`6 种方式`（带复数）。
pub(super) fn mode_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.sp-mode-count", count, &[&n])
}

/// 路径分层计数：`3 层路径`（带复数）。
pub(super) fn layer_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.sp-layer-count", count, &[&n])
}

/// `2 条`（复用既有计数词条，带复数）。
pub(super) fn item_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.formula-item-count", count, &[&n])
}

/// 01 六条路径的面板口径：`6 种方式 · 3 层路径`。
pub(super) fn paths_meta_text() -> String {
  pair(
    &mode_count_text(SPECIAL_MODES.len()),
    &layer_count_text(SP_GROUPS.len()),
  )
}

/// 卡片的峰值标签：`峰值 · 地外`（层名先经知识库词典翻译，由调用方传入）。
pub(super) fn peak_text(layer: &str) -> String {
  tf("knowledge.sp-card-peak", &[layer])
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::i18n::t;
  use ham_web_core::special_prop::text_count;

  #[test]
  fn counts_and_meta_derive_from_the_core_tables() {
    assert_eq!(mode_count_text(SPECIAL_MODES.len()), "6 种方式");
    assert_eq!(layer_count_text(SP_GROUPS.len()), "3 层路径");
    assert_eq!(item_count_text(2), "2 条");
    assert_eq!(paths_meta_text(), "6 种方式 · 3 层路径");
    assert_eq!(peak_text("地外"), "峰值 · 地外");
    assert_eq!(text_count(), 18);
    let covered: usize = SP_GROUPS.iter().map(|group| group.modes.len()).sum();
    assert_eq!(covered, SPECIAL_MODES.len());
  }

  #[test]
  fn scope_and_footnotes_keep_only_reader_facing_copy() {
    for key in [
      "knowledge.sp-scope",
      "knowledge.sp-sect-note",
      "knowledge.sp-sect-aria",
      "knowledge.sp-paths-foot",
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
      ] {
        assert!(
          !text.contains(forbidden),
          "{key} contains design note '{forbidden}': {text}"
        );
      }
    }
  }
}
