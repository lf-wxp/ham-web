//! 页面文案：计数、面板口径、关名、摘录与支撑标签；编号、缩写与图形不翻译。
//!
//! 计数全部由 `ham_web_core::antenna_installation` 的数组长度与派生函数给出，
//! 相关主题从 `core::related::RELATED` 的登记条目取。

use ham_web_core::antenna_installation::{
  INSTALL_GATES, INSTALL_SUPPORTS, INSTALL_TIPS, SUPPORT_TYPES, install_record_count,
};
use ham_web_core::related::RELATED;

use crate::data::core_text_tracked;
use crate::i18n::{t, tf, tp};

/// 页头计数：`3 种支撑`。
pub(super) fn support_count_text() -> String {
  let count = SUPPORT_TYPES.len();
  tp("knowledge.ai-support-count", count, &[&count.to_string()])
}

/// 页头计数：`4 条要点`（复用 `knowledge.cw-tip-count`，中文即「{} 条要点」）。
pub(super) fn tip_count_text() -> String {
  let count = INSTALL_TIPS.len();
  tp("knowledge.cw-tip-count", count, &[&count.to_string()])
}

/// 页头计数：`3 条相关主题`。
pub(super) fn related_count_text() -> String {
  let count = related_count();
  tp("knowledge.ai-related-count", count, &[&count.to_string()])
}

/// 支撑标签的词条键（`临时` / `基地` / `大型定向`）。未登记的支撑返回 `None`。
pub(super) fn support_tag_key(key: &str) -> Option<&'static str> {
  match key {
    "portable" => Some("knowledge.ai-tag-portable"),
    "mast" => Some("knowledge.ai-tag-mast"),
    "tower" => Some("knowledge.ai-tag-tower"),
    _ => None,
  }
}

/// 支撑标签文案：已登记的支撑走三语词条，否则为空串。
pub(super) fn support_tag_text(key: &str) -> String {
  support_tag_key(key).map(t).unwrap_or_default()
}

/// 要点关名的词条键。`height` 复用 `radio.altitude-label`（中文即「高度」）；
/// 未登记的要点返回 `None`。
pub(super) fn gate_name_key(key: &str) -> Option<&'static str> {
  match key {
    "height" => Some("radio.altitude-label"),
    "guy" => Some("knowledge.ai-gate-guy"),
    "feedline" => Some("knowledge.ai-gate-feedline"),
    "safety" => Some("knowledge.ai-gate-safety"),
    _ => None,
  }
}

/// 关名文案：已登记的要点走三语词条，否则为空串。
pub(super) fn gate_name_text(key: &str) -> String {
  gate_name_key(key).map(t).unwrap_or_default()
}

/// 要点摘录的词条键（只摘原文短语，不补做法与数值）。未登记返回 `None`。
pub(super) fn gate_short_key(key: &str) -> Option<&'static str> {
  match key {
    "height" => Some("knowledge.ai-gate-height-short"),
    "guy" => Some("knowledge.ai-gate-guy-short"),
    "feedline" => Some("knowledge.ai-gate-feedline-short"),
    "safety" => Some("knowledge.ai-gate-safety-short"),
    _ => None,
  }
}

/// 摘录文案：已登记的要点走三语词条，否则为空串。
pub(super) fn gate_short_text(key: &str) -> String {
  gate_short_key(key).map(t).unwrap_or_default()
}

/// 读数带第 1 格小注：`便携撑杆 / 桅杆 / 铁塔`。
pub(super) fn readout_supports_sub_text() -> String {
  SUPPORT_TYPES
    .iter()
    .map(|&(name, _, _)| core_text_tracked(name))
    .collect::<Vec<_>>()
    .join(" / ")
}

/// 读数带第 2 格小注：`高度 / 拉线 / 进线 / 安全`。
pub(super) fn readout_tips_sub_text() -> String {
  t("knowledge.ai-readout-tips-sub")
}

/// 读数带第 3 格小注：`3 行 + 4 条 · 全部列出`。
pub(super) fn readout_records_sub_text() -> String {
  let supports = SUPPORT_TYPES.len();
  let tips = INSTALL_TIPS.len();
  let rows = tp("common.lines", supports, &[&supports.to_string()]);
  let tips_text = tp("exam.formula-item-count", tips, &[&tips.to_string()]);
  tf("knowledge.ai-readout-records-sub", &[&rows, &tips_text])
}

/// `core::related::RELATED['/antenna-installation']` 的登记条目。
pub(super) fn related_items() -> &'static [(&'static str, &'static str)] {
  RELATED
    .iter()
    .find(|(route, _)| *route == "/antenna-installation")
    .map_or(&[], |(_, items)| *items)
}

/// 相关主题条数（`3 条`）。
pub(super) fn related_count() -> usize {
  related_items().len()
}

/// 读数带第 4 格小注：登记的相关主题名用 ` · ` 连接。
pub(super) fn related_sub_text() -> String {
  related_items()
    .iter()
    .map(|&(_, label)| core_text_tracked(label))
    .collect::<Vec<_>>()
    .join(" · ")
}

/// 01 面板口径：`3 级 · 方式 / 规模 / 用途`。
pub(super) fn ladder_meta_text() -> String {
  let levels = INSTALL_SUPPORTS.len();
  format!(
    "{} · {} / {} / {}",
    tp("knowledge.rst-level-count", levels, &[&levels.to_string()]),
    t("common.method"),
    t("common.scale"),
    t("common.uses"),
  )
}

/// 02 面板口径：`4 条 · H/G/F/S`。
pub(super) fn gates_meta_text() -> String {
  let tips = INSTALL_GATES.len();
  format!(
    "{} · H/G/F/S",
    tp("exam.formula-item-count", tips, &[&tips.to_string()])
  )
}

/// 原文条目总数（`7`），供读数与测试共用。
pub(super) fn record_count() -> usize {
  install_record_count()
}
