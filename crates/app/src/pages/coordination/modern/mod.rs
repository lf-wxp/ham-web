//! 频率协调（现代风）：按设计板 `pg_coordination` 落成 S9「协调台」（COORDINATION DESK）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 `9 概念 · 5 层级 · 6 波段 × 3 区 ·
//! 3 条流程 13 步 · 5 条要点` / 副标题 / 范围说明 + 340px 协调链 L0–L4）→ 01 概念台
//! （C01–C09 3×3）→ 02 层级梯（L0–L4 纵梯 + scope 与职责）→ 03 区际矩阵（6 波段 × 3 区，
//! ≤480 转波段卡）→ 04 三条流程（A / B / C 泳道 + 交接条）→ 05 要点与边界（4 + 1）。
//!
//! 数据口径：9 概念、5 层级、6 行区际差异、4 / 5 / 4 步流程与 5 条要点全部来自
//! `ham_web_core::coordination`（编译期常量）；中文原文经 `kt_tracked` 走知识库词典。
//! L0–L4 / C01–C09 / A–C / scope / 职责 / 交接条只是呈现派生，原文整句仍完整显示；
//! 所有计数由数组长度派生。页面无输入 / 判分 / 筛选 / 存储 / 请求；页尾「相关主题」仍由
//! 路由外壳追加（本页没有自测）；设计板专用的版式状态 / 数据契约 / 族级参考 / 页尾位置
//! 面板与页头签名徽标不进产品页。

mod chain_panel;
mod concept_cell;
mod concepts_panel;
mod flows_panel;
mod guard_panel;
mod handoff;
mod head;
mod ladder_panel;
mod lane;
mod matrix_panel;
mod matrix_row;
mod page;
mod step_row;
mod tier_row;
mod tip_row;

use ham_web_core::coordination::{
  COORDINATION_LANES, COORDINATION_TIPS, band_count, concept_count, coordination_handoff,
  flow_step_count, region_count, tier_count, tip_split,
};

use crate::data::kt_tracked;
use crate::i18n::{t, tf, tp};

pub(crate) use page::ModernCoordinationPage;

/// 各条共用的同一种文本闭包，减少视图泛型实例；词典到达后仍由视图重新取译文。
fn translated(text: &'static str) -> impl Fn() -> String {
  move || kt_tracked(text)
}

/// 页头概念计数（`9 概念`，复用现代数字模式的计数词条）。
pub(super) fn concept_count_text() -> String {
  let count = concept_count();
  tp("knowledge.mdm-concept-count", count, &[&count.to_string()])
}

/// 页头层级计数（`5 层级`）。
pub(super) fn tier_count_text() -> String {
  let count = tier_count();
  tp("knowledge.co-tier-count", count, &[&count.to_string()])
}

/// 协调链面板头与层级梯面板口径（`5 层`）。
pub(super) fn tier_unit_text() -> String {
  let count = tier_count();
  tp("knowledge.co-tier-unit", count, &[&count.to_string()])
}

/// 页头与区际矩阵口径（`6 波段 × 3 区`）。
pub(super) fn band_region_count_text() -> String {
  tf(
    "knowledge.co-band-count",
    &[&band_count().to_string(), &region_count().to_string()],
  )
}

/// 页头流程计数（`3 条流程 13 步`）。
pub(super) fn flow_count_text() -> String {
  tf(
    "knowledge.co-flow-count",
    &[
      &COORDINATION_LANES.len().to_string(),
      &flow_step_count().to_string(),
    ],
  )
}

/// 页头要点计数（`5 条要点`，复用 CW 操作的要点计数词条）。
pub(super) fn tip_count_text() -> String {
  let count = COORDINATION_TIPS.len();
  tp("knowledge.cw-tip-count", count, &[&count.to_string()])
}

/// 三条流程面板口径（`13 步 · A 4 / B 5 / C 4`，各泳道步数由步骤表派生）。
pub(super) fn flows_meta_text() -> String {
  let a = COORDINATION_LANES[0].steps.len();
  let b = COORDINATION_LANES[1].steps.len();
  let c = COORDINATION_LANES[2].steps.len();
  tf(
    "knowledge.co-flows-meta",
    &[
      &flow_step_count().to_string(),
      &a.to_string(),
      &b.to_string(),
      &c.to_string(),
    ],
  )
}

/// 单条泳道的步数（`4 步`，复用数字通信原理的步骤计数词条）。
pub(super) fn lane_step_count_text(count: usize) -> String {
  tp("knowledge.dcm-step-count", count, &[&count.to_string()])
}

/// 要点与边界面板口径（`4 条操作 · 1 条边界`）。
pub(super) fn guard_meta_text() -> String {
  let (ops, boundary) = tip_split();
  tf(
    "knowledge.co-guard-meta",
    &[&ops.to_string(), &boundary.to_string()],
  )
}

/// 要点与边界面板脚注（前 N 条操作、第 N+1 条边界的条号由要点数组派生）。
pub(super) fn guard_foot_text() -> String {
  let (ops, boundary) = tip_split();
  if ops + boundary == 0 {
    return String::new();
  }
  tf(
    "knowledge.co-guard-foot",
    &[&ops.to_string(), &(ops + 1).to_string()],
  )
}

/// 边界块里的条号（`第 5 项`）。
pub(super) fn boundary_nth_text(number: usize) -> String {
  tf("knowledge.co-boundary-nth", &[&number.to_string()])
}

/// 交接条说明：占位符分别是 B 泳道最后一步与它的下一步序号。
pub(super) fn handoff_note_text() -> String {
  let Some(link) = coordination_handoff() else {
    return String::new();
  };
  tf(
    "knowledge.co-handoff-note",
    &[
      &link.from_step.to_string(),
      &(link.from_step + 1).to_string(),
    ],
  )
}

/// 泳道原节名：复用旧页已有的三个界面词条。
pub(super) fn lane_title(id: &str) -> String {
  match id {
    "A" => t("knowledge.frequency-coordination-application-process"),
    "B" => t("knowledge.interference-handling-process"),
    _ => t("knowledge.interference-enforcement-regulator"),
  }
}

/// 每条泳道底部的读图提示词条。
pub(super) fn lane_foot_key(id: &str) -> &'static str {
  match id {
    "A" => "knowledge.co-lane-a-foot",
    "B" => "knowledge.co-lane-b-foot",
    _ => "knowledge.co-lane-c-foot",
  }
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::i18n::t;
  use ham_web_core::coordination::{COORDINATION_TIER_META, CoordScope, CoordTone};

  #[test]
  fn header_and_panel_counts_derive_from_the_core_tables() {
    assert_eq!(concept_count_text(), "9 概念");
    assert_eq!(tier_count_text(), "5 层级");
    assert_eq!(tier_unit_text(), "5 层");
    assert_eq!(band_region_count_text(), "6 波段 × 3 区");
    assert_eq!(flow_count_text(), "3 条流程 13 步");
    assert_eq!(tip_count_text(), "5 条要点");
    assert_eq!(flows_meta_text(), "13 步 · A 4 / B 5 / C 4");
    assert_eq!(lane_step_count_text(4), "4 步");
    assert_eq!(guard_meta_text(), "4 条操作 · 1 条边界");
    assert_eq!(boundary_nth_text(5), "第 5 项");
    assert_eq!(
      handoff_note_text(),
      "受扰流程第 5 步与查处流程第 1 步是同一次交接；查处是主管部门视角，不是爱好者流程的第 6 步。"
    );
  }

  #[test]
  fn scope_explains_the_three_questions_without_design_copy() {
    let scope = t("knowledge.co-scope");
    assert!(scope.contains("只回答三件事"));
    assert!(scope.contains("/bandplan"));
    assert!(!scope.contains("{}"));
    assert!(!scope.contains('9'));
    for forbidden in ["页尾", "路由外壳", "照录", "core", "派生", "本板"] {
      assert!(
        !scope.contains(forbidden),
        "范围说明含设计期说明「{forbidden}」：{scope}"
      );
    }
  }

  #[test]
  fn footnotes_keep_only_reader_facing_caveats() {
    for key in [
      "knowledge.co-chain-note",
      "knowledge.co-concepts-foot",
      "knowledge.co-tiers-foot",
      "knowledge.co-matrix-foot",
      "knowledge.co-lane-a-foot",
      "knowledge.co-lane-b-foot",
      "knowledge.co-lane-c-foot",
      "knowledge.co-flows-foot",
      "knowledge.co-guard-foot",
      "knowledge.co-read-6m",
      "knowledge.co-read-2m",
      "knowledge.co-handoff-note",
    ] {
      let text = t(key);
      assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
      for forbidden in [
        "原文",
        "逐字",
        "照录",
        "core",
        "派生",
        "单测",
        "本板",
        "路由外壳",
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

  #[test]
  fn lane_meta_is_covered_by_ui_copy_and_tone_tables() {
    assert_eq!(
      COORDINATION_LANES.map(|lane| lane.tone),
      [CoordTone::Green, CoordTone::Gold, CoordTone::Red]
    );
    assert_eq!(
      COORDINATION_TIER_META.map(|meta| meta.scope_key),
      [
        CoordScope::Intl,
        CoordScope::Intl,
        CoordScope::Nation,
        CoordScope::Nation,
        CoordScope::Local,
      ]
    );
    assert_eq!(
      COORDINATION_LANES.map(|lane| lane_title(lane.id)),
      [
        "频率协调申请流程",
        "受干扰处理流程",
        "干扰查处流程（主管部门）"
      ]
    );
  }
}
