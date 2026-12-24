//! 传播预测（现代风）：按设计板 `pg_muf` 落成 S9「传播预测台」（FORECAST DESK）。
//!
//! 版式：页头（眉标 / 30px 标题 + 等宽后缀 + 派生计数 `10 波段 × 24 时刻 · 4 概念 ·
//! 4 条建议` / 副标题 / 范围说明 + 340px 频率闸门）→ 01 开窗矩阵（太阳活动状态带 +
//! 4 项参数、10 × 24 矩阵、路径 / 选中格 / 推荐侧栏与逐时曲线）→ 02 点对点（按需请求）→
//! 概念与波段建议两块速查。页尾自测与相关主题仍由路由外壳追加。
//!
//! 数据口径：矩阵、路径读数、逐时曲线与推荐由 `ham_web_core::voacap::heatmap` 本地逐时计算；
//! 点对点走 `GET /api/voacap`，实时太阳活动走 `GET /api/solar`（可选）。概念与建议来自
//! `ham_web_core::muf::{MUF_CONCEPTS, BAND_CHOICE}`；英文小标、摘录键、建议波段、闸门尺、
//! 五档色与 OWF 比例尺只是呈现派生，原文整句仍完整显示；所有计数由数组长度派生。
//! 设计板专用的状态 / 版式 / 数据契约 / 族级参考面板与页头签名徽标不进产品页。

mod advice_panel;
mod cell_block;
mod concept_card;
mod concepts_panel;
mod curve_block;
mod gate_section;
mod gate_svg;
mod head;
mod heat_body;
mod heat_form;
mod heat_matrix;
mod heat_side;
mod matrix_panel;
mod muf_bar;
mod p2p_panel;
mod p2p_result;
mod page;
mod path_block;
mod reco_block;
mod solar_status;
mod time_bar;

use ham_web_core::muf::forecast::grid_unparseable;
use ham_web_core::muf::{BAND_CHOICE, MUF_CONCEPTS};
use ham_web_core::voacap::{HF_BANDS, HOURS_PER_DAY};

use super::heat::{HeatState, hour_label};
use crate::data::kt_tracked;
use crate::i18n::{pair, t, tp};

pub(crate) use page::ModernMufPage;

/// 各卡共用同一种文本闭包，减少视图泛型实例；词典到达后仍由视图重新取译文。
pub(super) fn translated(text: &'static str) -> impl Fn() -> String {
  move || kt_tracked(text)
}

/// 可靠度百分比（四舍五入到整数）。
pub(super) fn percent(reliability: f64) -> String {
  format!("{:.0}", reliability * 100.0)
}

/// 波段计数：`10 波段`。
pub(super) fn band_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.au-band-count", count, &[&n])
}

/// 时刻计数：`24 时刻`。
pub(super) fn hour_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.muf-hour-count", count, &[&n])
}

/// 概念计数：`4 概念`（复用既有计数词条）。
pub(super) fn concept_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.mdm-concept-count", count, &[&n])
}

/// 建议计数：`4 条建议`。
pub(super) fn advice_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.muf-advice-count", count, &[&n])
}

/// `N 条`（复用既有计数词条）。
pub(super) fn item_count_text(count: usize) -> String {
  let n = count.to_string();
  tp("exam.formula-item-count", count, &[&n])
}

/// 页头与 01 面板共用：`10 波段 × 24 时刻`。
pub(super) fn band_hour_count_text() -> String {
  format!(
    "{} × {}",
    band_count_text(HF_BANDS.len()),
    hour_count_text(HOURS_PER_DAY)
  )
}

/// 01 面板口径：`10 波段 × 24 时刻 · 本机计算`。
pub(super) fn matrix_meta_text() -> String {
  pair(&band_hour_count_text(), &t("knowledge.muf-local-calc"))
}

/// 02 面板口径：`按需联网`。
pub(super) fn p2p_meta_text() -> String {
  t("knowledge.muf-p2p-meta")
}

/// 03 面板口径：`4 条`。
pub(super) fn concepts_meta_text() -> String {
  item_count_text(MUF_CONCEPTS.len())
}

/// 04 面板口径：`4 条 · 条件 → 波段`。
pub(super) fn advice_meta_text() -> String {
  pair(
    &item_count_text(BAND_CHOICE.len()),
    &t("knowledge.muf-advice-meta-tail"),
  )
}

/// 页头闸门注：把波段数填进读者向读图提示。
pub(super) fn gate_note_text() -> String {
  let n = HF_BANDS.len().to_string();
  tp("knowledge.muf-gate-note", HF_BANDS.len(), &[&n])
}

/// 矩阵容器的可访问名：把波段数填进提示。
pub(super) fn matrix_aria_text() -> String {
  let n = HF_BANDS.len().to_string();
  tp("knowledge.muf-matrix-aria", HF_BANDS.len(), &[&n])
}

/// 01 脚注：把 24 个时刻填进统计口径。
pub(super) fn matrix_foot_text() -> String {
  let n = HOURS_PER_DAY.to_string();
  tp("knowledge.muf-matrix-foot", HOURS_PER_DAY, &[&n])
}

/// 02 波段条容器的可访问名：`10 个 HF 波段的可用性与可靠度`。
pub(super) fn p2p_bands_aria_text(count: usize) -> String {
  let n = count.to_string();
  tp("knowledge.muf-p2p-bands-aria", count, &[&n])
}

#[cfg(test)]
mod tests {
  use super::*;
  use crate::i18n::t;

  #[test]
  fn counts_and_meta_derive_from_the_core_tables() {
    assert_eq!(band_count_text(HF_BANDS.len()), "10 波段");
    assert_eq!(hour_count_text(HOURS_PER_DAY), "24 时刻");
    assert_eq!(band_hour_count_text(), "10 波段 × 24 时刻");
    assert_eq!(concept_count_text(MUF_CONCEPTS.len()), "4 概念");
    assert_eq!(advice_count_text(BAND_CHOICE.len()), "4 条建议");
    assert_eq!(item_count_text(4), "4 条");
    assert_eq!(matrix_meta_text(), "10 波段 × 24 时刻 · 本机计算");
    assert_eq!(p2p_meta_text(), "按需联网");
    assert_eq!(concepts_meta_text(), "4 条");
    assert_eq!(advice_meta_text(), "4 条 · 条件 → 波段");
    assert_eq!(
      gate_note_text(),
      "闸门只表三者的关系与 10 个 HF 波段的位置；位置随路径与时刻变化，不是本页读数。"
    );
    assert_eq!(
      matrix_aria_text(),
      "可靠度矩阵：10 个 HF 波段 × 24 个 UTC 整点"
    );
    assert_eq!(
      matrix_foot_text(),
      "格内五档为可靠度 0 / <25% / <50% / <75% / ≥75%；最佳时刻取 24 个时刻中可用波段可靠度之和最大者，并列取较早；推荐取该时刻可靠度前 4，少于 4 条按实际条数显示。"
    );
  }

  #[test]
  fn matrix_labels_show_three_hour_ticks_and_whole_percentages() {
    assert_eq!(hour_label(0), "00");
    assert_eq!(hour_label(3), "03");
    assert_eq!(hour_label(4), "");
    assert_eq!(hour_label(23), "");
    assert_eq!(percent(0.89), "89");
  }

  #[test]
  fn scope_and_notes_keep_only_reader_facing_copy() {
    let keys = [
      "knowledge.muf-scope",
      "knowledge.muf-gate-note",
      "knowledge.muf-matrix-foot",
      "knowledge.muf-p2p-meta",
      "knowledge.muf-p2p-foot",
      "knowledge.muf-concepts-foot",
      "knowledge.muf-advice-foot",
    ];
    for key in keys {
      let text = t(key);
      assert!(!text.trim().is_empty() && text != key, "{key} 缺少译文");
      for forbidden in [
        "原文",
        "逐字",
        "照录",
        "core",
        "crates/",
        "/api/",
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
      ] {
        assert!(
          !text.contains(forbidden),
          "{key} 含设计期说明「{forbidden}」：{text}"
        );
      }
    }
  }
}
