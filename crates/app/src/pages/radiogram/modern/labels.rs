//! 页面文案映射与派生读数：把 core 的样例 / 报头状态 / 计数接到三语词条。
//!
//! 所有计数都由 `crates/core` 的数组长度或 `count_groups` 派生；样例报头与正文组
//! 来自 `sample_radiogram()`，不写死演示读数。

use ham_web_core::radiogram_knowledge::{
  ANATOMY_ZONES, HX_TABLE, ICS213_FIELDS, NTS_PREAMBLE_FIELDS, PRECEDENCE_TABLE, RADIOGRAM_FORMATS,
  RADIOGRAM_TIPS, SAMPLE_TEXT_GROUPS, preamble_counts, preamble_status, sample_group_counts,
  sample_header_line, sample_radiogram,
};

use crate::i18n::{pair, t, tf, tp};

/// 页头计数 1：`2 种格式`。
pub(super) fn format_count_text() -> String {
  let count = RADIOGRAM_FORMATS.len();
  tp("knowledge.rg-count-formats", count, &[&count.to_string()])
}

/// 页头计数 2：`8 个报头字段`。
pub(super) fn preamble_count_text() -> String {
  let count = NTS_PREAMBLE_FIELDS.len();
  tf("knowledge.rg-count-preamble", &[&count.to_string()])
}

/// 页头计数 3：`4 档优先级`。
pub(super) fn precedence_count_text() -> String {
  let count = PRECEDENCE_TABLE.len();
  tp(
    "knowledge.rg-count-precedence",
    count,
    &[&count.to_string()],
  )
}

/// 页头计数 4：`7 条 HX`。
pub(super) fn hx_count_text() -> String {
  let count = HX_TABLE.len();
  tf("knowledge.rg-count-hx", &[&count.to_string()])
}

/// 页头计数 5：`8 个 ICS-213 字段`。
pub(super) fn ics_count_text() -> String {
  let count = ICS213_FIELDS.len();
  tf("knowledge.rg-count-ics", &[&count.to_string()])
}

/// 页头计数 6：`4 条操作口径`。
pub(super) fn tip_count_text() -> String {
  let count = RADIOGRAM_TIPS.len();
  tp("knowledge.rg-count-tips", count, &[&count.to_string()])
}

/// 正文组数：`正文 7 组`（由 `SAMPLE_TEXT_GROUPS` 长度派生）。
pub(super) fn groups_count_text() -> String {
  let count = SAMPLE_TEXT_GROUPS.len();
  tp("knowledge.rg-groups-count", count, &[&count.to_string()])
}

/// 页头右栏样例注：`样例报头 · 正文 7 组`。
pub(super) fn head_sample_note_text() -> String {
  tf("knowledge.rg-head-sample-note", &[&groups_count_text()])
}

/// 样例报头行：`12 R W1AW 7 NEWINGTON CT JAN 15`（由 `NtsRadiogram::format` 派生）。
pub(super) fn sample_header_text() -> String {
  sample_header_line()
}

/// 样板的无障碍名：`NTS Radiogram 样例：报头 {header}，正文 7 组`。
pub(super) fn sheet_aria_text() -> String {
  tf(
    "knowledge.rg-sheet-aria",
    &[&sample_header_text(), &groups_count_text()],
  )
}

/// 检查读数：`7`（由 `sample_radiogram().check()` 数出正文）。
pub(super) fn sample_check_text() -> String {
  sample_radiogram().check().to_string()
}

/// 检查算式：`5 词 + 1 X + 1 数字组`（由 `sample_group_counts()` 派生）。
pub(super) fn check_eq_text() -> String {
  let counts = sample_group_counts();
  let words = counts.words.to_string();
  let punctuation = counts.punctuation.to_string();
  let digits = counts.digits.to_string();
  let word_part = tp("knowledge.rg-check-eq-words", counts.words, &[&words]);
  let punct_part = tf("knowledge.rg-check-eq-punct", &[&punctuation]);
  let digit_part = tp("knowledge.rg-check-eq-num", counts.digits, &[&digits]);
  tf(
    "knowledge.rg-check-eq",
    &[&word_part, &punct_part, &digit_part],
  )
}

/// 报头字段面板口径：`8 个字段 · 6 必填（含 1 自动） · 2 可选`。
pub(super) fn preamble_meta_text() -> String {
  let counts = preamble_counts();
  let fields_count = NTS_PREAMBLE_FIELDS.len();
  let auto = counts.auto.to_string();
  let total_required = (counts.required + counts.auto).to_string();
  let optional = counts.optional.to_string();
  let fields = tf("knowledge.rg-index-fields", &[&fields_count.to_string()]);
  let required = tf(
    "knowledge.rg-preamble-meta-required",
    &[&total_required, &auto],
  );
  let optional_text = tf("knowledge.rg-preamble-meta-optional", &[&optional]);
  pair(&pair(&fields, &required), &optional_text)
}

/// 图例必填数：`必填 5`（不含自动计算）。
pub(super) fn legend_required_text() -> String {
  let count = preamble_counts().required;
  tf("knowledge.rg-legend-required", &[&count.to_string()])
}

/// 图例自动数：`自动 1`。
pub(super) fn legend_auto_text() -> String {
  let count = preamble_counts().auto;
  tf("knowledge.rg-legend-auto", &[&count.to_string()])
}

/// 图例可选数：`可选 2`。
pub(super) fn legend_optional_text() -> String {
  let count = preamble_counts().optional;
  tf("knowledge.rg-legend-optional", &[&count.to_string()])
}

/// 报头字段状态属性值（`req` / `opt` / `auto`）。
pub(super) fn field_status_kind(index: usize) -> &'static str {
  match preamble_status(index) {
    ham_web_core::radiogram_knowledge::PreambleStatus::Required => "req",
    ham_web_core::radiogram_knowledge::PreambleStatus::Auto => "auto",
    ham_web_core::radiogram_knowledge::PreambleStatus::Optional => "opt",
  }
}

/// 报头字段徽标词条：必填 / 必填 · 自动 / 可选。
pub(super) fn field_badge_key(index: usize) -> &'static str {
  use ham_web_core::radiogram_knowledge::PreambleStatus;
  match preamble_status(index) {
    PreambleStatus::Required => "common.required",
    PreambleStatus::Auto => "knowledge.rg-badge-auto",
    PreambleStatus::Optional => "common.optional",
  }
}

/// 样板槽位状态词条：必填 / 自动 / 可选 · 未用。
pub(super) fn slot_state_key(index: usize) -> &'static str {
  use ham_web_core::radiogram_knowledge::PreambleStatus;
  match preamble_status(index) {
    PreambleStatus::Required => "common.required",
    PreambleStatus::Auto => "shell.settings-live-bg-auto",
    PreambleStatus::Optional => "knowledge.rg-slot-unused",
  }
}

/// 样板槽位状态色的语气（自动为蓝，其余取默认行动色）。
pub(super) fn slot_state_tone(index: usize) -> &'static str {
  use ham_web_core::radiogram_knowledge::PreambleStatus;
  match preamble_status(index) {
    PreambleStatus::Auto => "blue",
    _ => "accent",
  }
}

/// 两种格式面板口径：`2 种 · 一套网络转发，一套现场书面`。
pub(super) fn formats_meta_text() -> String {
  let count = RADIOGRAM_FORMATS.len();
  tp("knowledge.rg-formats-meta", count, &[&count.to_string()])
}

/// 索引 / 结构面板口径：`4 区段`（`ANATOMY_ZONES` 长度派生）。
pub(super) fn index_sections_text() -> String {
  let count = ANATOMY_ZONES.len();
  tp("knowledge.rg-index-sections", count, &[&count.to_string()])
}

/// 索引报头字段计数：`8 个字段`。
pub(super) fn index_fields_text() -> String {
  let count = NTS_PREAMBLE_FIELDS.len();
  tf("knowledge.rg-index-fields", &[&count.to_string()])
}

/// NTS 结构面板口径：`4 区段 · 样例 7 组`。
pub(super) fn nts_meta_text() -> String {
  pair(&index_sections_text(), &sample_groups_text())
}

/// 样例组数：`样例 7 组`（`SAMPLE_TEXT_GROUPS` 长度派生）。
pub(super) fn sample_groups_text() -> String {
  let count = SAMPLE_TEXT_GROUPS.len();
  tp("knowledge.rg-sample-groups", count, &[&count.to_string()])
}

/// 优先级面板口径：`4 档优先级 · 紧急必须写全称`。
pub(super) fn precedence_meta_text() -> String {
  pair(
    &precedence_count_text(),
    &t("knowledge.rg-precedence-meta-note"),
  )
}

/// 优先级行的注记词条：E 写全称，P / W / R 为档位顺序。
pub(super) fn precedence_note_key(index: usize) -> &'static str {
  match index {
    0 => "knowledge.rg-prio-emergency-note",
    1 => "knowledge.rg-prio-rank-p",
    2 => "knowledge.rg-prio-rank-w",
    _ => "knowledge.rg-prio-rank-r",
  }
}

/// 处理指令面板口径：`7 条 · 可选 · 写在优先级与台站之间`。
pub(super) fn hx_meta_text() -> String {
  let count = HX_TABLE.len();
  tp("knowledge.rg-hx-meta", count, &[&count.to_string()])
}

/// ICS-213 面板口径：`8 个字段 · 事件名称可选`。
pub(super) fn ics_meta_text() -> String {
  let count = ICS213_FIELDS.len();
  tp("knowledge.rg-ics-meta", count, &[&count.to_string()])
}

/// ICS-213 纸面表头右端：`8 FIELDS`。
pub(super) fn ics_sheet_count_text() -> String {
  tf(
    "knowledge.rg-ics-sheet-count",
    &[&ICS213_FIELDS.len().to_string()],
  )
}

/// ICS-213 字段网格的无障碍名：`ICS-213 的 8 个字段`。
pub(super) fn ics_grid_aria_text() -> String {
  let count = ICS213_FIELDS.len();
  tp("knowledge.rg-ics-grid-aria", count, &[&count.to_string()])
}

/// 格式卡的文案键：按色相（`accent` = NTS，`blue` = ICS-213）取一组。
pub(super) struct FormatCopy {
  pub tag: &'static str,
  pub structure: &'static str,
  pub use_to: &'static str,
  pub link: &'static str,
  pub target: &'static str,
}

/// 取某套格式卡的四条文案键与跳转目标。
pub(super) fn format_copy(tone: &str) -> FormatCopy {
  if tone == "accent" {
    FormatCopy {
      tag: "knowledge.rg-format-nts-tag",
      structure: "knowledge.rg-format-nts-structure",
      use_to: "knowledge.rg-format-nts-use",
      link: "knowledge.rg-format-nts-link",
      target: super::NTS_ID,
    }
  } else {
    FormatCopy {
      tag: "knowledge.rg-format-ics-tag",
      structure: "knowledge.rg-format-ics-structure",
      use_to: "knowledge.rg-format-ics-use",
      link: "knowledge.rg-format-ics-link",
      target: super::ICS_ID,
    }
  }
}

/// 样板区段的中文名键（顺序同 `ANATOMY_ZONES`：报头 / 地址 / 正文 / 签名）。
pub(super) fn zone_name_key(index: usize) -> &'static str {
  match index {
    0 => "knowledge.rg-zone-preamble",
    1 => "tools.radiogram-address",
    2 => "tools.radiogram-body",
    _ => "tools.radiogram-signature",
  }
}

/// 组类型标签键（词 / 标点 / 数字组）。
pub(super) fn group_kind_key(index: usize) -> (&'static str, &'static str) {
  use ham_web_core::radiogram_knowledge::SampleGroupKind;
  match SAMPLE_TEXT_GROUPS.get(index).map(|group| group.kind) {
    Some(SampleGroupKind::Word) => ("word", "knowledge.rg-group-word"),
    Some(SampleGroupKind::Punctuation) => ("punct", "morse.stat-punctuation"),
    _ => ("num", "knowledge.rg-group-num"),
  }
}
