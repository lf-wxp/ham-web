//! 页面文案映射：把 core 的建设要素 / 维护要点摘词接到三语词条，
//! 并派生页头计数、面板口径与铭牌 / 剖面的无障碍文案。
//!
//! 摘词、分组与短标签在 core 里以中文派生值保存；这里的映射表把它们一一对到
//! 词条（能复用既有词条的复用，中文释义全站唯一），单测保证 core 的每条值都在表里登记。

use ham_web_core::related::RELATED;
use ham_web_core::repeater_build::{
  REPEATER_BUILD_META, REPEATER_MAINT_META, repeater_build_count, repeater_maint_count,
};

use crate::data::core_text_tracked;
use crate::i18n::{excerpt_key, t, tf, tp};

/// 页头计数 1：`5 个建设要素`。
pub(super) fn build_count_text() -> String {
  let count = repeater_build_count();
  tp("knowledge.rpb-count-build", count, &[&count.to_string()])
}

/// 页头计数 2：`4 条维护要点`。
pub(super) fn maint_count_text() -> String {
  let count = repeater_maint_count();
  tp("knowledge.rpb-count-maint", count, &[&count.to_string()])
}

/// 页头计数 3：`3 条相关主题`（复用既有计数词条）。
pub(super) fn related_count_text() -> String {
  let count = related_count();
  tp("knowledge.ai-related-count", count, &[&count.to_string()])
}

/// `core::related::RELATED['/repeater-build']` 的登记条目。
pub(super) fn related_items() -> &'static [(&'static str, &'static str)] {
  RELATED
    .iter()
    .find(|(route, _)| *route == "/repeater-build")
    .map_or(&[], |(_, items)| *items)
}

/// 相关主题条数（`3 条`）。
pub(super) fn related_count() -> usize {
  related_items().len()
}

/// 铭牌的无障碍名：`中继台台站铭牌：5 个建设要素、4 条维护要点；…`。
///
/// 两个计数拼自各自的复数词条，`rpb-plate-aria` 本身不带数字，避免一句话多处计数。
pub(super) fn plate_aria_text() -> String {
  let build = build_count_text();
  let maint = maint_count_text();
  tf("knowledge.rpb-plate-aria", &[&build, &maint])
}

/// 01 面板口径：`5 项 · B1–B5`。
pub(super) fn site_meta_text() -> String {
  let count = repeater_build_count();
  let first = REPEATER_BUILD_META[0].no;
  let last = REPEATER_BUILD_META[count - 1].no;
  format!(
    "{} · {first}–{last}",
    tp(
      "learning.exam-schedule-count-checks",
      count,
      &[&count.to_string()]
    )
  )
}

/// 02 面板口径：`4 条 · 检测 / 日志 / 防雷 / 合规`。
pub(super) fn maint_meta_text() -> String {
  let count = repeater_maint_count();
  let tags = REPEATER_MAINT_META
    .iter()
    .map(|meta| tag_text(meta.tag))
    .collect::<Vec<_>>()
    .join(" / ");
  format!(
    "{} · {tags}",
    tp("exam.formula-item-count", count, &[&count.to_string()])
  )
}

/// 建设要素扫读分组的词条键（`选址` / `射频` / `供电` / `频差`）。
///
/// `频差` 复用 `radio.offset`；未登记的分组返回 `None`。
pub(super) const DOMAIN_ENTRIES: [(&str, &str); 4] = [
  ("选址", "knowledge.rpb-domain-site"),
  ("射频", "knowledge.rpb-domain-rf"),
  ("供电", "knowledge.rpb-domain-power"),
  ("频差", "radio.offset"),
];

/// 维护卡片短标签的词条键（`检测` / `日志` / `防雷` / `合规`）。
///
/// `日志` / `防雷` / `合规` 复用既有词条；未登记的标签返回 `None`。
pub(super) const TAG_ENTRIES: [(&str, &str); 4] = [
  ("检测", "knowledge.rpb-tag-test"),
  ("日志", "radio.log"),
  ("防雷", "knowledge.por-chip-lightning"),
  ("合规", "knowledge.atv-tip-tag-1"),
];

/// 建设要素与维护要点的摘词 → 三语词条键（25 枚，含跨要素复用的「频率协调」）。
///
/// 已占用中文释义的词（收发隔离度 / 频率协调 / 驻波比 / 接收灵敏度 / 通联日志）
/// 复用既有词条；其余是本页新增的 `knowledge.rpb-*`。
pub(super) const WORD_ENTRIES: [(&str, &str); 25] = [
  ("高处", "knowledge.rpb-word-high"),
  ("扩大覆盖", "knowledge.rpb-word-coverage"),
  ("电源 / 天线 / 馈线", "knowledge.rpb-word-site-kit"),
  ("收发共用天线", "knowledge.rpb-word-shared-antenna"),
  ("收发隔离度", "knowledge.flt-skey-repeater-2"),
  ("通常 ≥ 80dB", "knowledge.rpb-word-typical-iso"),
  ("高增益", "knowledge.rpb-word-high-gain"),
  ("全向或定向", "knowledge.rpb-word-omni-dir"),
  ("馈线损耗要小", "knowledge.rpb-word-low-loss"),
  ("UPS + 电池", "knowledge.rpb-word-ups"),
  ("停电仍能工作", "knowledge.rpb-word-outage"),
  ("频率协调", "knowledge.frequency-coordination"),
  ("输入/输出", "knowledge.rpb-word-in-out"),
  ("如 ±5 MHz", "knowledge.rpb-fig-offset-example"),
  ("输出功率", "knowledge.rpb-word-output-power"),
  ("驻波比", "tools.swr"),
  ("接收灵敏度", "tools.receiver-sensitivity-toc"),
  ("通联日志", "shell.logbook"),
  ("故障", "knowledge.rpb-word-fault"),
  ("追溯与排障", "knowledge.rpb-word-trace"),
  ("防雷接地", "knowledge.rpb-word-grounding"),
  ("雷雨季节前", "knowledge.rpb-word-before-storms"),
  ("重点检查", "knowledge.rpb-word-key-check"),
  ("执照要求", "knowledge.rpb-word-licence"),
  ("避免干扰其他台站", "knowledge.rpb-word-avoid-interference"),
];

/// 已登记的摘词走三语词条；未登记（core 新增条目而映射表还没补）时回退 core 原文，
/// 不静默落到第一项 —— 那会把另一条目的显示成这条。
fn excerpt_text(key: Option<&'static str>, value: &str) -> String {
  key.map_or_else(|| core_text_tracked(value), t)
}

/// 分组词条键；未登记返回 `None`。
pub(super) fn domain_key(value: &str) -> Option<&'static str> {
  excerpt_key(&DOMAIN_ENTRIES, value)
}

/// 短标签词条键；未登记返回 `None`。
pub(super) fn tag_key(value: &str) -> Option<&'static str> {
  excerpt_key(&TAG_ENTRIES, value)
}

/// 摘词词条键；未登记返回 `None`。
pub(super) fn word_key(value: &str) -> Option<&'static str> {
  excerpt_key(&WORD_ENTRIES, value)
}

/// 分组显示文案。
pub(super) fn domain_text(value: &str) -> String {
  excerpt_text(domain_key(value), value)
}

/// 短标签显示文案。
pub(super) fn tag_text(value: &str) -> String {
  excerpt_text(tag_key(value), value)
}

/// 摘词显示文案。
pub(super) fn word_text(value: &str) -> String {
  excerpt_text(word_key(value), value)
}
