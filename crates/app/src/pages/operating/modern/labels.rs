//! 页面文案映射：把 core 的中继短标签 / 接地短名接到三语词条，并派生页头计数、
//! 工序单规模、面板口径与上下游示意的无障碍名。
//!
//! 短标签与短名在 core 里以中文派生值保存；这里的映射表把它们一一对到词条
//! （能复用既有词条的复用），单测保证 core 的每条值都在表里登记、中文词条与 core 值逐字一致。

use ham_web_core::operating::{
  CONTACT_STEPS, GROUNDING_TIPS, LOG_FIELDS, OP_RUN_META, QSL_FIELDS, REPEATER_TIPS, op_group_len,
  op_item_count, op_segment_count,
};
use ham_web_core::related::RELATED;
use ham_web_core::topic_quiz::TOPIC_QUIZ_SIZE;

use crate::i18n::{tf, tp};

/// 页头计数 1：`23 条`（复用公式页的通用「{} 条」词条）。
pub(super) fn item_count_text() -> String {
  let count = op_item_count();
  tp("exam.formula-item-count", count, &[&count.to_string()])
}

/// 页头计数 2：`38 段文字`（复用 WSPR 页的段数词条）。
pub(super) fn segment_count_text() -> String {
  let count = op_segment_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

/// 页头计数 3：`5 道工序`。
pub(super) fn process_count_text() -> String {
  let count = OP_RUN_META.len();
  tp("knowledge.op-count-processes", count, &[&count.to_string()])
}

/// 工序单表头：`RUN SHEET / 5 工序`。
pub(super) fn run_title_text() -> String {
  let count = OP_RUN_META.len();
  tp("knowledge.op-run-title", count, &[&count.to_string()])
}

/// 工序单的无障碍名：`通联实务工序单：5 道工序与规模`。
pub(super) fn run_aria_text() -> String {
  let count = OP_RUN_META.len();
  tp("knowledge.op-run-aria", count, &[&count.to_string()])
}

/// 五行工序的名称词条（顺序同 `OP_RUN_META`；日志与 QSL 复用外壳已有词条）。
pub(super) const RUN_NAME_KEYS: [&str; 5] = [
  "knowledge.op-run-sequence",
  "shell.logbook",
  "shell.qsl-card",
  "knowledge.flt-scene-repeater",
  "knowledge.op-run-ground",
];

/// 工序单某一行的名称词条键；越界时回落到第一行。
pub(super) fn run_name_key(index: usize) -> &'static str {
  RUN_NAME_KEYS
    .get(index)
    .copied()
    .unwrap_or(RUN_NAME_KEYS[0])
}

/// 工序单某一行的规模：条目数由对应源表长度派生（中继与接地复用通用「{} 条」）。
///
/// 越界时与 [`run_name_key`] 同一回落（第一行流程），不直接下探 `op_group_len` 的下标。
pub(super) fn run_count_text(index: usize) -> String {
  let index = if index < OP_RUN_META.len() { index } else { 0 };
  let count = op_group_len(index);
  let n = count.to_string();
  match index {
    0 => tf("knowledge.op-run-count-beats", &[&n]),
    1 => tf("knowledge.op-run-count-log", &[&n]),
    2 => tf("knowledge.op-run-count-qsl", &[&n]),
    _ => tp("exam.formula-item-count", count, &[&n]),
  }
}

/// 工序单表尾 1：`3 题自测`（题数取 `TOPIC_QUIZ_SIZE`）。
pub(super) fn run_quiz_text() -> String {
  let count = TOPIC_QUIZ_SIZE;
  tp("knowledge.op-run-quiz-count", count, &[&count.to_string()])
}

/// 工序单表尾 2：`3 条相关主题`（取 `RELATED` 里 `/operating` 的登记条数）。
pub(super) fn run_related_text() -> String {
  let count = operating_related_count();
  tp("knowledge.ai-related-count", count, &[&count.to_string()])
}

/// `/operating` 在 `related::RELATED` 里登记的相关主题条数。
fn operating_related_count() -> usize {
  RELATED
    .iter()
    .find_map(|&(route, items)| (route == "/operating").then_some(items.len()))
    .unwrap_or(0)
}

/// 01 面板口径：`4 拍 · 一条完整通联`。
pub(super) fn seq_meta_text() -> String {
  let count = CONTACT_STEPS.len();
  tp("knowledge.op-seq-meta", count, &[&count.to_string()])
}

/// 02 面板口径：`7 个字段`（复用 Radiogram 报头字段的计数词条）。
pub(super) fn log_meta_text() -> String {
  let count = LOG_FIELDS.len();
  tf("knowledge.rg-index-fields", &[&count.to_string()])
}

/// 日志张表头右端：`7 FIELDS`（复用 Radiogram ICS-213 的计数词条）。
pub(super) fn log_sheet_count_text() -> String {
  let count = LOG_FIELDS.len();
  tf("knowledge.rg-ics-sheet-count", &[&count.to_string()])
}

/// 03 面板口径：`4 个区块 · 一张卡面`。
pub(super) fn qsl_meta_text() -> String {
  let count = QSL_FIELDS.len();
  tp("knowledge.op-qsl-meta", count, &[&count.to_string()])
}

/// QSL 卡面底注：`4 BLOCKS`（复用 GNU Radio 示例画布的计数词条）。
pub(super) fn qsl_block_count_text() -> String {
  let count = QSL_FIELDS.len();
  tf("knowledge.gnu-canvas-blocks", &[&count.to_string()])
}

/// 04 面板口径：`4 条 · 异频 · 亚音 · 秩序 · 频差`。
pub(super) fn rpt_meta_text() -> String {
  let count = REPEATER_TIPS.len();
  tp("knowledge.op-rpt-meta", count, &[&count.to_string()])
}

/// 05 面板口径：`4 条 · 电台安全基线`。
pub(super) fn gnd_meta_text() -> String {
  let count = GROUNDING_TIPS.len();
  tp("knowledge.op-gnd-meta", count, &[&count.to_string()])
}

/// 中继要点短标签（core 派生中文）→ 三语词条键；`亚音` / `频差` 复用既有的电台量词条。
pub(super) const REPEATER_SHORT_ENTRIES: [(&str, &str); 4] = [
  ("异频", "knowledge.op-rpt-short-offset"),
  ("亚音", "radio.ctcss"),
  ("先报呼号", "knowledge.op-rpt-short-callsign"),
  ("频差", "radio.offset"),
];

/// 接地检查项短名（core 派生中文）→ 三语词条键。
pub(super) const GROUND_NAME_ENTRIES: [(&str, &str); 4] = [
  ("接地", "knowledge.op-gnd-name-ground"),
  ("避雷器", "knowledge.op-gnd-name-arrester"),
  ("雷电", "knowledge.op-gnd-name-storm"),
  ("电力线", "knowledge.op-gnd-name-power-line"),
];

/// 在映射表里找词条键；未知取值回落到第一项。
fn lookup(
  entries: &'static [(&'static str, &'static str)],
  value: &str,
  fallback: &'static str,
) -> &'static str {
  entries
    .iter()
    .find_map(|&(name, key)| (name == value).then_some(key))
    .unwrap_or(fallback)
}

/// 中继要点短标签词条键；未知短标签回落到第一项。
pub(super) fn repeater_short_key(value: &str) -> &'static str {
  lookup(&REPEATER_SHORT_ENTRIES, value, REPEATER_SHORT_ENTRIES[0].1)
}

/// 接地检查项短名词条键；未知短名回落到第一项。
pub(super) fn ground_name_key(value: &str) -> &'static str {
  lookup(&GROUND_NAME_ENTRIES, value, GROUND_NAME_ENTRIES[0].1)
}
