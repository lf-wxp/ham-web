//! 页面文案：计数、面板口径、组名、词条键与对应要素；编号、锚点与图形标签不翻译。
//!
//! 计数全部由 `ham_web_core::antenna_farm` 的数组长度、`topic_quiz::TOPIC_QUIZ_SIZE`
//! 与 `core::related::RELATED['/antenna-farm']` 的登记条目派生。

use ham_web_core::antenna_farm::{
  FARM_FACTORS, FARM_GROUPS, FARM_TIP_META, FARM_TIPS, farm_factor_index,
};
use ham_web_core::related::RELATED;
use ham_web_core::topic_quiz::TOPIC_QUIZ_SIZE;

use crate::i18n::{t, tf, tp};
use crate::kit_modern::instrument_parts::count_unit;

/// 页头计数：`6 条规划要素`。
pub(super) fn factor_count_text() -> String {
  let count = FARM_FACTORS.len();
  tp("knowledge.af-factor-count", count, &[&count.to_string()])
}

/// 页头计数：`3 组`（复用 `common.group-count`）。
pub(super) fn group_count_text() -> String {
  let count = FARM_GROUPS.len();
  tp("common.group-count", count, &[&count.to_string()])
}

/// 页头计数：`4 条实践要点`。
pub(super) fn tip_count_text() -> String {
  let count = FARM_TIPS.len();
  tp("knowledge.af-tip-count", count, &[&count.to_string()])
}

/// 页头计数：`自测 3 题 + 3 条相关`。
pub(super) fn after_count_text() -> String {
  let quiz = quiz_count().to_string();
  let related = related_count().to_string();
  tf("knowledge.af-after-count", &[&quiz, &related])
}

/// 页头导语：把规划要素与要点放回同一块场地（数字由数组长度派生）。
pub(super) fn intro_text() -> String {
  let factors = FARM_FACTORS.len().to_string();
  let tips = FARM_TIPS.len().to_string();
  tf("knowledge.af-intro", &[&factors, &tips])
}

/// 读数带第 1 格小注：`每条对应总图一个锚点`。
pub(super) fn readout_factors_sub_text() -> String {
  t("knowledge.af-readout-factors-sub")
}

/// 读数带第 2 格小注：`场地 → 落位 → 布线`。
pub(super) fn readout_order_sub_text() -> String {
  t("knowledge.af-readout-order-sub")
}

/// 读数带第 3 格小注：`布局 / 隔离 / 台账 / 接地`。
pub(super) fn readout_tips_sub_text() -> String {
  t("knowledge.af-readout-tips-sub")
}

/// 读数带第 4 格小注：`自测 3 题 + 相关主题 3 条`。
pub(super) fn readout_after_sub_text() -> String {
  let quiz = quiz_count().to_string();
  let related = related_count().to_string();
  tf("knowledge.af-readout-after-sub", &[&quiz, &related])
}

/// 读数带第 4 格单位：`3+3` 合计 6 项（复用 `learning.exam-schedule-count-checks` 的量词）。
pub(super) fn readout_after_unit() -> String {
  let total = quiz_count() + related_count();
  count_unit("learning.exam-schedule-count-checks", total)
}

/// 01 面板口径：`6 条 · 3 组`（复用 `exam.formula-item-count` 与 `common.group-count`）。
pub(super) fn ledger_meta_text() -> String {
  let factors = FARM_FACTORS.len();
  let groups = FARM_GROUPS.len();
  format!(
    "{} · {}",
    tp("exam.formula-item-count", factors, &[&factors.to_string()]),
    tp("common.group-count", groups, &[&groups.to_string()]),
  )
}

/// 01 面板说明：要素分成三组、F 编号与 A1–A6 一一对应（数字由数组长度派生）。
pub(super) fn ledger_intro_text() -> String {
  let factors = FARM_FACTORS.len().to_string();
  let groups = FARM_GROUPS.len().to_string();
  tf("knowledge.af-ledger-intro", &[&factors, &groups])
}

/// 02 面板口径：`4 条`。
pub(super) fn tips_meta_text() -> String {
  let tips = FARM_TIP_META.len();
  tp("exam.formula-item-count", tips, &[&tips.to_string()])
}

/// 分组名的词条键（`场地与清单` / `落位与隔离` / `布线与切换`）。未登记的分组返回 `None`。
pub(super) fn group_label_key(key: &str) -> Option<&'static str> {
  match key {
    "survey" => Some("knowledge.af-group-survey"),
    "layout" => Some("knowledge.af-group-layout"),
    "route" => Some("knowledge.af-group-route"),
    _ => None,
  }
}

/// 分组名文案：已登记的分组走三语词条，否则为空串。
pub(super) fn group_label_text(key: &str) -> String {
  group_label_key(key).map(t).unwrap_or_default()
}

/// 分组英文小标的词条键。未登记的分组返回 `None`。
pub(super) fn group_en_key(key: &str) -> Option<&'static str> {
  match key {
    "survey" => Some("knowledge.af-group-survey-en"),
    "layout" => Some("knowledge.af-group-layout-en"),
    "route" => Some("knowledge.af-group-route-en"),
    _ => None,
  }
}

/// 分组英文小标文案：已登记的分组走三语词条，否则为空串。
pub(super) fn group_en_text(key: &str) -> String {
  group_en_key(key).map(t).unwrap_or_default()
}

/// 分组短注的词条键（`先量场地，再列清单` 等）。未登记的分组返回 `None`。
pub(super) fn group_note_key(key: &str) -> Option<&'static str> {
  match key {
    "survey" => Some("knowledge.af-group-survey-note"),
    "layout" => Some("knowledge.af-group-layout-note"),
    "route" => Some("knowledge.af-group-route-note"),
    _ => None,
  }
}

/// 分组短注文案：已登记的分组走三语词条，否则为空串。
pub(super) fn group_note_text(key: &str) -> String {
  group_note_key(key).map(t).unwrap_or_default()
}

/// 分组列表的无障碍名：`场地与清单：2 条规划要素`。
pub(super) fn group_aria_text(label: &str, count: usize) -> String {
  tf("knowledge.af-group-aria", &[label, &count.to_string()])
}

/// 要素英文小标的词条键（`SITE` / `INVENTORY` 等）。未登记的要素返回 `None`。
pub(super) fn factor_en_key(key: &str) -> Option<&'static str> {
  match key {
    "site" => Some("knowledge.af-factor-site-en"),
    "list" => Some("knowledge.af-factor-list-en"),
    "spacing" => Some("knowledge.aa-t1-en"),
    "height" => Some("knowledge.af-factor-height-en"),
    "feedline" => Some("knowledge.af-factor-feedline-en"),
    "switch" => Some("knowledge.af-factor-switch-en"),
    _ => None,
  }
}

/// 要素英文小标文案：已登记的要素走三语词条，否则为空串。
pub(super) fn factor_en_text(key: &str) -> String {
  factor_en_key(key).map(t).unwrap_or_default()
}

/// 一条要素的原文摘录词条键（只摘原文短语，不补写法与数值）。未登记的要素返回空表。
pub(super) fn factor_chip_keys(key: &str) -> &'static [&'static str] {
  match key {
    "site" => &[
      "knowledge.af-chip-area",
      "knowledge.af-chip-erectable-height",
      "knowledge.af-chip-distance",
    ],
    "list" => &[
      "knowledge.af-chip-hf-dipole",
      "knowledge.af-chip-yagi",
      "tools.ground-wave-pol-vertical",
      "knowledge.af-chip-vhf-uhf",
    ],
    "spacing" => &[
      "knowledge.af-chip-enough-spacing",
      "knowledge.af-chip-less-coupling",
      "knowledge.af-chip-pattern-distortion",
    ],
    "height" => &[
      "knowledge.af-chip-staggered",
      "knowledge.af-chip-high-on-top",
      "knowledge.af-chip-low-below",
    ],
    "feedline" => &[
      "knowledge.af-chip-grouped-routing",
      "knowledge.af-chip-ground-nearby",
      "knowledge.af-chip-avoid-parallel",
    ],
    "switch" => &[
      "knowledge.af-chip-rotator",
      "knowledge.af-chip-antenna-switch",
      "knowledge.af-chip-stacking-switch",
    ],
    _ => &[],
  }
}

/// 要点卡标题的词条键。未登记的要点返回 `None`。
pub(super) fn tip_title_key(key: &str) -> Option<&'static str> {
  match key {
    "orthogonal" => Some("knowledge.af-tip-orthogonal-title"),
    "filter" => Some("knowledge.af-tip-filter-title"),
    "record" => Some("knowledge.af-tip-record-title"),
    "ground" => Some("knowledge.af-tip-ground-title"),
    _ => None,
  }
}

/// 要点卡标题文案：已登记的要点走三语词条，否则为空串。
pub(super) fn tip_title_text(key: &str) -> String {
  tip_title_key(key).map(t).unwrap_or_default()
}

/// 要点小图读屏说明的词条键。未登记的要点返回 `None`。
pub(super) fn tip_aria_key(key: &str) -> Option<&'static str> {
  match key {
    "orthogonal" => Some("knowledge.af-tip-orthogonal-aria"),
    "filter" => Some("knowledge.af-tip-filter-aria"),
    "record" => Some("knowledge.af-tip-record-aria"),
    "ground" => Some("knowledge.af-tip-ground-aria"),
    _ => None,
  }
}

/// 要点小图读屏说明：已登记的要点走三语词条，否则为空串。
pub(super) fn tip_aria_text(key: &str) -> String {
  tip_aria_key(key).map(t).unwrap_or_default()
}

/// 对应要素胶囊的术语原文：由要素编号（`F3` 等）查回 [`FARM_FACTORS`]，渲染时走 `kt_tracked`。
pub(super) fn factor_term_for_link(no: &str) -> &'static str {
  farm_factor_index(no).map_or("", |index| FARM_FACTORS[index].0)
}

/// 要点卡片「对应要素」标签文案。
pub(super) fn tip_links_label() -> String {
  t("knowledge.af-tip-links")
}

/// 每个专题页的自测题数（与 `topic_quiz` 视图共用 `TOPIC_QUIZ_SIZE`）。
pub(super) fn quiz_count() -> usize {
  TOPIC_QUIZ_SIZE
}

/// `core::related::RELATED['/antenna-farm']` 的登记条目。
pub(super) fn related_items() -> &'static [(&'static str, &'static str)] {
  RELATED
    .iter()
    .find(|(route, _)| *route == "/antenna-farm")
    .map_or(&[], |(_, items)| *items)
}

/// 相关主题条数（`3 条`）。
pub(super) fn related_count() -> usize {
  related_items().len()
}
