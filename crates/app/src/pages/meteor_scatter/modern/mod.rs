//! 流星散射（现代风）：按设计板 `pg_meteor_scatter` 落成 S9「余迹剖面台」
//! （TRAIL PROFILE）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 `4 概念 · 6 场流星雨 · 4 条要点` /
//! 副标题 / 范围说明 + 340px 余迹剖面仪）→ 01 四概念卡（编码 / 英文 / 术语 / 说明 /
//! 读法键）→ 02 12 月年历与 6 行流星雨台账（S1–S6 + 月份轨 + 名称 / 峰值时段 / 说明 /
//! 读法键）→ 03 操作要点四行 → 04 活动日历出口（44px 站内链接）。
//!
//! 数据口径：四条概念、六场流星雨与四条要点全部来自
//! `ham_web_core::meteor_scatter::{MS_CONCEPTS, METEOR_SHOWERS, MS_TIPS}`（编译期常量）；
//! 中文原文与派生标签经 `kt_tracked` 走知识库词典。年历月份、S1–S6、读法键、剖面形态
//! 与行内标签只是呈现派生，原文整句仍完整显示；所有计数由数组长度派生。页面无输入 /
//! 判分 / 筛选 / 存储 / 请求，也没有页尾自测与相关主题；设计板专用的版式状态 / 数据契约 /
//! 族级参考面板与页头签名徽标不进产品页。

mod concept_card;
mod concepts_panel;
mod exit_panel;
mod head;
mod ops_panel;
mod page;
mod section;
mod shower_row;
mod tip_row;
mod trace;
mod year_band;
mod year_panel;

use ham_web_core::meteor_scatter::METEOR_SHOWERS;

use crate::data::kt_tracked;
use crate::i18n::tp;

pub(crate) use page::ModernMeteorScatterPage;

/// 各卡共用同一种文本闭包，减少视图泛型实例；词典到达后仍由视图重新取译文。
pub(super) fn translated(text: &'static str) -> impl Fn() -> String {
  move || kt_tracked(text)
}

/// 概念计数：`4 概念`（复用既有计数词条，带复数）。
pub(super) fn concept_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.mdm-concept-count", count, &[&n])
}

/// 流星雨计数：`6 场流星雨`（带复数）。
pub(super) fn shower_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.ms-shower-count", count, &[&n])
}

/// 要点计数：`4 条要点`（复用既有计数词条，带复数）。
pub(super) fn tip_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.cw-tip-count", count, &[&n])
}

/// `4 条`（复用既有计数词条，带复数）。
pub(super) fn item_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.formula-item-count", count, &[&n])
}

/// 页头范围说明：`{}` 场主要流星雨由 `METEOR_SHOWERS` 长度派生。
pub(super) fn scope_text() -> String {
  let count = METEOR_SHOWERS.len();
  let n = count.to_string();
  tp("knowledge.ms-scope", count, &[&n])
}

/// 02 年历面板口径：`6 场 · 按峰值月份`。
pub(super) fn year_meta_text() -> String {
  let count = METEOR_SHOWERS.len();
  let n = count.to_string();
  tp("knowledge.ms-year-meta", count, &[&n])
}

/// 02 年历读图注：`{}` 场由 `METEOR_SHOWERS` 长度派生。
pub(super) fn year_caption_text() -> String {
  let count = METEOR_SHOWERS.len();
  let n = count.to_string();
  tp("knowledge.ms-year-caption", count, &[&n])
}

/// 04 出口的边界句：区分本页和活动日历的排序方式。
pub(super) fn exit_note_text() -> String {
  let count = METEOR_SHOWERS.len();
  let n = count.to_string();
  tp("knowledge.ms-exit-note", count, &[&n])
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::i18n::t;
  use ham_web_core::meteor_scatter::{MS_CONCEPTS, MS_TIPS, text_count};

  #[test]
  fn counts_and_meta_derive_from_the_core_tables() {
    assert_eq!(concept_count_text(MS_CONCEPTS.len()), "4 概念");
    assert_eq!(shower_count_text(METEOR_SHOWERS.len()), "6 场流星雨");
    assert_eq!(tip_count_text(MS_TIPS.len()), "4 条要点");
    assert_eq!(item_count_text(4), "4 条");
    assert_eq!(
      scope_text(),
      "只做速查：为什么流星余迹能反射 VHF、用哪个模式与波段、6 场主要流星雨何时峰值、操作上注意什么。近期流星雨见活动日历；传播预测 / 特殊传播 / EME 分别属于 /muf、/special-prop、/eme。"
    );
    assert_eq!(year_meta_text(), "6 场 · 按峰值月份");
    assert_eq!(
      year_caption_text(),
      "6 场按峰值月份排列，S1–S6 与下方条目对应；标尺只表示月份，不表示具体日期与 ZHR 高低。"
    );
    assert_eq!(
      exit_note_text(),
      "本页按峰值月份列出 6 场主要流星雨；活动日历按距下次峰值的天数排序。"
    );
    assert_eq!(text_count(), 30);
  }

  #[test]
  fn scope_and_notes_keep_only_reader_facing_copy() {
    let texts = [
      ("knowledge.ms-scope", scope_text()),
      ("knowledge.ms-inst-note", t("knowledge.ms-inst-note")),
      ("knowledge.ms-year-caption", year_caption_text()),
      ("knowledge.ms-exit-note", exit_note_text()),
    ];
    for (key, text) in texts {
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
