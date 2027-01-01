//! 页面文案与派生读数：把 `ham_web_core::most_wanted` 的计数、三档元数据与总量接到三语词条。
//!
//! 数值全部来自 core 的集合长度 / 派生函数（实体 20 / 档位 3 / 实时上限 30 / 概念与策略 8）；
//! 清单实体名、稀有度档名、概念与策略原文经 `kt_tracked` 挂知识库词典，界面文案走
//! `knowledge.rare-*` 三语词条。

use ham_web_core::most_wanted::{
  MOST_WANTED_TOP_N, WANTED_LEVELS, wanted_concept_count, wanted_entity_count, wanted_level_counts,
  wanted_level_total, wanted_tip_count,
};
use ham_web_core::text::format_two_digits;

use crate::data::kt_tracked;
use crate::i18n::{t, tf, tp};

/// 一项读数：数值、单位、标签、小注与色相。
pub(super) struct ReadoutCell {
  pub value: String,
  pub unit: String,
  pub label: String,
  pub note: String,
  pub tone: &'static str,
}

/// 两位补零。
pub(super) fn pad2(n: usize) -> String {
  format_two_digits(n)
}

/// 页头计数 1：`20 个内置实体`。
pub(super) fn entity_count_text() -> String {
  let n = wanted_entity_count();
  tf("knowledge.rare-count-entities", &[&n.to_string()])
}

/// 页头计数 2：`3 档稀有度`。
pub(super) fn level_count_text() -> String {
  let n = wanted_level_total();
  tf("knowledge.rare-count-levels", &[&n.to_string()])
}

/// 页头计数 3：`实时榜最多 30 条`。
pub(super) fn live_count_text() -> String {
  tf(
    "knowledge.rare-count-live",
    &[&MOST_WANTED_TOP_N.to_string()],
  )
}

/// 页头范围说明（常追前缀数由 core 派生）。
pub(super) fn scope_text() -> String {
  tf(
    "knowledge.rare-scope",
    &[&wanted_entity_count().to_string()],
  )
}

/// 阶梯样本的 aria-label：三档计数与档名都由 core 元数据派生。
pub(super) fn specimen_aria_text() -> String {
  let counts = wanted_level_counts();
  let labels: Vec<String> = WANTED_LEVELS
    .iter()
    .map(|lv| kt_tracked(lv.label))
    .collect();
  let entities = wanted_entity_count().to_string();
  let c0 = counts[0].to_string();
  let c1 = counts[1].to_string();
  let c2 = counts[2].to_string();
  let args = [
    entities.as_str(),
    labels[0].as_str(),
    c0.as_str(),
    labels[1].as_str(),
    c1.as_str(),
    labels[2].as_str(),
    c2.as_str(),
  ];
  tf("knowledge.rare-specimen-aria", &args)
}

/// 阶梯样本底注：`三档合计 5 + 11 + 4…`。
pub(super) fn specimen_note_text() -> String {
  let counts = wanted_level_counts();
  tf(
    "knowledge.rare-specimen-note",
    &[
      &counts[0].to_string(),
      &counts[1].to_string(),
      &counts[2].to_string(),
    ],
  )
}

/// 阶梯样本页脚右格：`20 · 3 档`。
pub(super) fn specimen_foot_right_text() -> String {
  tf(
    "knowledge.rare-specimen-foot-right",
    &[
      &wanted_entity_count().to_string(),
      &wanted_level_total().to_string(),
    ],
  )
}

/// 4 项读数：内置实体 / 稀有档 / 实时上限 / 概念与策略（数值全部由 core 派生）。
pub(super) fn readout_cells() -> Vec<ReadoutCell> {
  let entities = wanted_entity_count();
  let levels = wanted_level_total();
  let concepts = wanted_concept_count();
  let tips = wanted_tip_count();
  let counts = wanted_level_counts();
  vec![
    ReadoutCell {
      value: pad2(entities),
      unit: tp("rpg.dex-unit", entities, &[]),
      label: t("knowledge.rare-readout-entities"),
      note: tf(
        "knowledge.rare-readout-entities-note",
        &[&entities.to_string()],
      ),
      tone: "accent",
    },
    ReadoutCell {
      value: pad2(levels),
      unit: t("knowledge.rare-readout-unit-levels"),
      label: t("radio.rarity"),
      note: tf(
        "knowledge.rare-readout-levels-note",
        &[
          &counts[0].to_string(),
          &counts[1].to_string(),
          &counts[2].to_string(),
        ],
      ),
      tone: "gold",
    },
    ReadoutCell {
      value: pad2(MOST_WANTED_TOP_N),
      unit: t("knowledge.rare-readout-unit-count"),
      label: t("knowledge.rare-readout-live"),
      note: t("knowledge.rare-readout-live-note"),
      tone: "blue",
    },
    ReadoutCell {
      value: pad2(concepts + tips),
      unit: t("knowledge.rare-readout-unit-count"),
      label: t("knowledge.rare-readout-notes"),
      note: tf(
        "knowledge.rare-readout-notes-note",
        &[&concepts.to_string(), &tips.to_string()],
      ),
      tone: "violet",
    },
  ]
}

/// 01 面板口径：`Club Log · 最多 30 条 · 缓存 6 小时`。
pub(super) fn live_meta_text() -> String {
  tf(
    "knowledge.rare-live-meta",
    &[&MOST_WANTED_TOP_N.to_string()],
  )
}

/// 01 实时榜网格的 aria-label。
pub(super) fn live_grid_aria_text(count: usize) -> String {
  tf("knowledge.rare-live-grid-aria", &[&count.to_string()])
}

/// 01 榜单每行的 aria-label：`第 N 名，ADIF 编号 X`。
pub(super) fn live_row_aria_text(rank: u32, adif: u32) -> String {
  tf(
    "knowledge.rare-live-row-aria",
    &[&rank.to_string(), &adif.to_string()],
  )
}

/// 01 面板脚注 2（上限条数由 core 派生）。
pub(super) fn live_foot_2_text() -> String {
  tf(
    "knowledge.rare-live-foot-2",
    &[&MOST_WANTED_TOP_N.to_string()],
  )
}

/// 02 面板口径：`20 个内置实体 · 手动勾选 + 日志识别 · 本地保存`。
pub(super) fn watch_meta_text() -> String {
  tf(
    "knowledge.rare-watch-meta",
    &[&wanted_entity_count().to_string()],
  )
}

/// 搜索命中提示：`{matched} / {total} 条 · 不区分大小写`。
pub(super) fn search_hint_text(matched: usize) -> String {
  tf(
    "knowledge.rare-search-hint",
    &[&matched.to_string(), &wanted_entity_count().to_string()],
  )
}

/// 勾选框的无障碍名称：`实体名（前缀），已通联 / 未通联；来源：通联日志`。
pub(super) fn checkbox_aria_text(name: &str, prefix: &str, done: bool, from_log: bool) -> String {
  let state = if done {
    t("log.worked")
  } else {
    t("radio.not-worked-label")
  };
  let base = tf("knowledge.rare-checkbox-aria", &[name, prefix, &state]);
  if from_log {
    format!("{base}{}", t("knowledge.rare-source-log"))
  } else {
    base
  }
}

/// 02 进度头：`06 / 20`。
pub(super) fn progress_value_text(done: usize) -> String {
  format!("{} / {}", pad2(done), wanted_entity_count())
}

/// 搜索无命中空态文案（恢复条数由 core 派生）。
pub(super) fn empty_text() -> String {
  tf(
    "knowledge.rare-empty",
    &[&wanted_entity_count().to_string()],
  )
}

/// 03 面板口径：`4 条概念 · 4 条策略`。
pub(super) fn notes_meta_text() -> String {
  tf(
    "knowledge.rare-notes-meta",
    &[
      &wanted_concept_count().to_string(),
      &wanted_tip_count().to_string(),
    ],
  )
}

/// 03 概念列头：`CONCEPTS · 4`。
pub(super) fn concepts_meta_text() -> String {
  tf(
    "knowledge.rare-concepts-meta",
    &[&wanted_concept_count().to_string()],
  )
}

/// 03 策略列头：`FIELD NOTES · 4`。
pub(super) fn tips_meta_text() -> String {
  tf(
    "knowledge.rare-tips-meta",
    &[&wanted_tip_count().to_string()],
  )
}
