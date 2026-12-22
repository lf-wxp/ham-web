//! 传播与电离层（现代风）：按设计板 `pg_propagation` 落成 S9「电离层剖面台」
//! （IONOSPHERE DECK）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 `共 4 层 · 4 种传播方式 · 10 概念 ·
//! 4 要点 · 22 条` / 副标题 / 范围说明 + 340px 剖面仪）→ 01 电离层剖面（F2 → D
//! 四层）→ 02 传播方式（2×2 路径卡 + 形态示意）→ 03 关键概念（两列 10 条）→
//! 04 低频段（160 / 80 读数 + 四条要点）。
//!
//! 数据口径：4 层、4 种方式、10 条概念与 4 条要点全部来自 `ham_web_core::propagation`
//! （编译期常量）；中文原文与派生标签经 `kt_tracked` 走知识库词典。层码、昼夜 / 作用
//! 旗标、术语键、概念分类、路径形态图与低频段窗口读数只是呈现派生，原文整句仍完整显示；
//! 所有计数由数组长度派生。页面无输入 / 判分 / 筛选 / 存储 / 请求；页尾「自测 3 题」与
//! 「相关主题」仍由路由外壳追加；设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置
//! 面板与页头签名徽标不进产品页。

mod concepts_panel;
mod head;
mod layers_panel;
mod low_band_panel;
mod page;
mod path_card;
mod path_glyph;
mod paths_panel;
mod sounding;

use ham_web_core::propagation::{CONCEPTS, LAYERS, LOW_BAND_TIPS, PROPAGATION_MODES};

use crate::data::kt_tracked;
use crate::i18n::{pair, t, tp};

pub(crate) use page::ModernPropagationPage;

/// 各卡共用同一种文本闭包，减少视图泛型实例；词典到达后仍由视图重新取译文。
pub(super) fn translated(text: &'static str) -> impl Fn() -> String {
  move || kt_tracked(text)
}

/// 电离层与频率协调的层级在外语中用词不同。
pub(super) fn layer_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.prp-layer-count", count, &[&n])
}

/// 传播方式与调制方案在外语中用词不同。
pub(super) fn mode_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.prp-mode-count", count, &[&n])
}

/// `10 概念`。
pub(super) fn concept_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.mdm-concept-count", count, &[&n])
}

/// `4 要点`。
pub(super) fn tip_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.lc-tip-count", count, &[&n])
}

/// 面板口径用的条目数（`10 条` / `22 条`）。
pub(super) fn item_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.formula-item-count", count, &[&n])
}

/// `4 条 DX 要点`。
pub(super) fn low_tip_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.prp-low-tip-count", count, &[&n])
}

/// 01 剖面的面板口径：`共 4 层 · 自高到低`。
pub(super) fn layers_meta_text() -> String {
  pair(
    &layer_count_text(LAYERS.len()),
    &t("knowledge.prp-top-down"),
  )
}

/// 02 传播方式的面板口径：`4 种传播方式 · 频段与距离`。
pub(super) fn paths_meta_text() -> String {
  pair(
    &mode_count_text(PROPAGATION_MODES.len()),
    &t("knowledge.prp-paths-meta-tail"),
  )
}

/// 03 关键概念的面板口径：`10 条`。
pub(super) fn concepts_meta_text() -> String {
  item_count_text(CONCEPTS.len())
}

/// 04 低频段的面板口径：`160m / 80m · 4 条 DX 要点`。
pub(super) fn low_meta_text() -> String {
  pair("160m / 80m", &low_tip_count_text(LOW_BAND_TIPS.len()))
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::i18n::t;

  #[test]
  fn counts_and_meta_derive_from_the_core_tables() {
    assert_eq!(layer_count_text(LAYERS.len()), "共 4 层");
    assert_eq!(mode_count_text(PROPAGATION_MODES.len()), "4 种传播方式");
    assert_eq!(concept_count_text(CONCEPTS.len()), "10 概念");
    assert_eq!(tip_count_text(LOW_BAND_TIPS.len()), "4 要点");
    assert_eq!(item_count_text(22), "22 条");
    assert_eq!(low_tip_count_text(LOW_BAND_TIPS.len()), "4 条 DX 要点");
    assert_eq!(layers_meta_text(), "共 4 层 · 自高到低");
    assert_eq!(paths_meta_text(), "4 种传播方式 · 频段与距离");
    assert_eq!(concepts_meta_text(), "10 条");
    assert_eq!(low_meta_text(), "160m / 80m · 4 条 DX 要点");
    assert_eq!(
      LAYERS.len() + PROPAGATION_MODES.len() + CONCEPTS.len() + LOW_BAND_TIPS.len(),
      22
    );
  }

  #[test]
  fn scope_and_footnotes_keep_only_reader_facing_copy() {
    for key in [
      "knowledge.prp-scope",
      "knowledge.prp-sounding-note",
      "knowledge.prp-layers-foot",
      "knowledge.prp-paths-foot",
      "knowledge.prp-concepts-foot",
      "knowledge.prp-low-foot",
    ] {
      let text = t(key);
      assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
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
      ] {
        assert!(
          !text.contains(forbidden),
          "{key} 含设计期说明「{forbidden}」：{text}"
        );
      }
    }
  }
}
