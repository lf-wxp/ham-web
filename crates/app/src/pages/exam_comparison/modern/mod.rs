//! 多国题库对照（现代风）：按设计板 `pg_exam_comparison` 落成 S9「三体系对照台」。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 / 副标题 / 范围说明 + 静态标签、
//! 三旗序位刻度与注）→ 三体系对照矩阵（3 序位 × 3 体系，横向对照）→ 体系档案
//! （官方来源 / 收录状态）→ 数字口径（三条注释）→ 溯源行。窄屏序位成块头、
//! 三体系纵排且无横向滚动。
//!
//! 数据口径：3 套体系 × 3 级全部来自 `ham_web_core::exam_comparison::SYSTEMS`；
//! 序位是呈现分组（按 `levels` 下标对齐），非官方等价认定；码位与主场状态是
//! 页面层的呈现元数据，由单测守着与 core 数据一一对应。计数全部由数组长度派生。
//! 本页没有输入 / 判分 / 筛选 / 存储 / 请求；设计板专用的版式状态 / 数据契约 /
//! 族级参考不进产品页。

mod cell;
mod discipline;
mod dossier;
mod dossiers;
mod emphasis;
mod head;
mod matrix;
mod page;
mod ribbon;
mod state_badge;
mod tier_row;

use ham_web_core::exam_comparison::SYSTEMS;

use crate::i18n::{t, tf, tp};

pub(crate) use page::ModernExamComparison;

/// 一套体系的呈现元数据：码位与「本站主场」收录状态。
///
/// core 的 `System` 只带国家 / 体系名 / 机构 / 来源 / 收录说明；码位与徽标语气是
/// 产品页的呈现映射，单测守着它与 `SYSTEMS` 等长、且主页状态与站内来源一致。
pub(super) struct SystemMeta {
  /// 两位字母码位（`CN` / `US` / `UK`），同时作 `data-code`。
  pub code: &'static str,
  /// 本站是否已收录全量题库（界面文案显示 `本站主场`）。
  pub home: bool,
}

pub(super) const SYSTEM_META: [SystemMeta; 3] = [
  SystemMeta {
    code: "CN",
    home: true,
  },
  SystemMeta {
    code: "US",
    home: false,
  },
  SystemMeta {
    code: "UK",
    home: false,
  },
];

/// 一个序位（呈现分组，按 `levels` 下标横向对齐，不是 core 字段）。
pub(super) struct TierDef {
  /// 两位序位号（`01`–`03`）。
  pub no: &'static str,
  /// 序位说明词条。
  pub hint_key: &'static str,
}

pub(super) const TIERS: [TierDef; 3] = [
  TierDef {
    no: "01",
    hint_key: "knowledge.exam-comparison-tier-1-hint",
  },
  TierDef {
    no: "02",
    hint_key: "knowledge.exam-comparison-tier-2-hint",
  },
  TierDef {
    no: "03",
    hint_key: "knowledge.exam-comparison-tier-3-hint",
  },
];

/// 级别总数（由 `SYSTEMS` 派生）。
pub(super) fn total_levels() -> usize {
  SYSTEMS.iter().map(|system| system.levels.len()).sum()
}

/// 「N 套体系」复数文案。
///
/// 计数各自保留字面量 key 直接调 `tp()`：`check-i18n` 靠源码里的字面量识别复数变体，
/// 抽成通用 helper 会让工具看不到调用点、把 en / es 的复数变体判成未使用。
pub(super) fn systems_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.exam-comparison-count-systems", count, &[&n])
}

/// 「N 个级别」复数文案。
fn levels_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.exam-comparison-count-levels", count, &[&n])
}

/// 「N 个来源」复数文案。
fn sources_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.exam-comparison-count-sources", count, &[&n])
}

/// 「N 个序位」复数文案。
fn tiers_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.exam-comparison-count-tiers", count, &[&n])
}

/// 「N 套官方来源」复数文案。
fn official_sources_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.exam-comparison-source-count", count, &[&n])
}

/// 两段读数之间的中点分隔词条（`A · B`）。
fn pair(left: &str, right: &str) -> String {
  tf("common.pair", &[left, right])
}

/// 页头计数：`3 体系 · 9 级别 · 3 来源`（与设计板同序）。
pub(super) fn summary_text() -> String {
  pair(
    &pair(&systems_text(SYSTEMS.len()), &levels_text(total_levels())),
    &sources_text(SYSTEMS.len()),
  )
}

/// 对照矩阵面板头口径：`3 体系 · 3 序位 · 9 级别`。
pub(super) fn matrix_meta_text() -> String {
  pair(
    &pair(&systems_text(SYSTEMS.len()), &tiers_text(TIERS.len())),
    &levels_text(total_levels()),
  )
}

/// 体系档案面板头口径：`3 套官方来源 · 收录状态`。
pub(super) fn dossiers_meta_text() -> String {
  pair(
    &official_sources_text(SYSTEMS.len()),
    &t("knowledge.exam-comparison-coverage-status"),
  )
}

/// 标题后缀码位：`CN · US · UK`（由呈现元数据派生，不写死展示串）。
pub(super) fn codes_text() -> String {
  SYSTEM_META
    .iter()
    .map(|meta| meta.code)
    .collect::<Vec<_>>()
    .join(" · ")
}

/// 序位标题：`第 1 级` / `Tier 1` / `Nivel 1`。
pub(super) fn tier_label(tier: usize) -> String {
  tf("knowledge.exam-comparison-tier-label", &[&tier.to_string()])
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn system_meta_lines_up_with_core_systems() {
    assert_eq!(SYSTEMS.len(), SYSTEM_META.len());
    assert_eq!(SYSTEM_META.len(), 3);
    let expected = [("CN", "中国"), ("US", "美国"), ("UK", "英国")];
    for (index, system) in SYSTEMS.iter().enumerate() {
      let meta = &SYSTEM_META[index];
      assert_eq!(meta.code, expected[index].0, "码位必须与体系一一对应");
      assert_eq!(system.country, expected[index].1, "码位必须与国家一一对应");
      // 站内来源（以 `/` 开头）的系统才是本站主场，避免页头徽标与来源链接口径分叉。
      assert_eq!(
        meta.home,
        system.source.1.starts_with('/'),
        "{} 的主场状态应与站内来源一致",
        meta.code
      );
    }
  }

  #[test]
  fn every_system_has_one_level_per_tier() {
    assert_eq!(TIERS.len(), 3);
    for (index, tier) in TIERS.iter().enumerate() {
      assert_eq!(tier.no, format!("{:02}", index + 1));
      assert!(tier.hint_key.starts_with("knowledge.exam-comparison-tier-"));
    }
    for system in SYSTEMS {
      assert_eq!(
        system.levels.len(),
        TIERS.len(),
        "每套体系必须恰好有 3 个级别，矩阵才能按序位横排"
      );
    }
  }
}
