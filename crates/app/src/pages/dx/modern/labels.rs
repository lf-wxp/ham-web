//! 页面文案与派生读数：把 `ham_web_core::dx` 的计数、解析片段与摘词接到三语词条。
//!
//! core 只有 4 条概念与 4 条要点原文；通道标签、读法键、四拍动作 / 边界、呼叫堆与
//! 页头事实都是呈现层，不新增频率、功率或实时读数。中文摘词按映射表对到三语词条
//! （能复用既有词条的复用），单测保证 core 的每条摘词都在表里登记。

use ham_web_core::dx::{
  DX_CONCEPT_META, dx_caller_count, dx_concept_count, dx_segment_count, dx_tip_count, dx_up_parts,
  dx_window_edges, dx_window_example,
};
use ham_web_core::text::format_two_digits;

use crate::i18n::{t, tf, tp};

/// 页头三读数中的一格。
pub(super) struct HeadFact {
  pub label: String,
  pub value: String,
  pub unit: Option<String>,
  pub mono: bool,
}

/// 页头三读数：听 / 发、UP 幅度、20m 窗口示例；数值全部从原文解析。
pub(super) fn head_facts() -> Vec<HeadFact> {
  let (up_range, up_unit) = up_parts();
  let (band, range) = window_example();
  vec![
    HeadFact {
      label: t("knowledge.dx-fact-listen"),
      value: t("knowledge.dx-split-listen"),
      unit: None,
      mono: false,
    },
    HeadFact {
      label: "UP".to_owned(),
      value: up_range.to_owned(),
      unit: Some(up_unit.to_owned()),
      mono: true,
    },
    HeadFact {
      label: tf("knowledge.dx-fact-window", &[band]),
      value: range.to_owned(),
      unit: None,
      mono: true,
    },
  ]
}

/// 「上方 1–10 kHz」的幅度与单位（从 `DX_CONCEPTS[1]` 原文解析）。
///
/// core 原文措辞变了导致解析失败时，退回概念 02 的读法键 `UP 1–10 kHz` 拆分，不显示空读数。
pub(super) fn up_parts() -> (&'static str, &'static str) {
  dx_up_parts().unwrap_or_else(|| up_parts_from_key(concept_key(1)))
}

/// 从读法键 `UP <幅度> <单位>` 拆出幅度与单位。
pub(super) fn up_parts_from_key(key: &'static str) -> (&'static str, &'static str) {
  let (_, rest) = key.split_once(' ').unwrap_or(("", key));
  rest.split_once(' ').unwrap_or((rest, ""))
}

/// `UP 1–10 kHz`（幅度与单位来自原文）。
pub(super) fn up_full_text() -> String {
  let (range, unit) = up_parts();
  format!("UP {range} {unit}")
}

/// DX 窗口的波段与频率范围（从 `DX_CONCEPTS[2]` 原文解析）。
///
/// 解析失败时退回概念 03 的读法键 `20m 14.190–14.200`，不显示空读数。
pub(super) fn window_example() -> (&'static str, &'static str) {
  dx_window_example().unwrap_or_else(|| window_example_from_key(concept_key(2)))
}

/// 从读法键 `<波段> <起止频率>` 拆出波段与频率范围。
pub(super) fn window_example_from_key(key: &'static str) -> (&'static str, &'static str) {
  key.split_once(' ').unwrap_or((key, ""))
}

/// `14.190–14.200`。
pub(super) fn window_range() -> &'static str {
  window_example().1
}

/// DX 窗口起止端点。
pub(super) fn window_edges() -> (&'static str, &'static str) {
  dx_window_edges().unwrap_or_else(|| window_edges_from_range(window_example().1))
}

/// 从 `<起>–<止>` 拆出端点。
pub(super) fn window_edges_from_range(range: &'static str) -> (&'static str, &'static str) {
  range.split_once('–').unwrap_or((range, ""))
}

/// 概念读法键（core 元数据）；越界时返回空串，解析兜底也不 panic。
fn concept_key(index: usize) -> &'static str {
  DX_CONCEPT_META.get(index).map_or("", |meta| meta.key)
}

/// `20m 14.190–14.200`。
pub(super) fn window_full_text() -> String {
  let (band, range) = window_example();
  format!("{band} {range}")
}

/// 分裂台窗口条的标题：`DX WINDOW / 20m 示例`。
pub(super) fn window_title_text() -> String {
  let (band, _) = window_example();
  tf("knowledge.dx-window-title", &[band])
}

/// 分裂台的 aria-label（A/B 分工、UP 幅度与窗口刻度都是原文摘录）。
pub(super) fn console_aria_text() -> String {
  let split = t("knowledge.dx-split-listen");
  let up = up_full_text();
  let window = window_full_text();
  let window_use = t("knowledge.dx-window-use");
  tf(
    "knowledge.dx-console-aria",
    &[&split, &up, &window, &window_use],
  )
}

/// 呼叫堆标题右侧的条数：`6 CALL`。
pub(super) fn stack_count_text() -> String {
  let count = dx_caller_count().to_string();
  tf("knowledge.dx-stack-count", &[&count])
}

/// 一条呼叫条的编号：`CALL 01`。
pub(super) fn caller_no_text(index: usize) -> String {
  format!("CALL {}", format_two_digits(index + 1))
}

/// 01 面板口径：`4 条`。
pub(super) fn concepts_meta_text() -> String {
  count_text(dx_concept_count())
}

/// 02 面板口径：`4 条`。
pub(super) fn sequence_meta_text() -> String {
  count_text(dx_tip_count())
}

fn count_text(count: usize) -> String {
  tp("exam.formula-item-count", count, &[&count.to_string()])
}

/// 页头计数：`4 概念`。
pub(super) fn concept_count_text() -> String {
  let count = dx_concept_count();
  tp("knowledge.mdm-concept-count", count, &[&count.to_string()])
}

/// 页头计数：`4 要点`。
pub(super) fn tip_count_text() -> String {
  let count = dx_tip_count();
  tp("knowledge.lc-tip-count", count, &[&count.to_string()])
}

/// 页头计数：`12 段文字`。
pub(super) fn segment_count_text() -> String {
  let count = dx_segment_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

/// 概念读法键（core 原文中文）→ 三语词条键；纯拉丁 / 数字键按原样显示。
pub(super) const CONCEPT_KEY_KEYS: [(&str, &str); 2] = [
  ("A 听 · B 发", "knowledge.dx-split-listen"),
  ("同时呼叫 · 耐心守听", "knowledge.dx-pileup-key"),
];

/// 概念读法键译文；未登记时回落 core 原文。
pub(super) fn concept_key_text(key: &str) -> String {
  lookup(&CONCEPT_KEY_KEYS, key).map_or_else(|| key.to_owned(), t)
}

/// 要点标签（core 原文中文）→ 三语词条键（能复用既有词条的复用）。
pub(super) const TIP_TAG_KEYS: [(&str, &str); 4] = [
  ("守听", "knowledge.so-k-listen"),
  ("呼叫", "knowledge.cw-phase-call-title"),
  ("发射", "rpg.attack"),
  ("排队", "knowledge.dx-tip-tag-wait"),
];

/// 要点标签译文；未登记时回落 core 原文。
pub(super) fn tip_tag_text(tag: &str) -> String {
  lookup(&TIP_TAG_KEYS, tag).map_or_else(|| tag.to_owned(), t)
}

/// 要点读法键（core 原文中文）→ 三语词条键。
pub(super) const TIP_KEY_KEYS: [(&str, &str); 4] = [
  ("守听 · split 方向", "knowledge.dx-tip-key-listen"),
  ("只报呼号 · 1–2 次", "knowledge.dx-tip-key-call"),
  ("被点才发射", "knowledge.dx-tip-key-transmit"),
  ("按分区 / 前缀等待", "knowledge.dx-tip-key-wait"),
];

/// 要点读法键译文；未登记时回落 core 原文。
pub(super) fn tip_key_text(key: &str) -> String {
  lookup(&TIP_KEY_KEYS, key).map_or_else(|| key.to_owned(), t)
}

/// 要点动作（core 原文摘录）→ 三语词条键。
pub(super) const TIP_ACTION_KEYS: [(&str, &str); 4] = [
  (
    "先守听，弄清 DX 台的收听频率（split 方向）再呼叫",
    "knowledge.dx-tip-do-listen",
  ),
  ("只报自己呼号，简洁重复 1–2 次", "knowledge.dx-tip-do-call"),
  ("被点到才发射", "knowledge.dx-tip-do-transmit"),
  ("耐心等待轮到你的分区", "knowledge.dx-tip-do-wait"),
];

/// 要点动作译文；未登记时回落 core 原文。
pub(super) fn tip_action_text(action: &str) -> String {
  lookup(&TIP_ACTION_KEYS, action).map_or_else(|| action.to_owned(), t)
}

/// 边界标签（core 原文「禁止 / 条件」）→ 三语词条键。
pub(super) const BOUNDARY_LABEL_KEYS: [(&str, &str); 2] = [
  ("禁止", "knowledge.dx-boundary-ban"),
  ("条件", "knowledge.dsp-role-condition"),
];

/// 边界标签译文；未登记时回落 core 原文。
pub(super) fn boundary_label_text(label: &str) -> String {
  lookup(&BOUNDARY_LABEL_KEYS, label).map_or_else(|| label.to_owned(), t)
}

/// 边界句（core 原文摘录）→ 三语词条键。
pub(super) const TIP_BOUNDARY_KEYS: [(&str, &str); 4] = [
  ("不要在其发射频率上呼叫", "knowledge.dx-tip-ban-listen"),
  ("避免冗长", "knowledge.dx-tip-ban-call"),
  ("未点到勿反复呼叫", "knowledge.dx-tip-ban-transmit"),
  ("稀有台按分区/前缀点名时", "knowledge.dx-tip-cond-wait"),
];

/// 边界句译文；未登记时回落 core 原文。
pub(super) fn tip_boundary_text(boundary: &str) -> String {
  lookup(&TIP_BOUNDARY_KEYS, boundary).map_or_else(|| boundary.to_owned(), t)
}

fn lookup(entries: &'static [(&'static str, &'static str)], value: &str) -> Option<&'static str> {
  entries
    .iter()
    .find_map(|&(name, key)| (name == value).then_some(key))
}
