//! CW 操作（现代风）：按设计板 `pg_cw_operating` 落成 S9「通联四拍」（QSO FOUR BEATS）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生读数 / 副标题 / 范围说明 +
//! 静态标签、键控包络装饰与注）→ 通联四拍面板（提示行 + 4 个阶段 ×
//! 阶段栏 / 操作要点 / 缩语两列 + 边界脚注）；窄屏单列且无横向滚动。
//!
//! 数据口径：10 条缩语与 4 条要点来自 `ham_web_core::cw_op`（编译期常量）；
//! 4 个阶段只是呈现分组（码 → 阶段），不新增 core 字段，计数全部由数组长度派生。
//! 本页没有输入 / 判分 / 筛选 / 存储；页尾「自测 3 题」与「相关主题」仍由路由外壳追加；
//! 设计板专用的版式状态 / 数据契约 / 族级参考不进产品页。

mod abbr;
mod envelope;
mod head;
mod page;
mod phase;
mod sequence;

use ham_web_core::cw_op::{CW_ABBREVIATIONS, CW_TIPS};

use crate::i18n::{tf, tp};

pub(crate) use page::ModernCwOpPage;

/// 一个通联阶段（呈现分组：不改变 `CW_ABBREVIATIONS` 的数据字段与顺序）。
pub(super) struct CwPhaseDef {
  /// 阶段标识：`data-phase` 与标题 `id` 共用（`cw-phase-<id>`）。
  pub id: &'static str,
  /// 两位阶段编号（`01`–`04`）。
  pub no: &'static str,
  /// 短标签与完整标题分别翻译，便于在窄屏上并排显示。
  pub label_key: &'static str,
  pub title_key: &'static str,
  /// 本阶段收录的缩语代码；释义仍从 `CW_ABBREVIATIONS` 查。
  pub codes: &'static [&'static str],
}

/// 通联四拍：发前检查 → 呼叫 → 交替与报告 → 收尾；与 `CW_TIPS` 按顺序一一对应。
pub(super) static PHASES: [CwPhaseDef; 4] = [
  CwPhaseDef {
    id: "before",
    no: "01",
    label_key: "knowledge.cw-phase-before-label",
    title_key: "knowledge.cw-phase-before-title",
    codes: &["QRL?"],
  },
  CwPhaseDef {
    id: "call",
    no: "02",
    label_key: "knowledge.cw-phase-call-label",
    title_key: "knowledge.cw-phase-call-title",
    codes: &["CQ", "DE"],
  },
  CwPhaseDef {
    id: "turn",
    no: "03",
    label_key: "knowledge.cw-phase-turn-label",
    title_key: "knowledge.cw-phase-turn-title",
    codes: &["K", "BK", "R", "RST"],
  },
  CwPhaseDef {
    id: "close",
    no: "04",
    label_key: "knowledge.cw-phase-close-label",
    title_key: "knowledge.cw-phase-close-title",
    codes: &["73", "88", "SK"],
  },
];

/// 「N 条缩语」复数文案。
///
/// 三条计数各自保留字面量 key 直接调 `tp()`：`check-i18n` 靠源码里的字面量识别复数变体，
/// 抽成 `count_text(key, n)` 会让工具看不到 `tp()` 调用、把 en / es 的复数变体判成未使用。
pub(super) fn abbr_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.cw-abbr-count", count, &[&n])
}

/// 「N 条要点」复数文案。
fn tip_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.cw-tip-count", count, &[&n])
}

/// 「N 个阶段」复数文案。
fn phase_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.cw-phase-count", count, &[&n])
}

/// 两段读数之间的中点分隔词条（`A · B`）。
fn pair(left: &str, right: &str) -> String {
  tf("common.pair", &[left, right])
}

/// 页头读数：`10 条缩语 · 4 条要点 · 4 个阶段`（与设计板同序）。
pub(super) fn summary_text() -> String {
  pair(
    &pair(
      &abbr_count_text(CW_ABBREVIATIONS.len()),
      &tip_count_text(CW_TIPS.len()),
    ),
    &phase_count_text(PHASES.len()),
  )
}

/// 通联四拍面板头口径：`4 个阶段 · 10 条缩语 · 4 条要点`。
pub(super) fn sequence_meta_text() -> String {
  pair(
    &pair(
      &phase_count_text(PHASES.len()),
      &abbr_count_text(CW_ABBREVIATIONS.len()),
    ),
    &tip_count_text(CW_TIPS.len()),
  )
}

/// 阶段标题的 `id`（阶段 `aria-labelledby` 引用）。
pub(super) fn phase_heading_id(id: &str) -> String {
  format!("cw-phase-{id}")
}

/// 阶段缩语列表的无障碍名：`发前检查缩语`。
pub(super) fn items_aria_label(title: &str) -> String {
  tf("knowledge.cw-items-aria", &[title])
}

/// 操作要点标签：`操作要点 01`。
pub(super) fn tip_label(no: &str) -> String {
  tf("knowledge.cw-tip-label", &[no])
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn phases_cover_every_abbreviation_exactly_once() {
    let codes: Vec<&str> = PHASES
      .iter()
      .flat_map(|phase| phase.codes.iter().copied())
      .collect();
    assert_eq!(codes.len(), CW_ABBREVIATIONS.len());
    for &(abbr, _) in CW_ABBREVIATIONS {
      let hits = codes.iter().filter(|&&code| code == abbr).count();
      assert_eq!(hits, 1, "缩语 {abbr} 必须恰好出现在一个阶段里");
    }
  }

  #[test]
  fn phases_align_with_tip_subjects_in_order() {
    let anchors = [
      ("before", "发送前先听"),
      ("call", "报呼号"),
      ("turn", "K/BK"),
      ("close", "73 或 SK"),
    ];
    assert_eq!(PHASES.len(), CW_TIPS.len());
    for (index, (id, anchor)) in anchors.iter().enumerate() {
      let phase = &PHASES[index];
      assert_eq!(phase.id, *id);
      assert_eq!(phase.no, format!("{:02}", index + 1));
      assert!(
        CW_TIPS[index].contains(anchor),
        "{} 拍应与「{anchor}」这条要点对应",
        phase.id
      );
    }
  }
}
