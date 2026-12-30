//! 页面文案映射：把 core 的相位 / 摘词 / 规则数接到三语词条，并派生页头计数、
//! 面板标题 / 口径与段数算式。
//!
//! 相位名与中文摘词在 core 里以中文原值保存；这里的映射表把它们一一对到词条
//! （能复用既有词条的复用），单测保证 core 的每条值都在表里登记、中文词条与 core 值逐字一致。
//! 纯数字 / 缩写 / 单位类摘词（`67.0 Hz`、`SO-50`、`59 / 599` 等）不含汉字，按原样显示。

use ham_web_core::sat_operation::{
  DOPPLER_TIPS, FM_STEPS, INVERT_RULES, SAT_ETIQUETTE, sat_segment_count, sat_step_name,
};

use crate::data::kt_tracked;
use crate::i18n::{t, tp};

/// 相位名对应的词条键（顺序同 `SAT_PHASES`）；`通联` 与 `收尾` 复用既有词条。
pub(super) const PHASE_KEYS: [&str; 4] = [
  "knowledge.so-phase-pre",
  "knowledge.so-phase-aos",
  "contest.analysis-qsos",
  "knowledge.cw-phase-close-title",
];

/// 第 `index` 个相位的名称词条键；越界时回落到第一个相位。
pub(super) fn phase_key(index: usize) -> &'static str {
  PHASE_KEYS.get(index).copied().unwrap_or(PHASE_KEYS[0])
}

/// 页头计数 1：`6 步`（复用数码页的「{} 步」词条）。
pub(super) fn count_steps_text() -> String {
  let count = FM_STEPS.len();
  tp("knowledge.dcm-step-count", count, &[&count.to_string()])
}

/// 页头计数 2 / 3 / 4：`5 条`、`4 条`、`4 条`（复用公式页的通用「{} 条」词条）。
pub(super) fn count_items_text(count: usize) -> String {
  tp("exam.formula-item-count", count, &[&count.to_string()])
}

/// 页头计数 5：`30 段文字`（复用 WSPR 页的段数词条）。
pub(super) fn count_segments_text() -> String {
  let count = sat_segment_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

/// 01 面板标题：`01 FM 卫星通联步骤 / QSO SIX BEATS`。
pub(super) fn steps_title_text() -> String {
  t("knowledge.so-steps-title")
}

/// 02 面板标题：`02 线性转发器 · 边带倒置 / INVERTING TRANSPONDER`。
pub(super) fn invert_title_text() -> String {
  t("knowledge.so-invert-title")
}

/// 03 面板标题：`03 多普勒补偿 / DOPPLER TRACK`。
pub(super) fn doppler_title_text() -> String {
  t("knowledge.so-doppler-title")
}

/// 04 面板标题：`04 通联格式与礼仪 / OPERATING DISCIPLINE`。
pub(super) fn etiquette_title_text() -> String {
  t("knowledge.so-etiquette-title")
}

/// 01 面板口径：`6 步 × 2 字段 · 进场 → AOS → 通联 → LOS`。
pub(super) fn steps_meta_text() -> String {
  let count = FM_STEPS.len();
  tp("knowledge.so-steps-meta", count, &[&count.to_string()])
}

/// 02 面板口径：`5 条 × 2 字段 · V/u · U/v · 边带 / 频率倒置`。
pub(super) fn invert_meta_text() -> String {
  let count = INVERT_RULES.len();
  tp("knowledge.so-invert-meta", count, &[&count.to_string()])
}

/// 03 面板口径：`4 条 · AOS / TCA / LOS + 方向`。
pub(super) fn doppler_meta_text() -> String {
  let count = DOPPLER_TIPS.len();
  tp("knowledge.so-doppler-meta", count, &[&count.to_string()])
}

/// 04 面板口径：`4 条 · 只报三样 / 让弱台 / 全双工 / 指向极化`。
pub(super) fn etiquette_meta_text() -> String {
  let count = SAT_ETIQUETTE.len();
  tp("knowledge.so-etiquette-meta", count, &[&count.to_string()])
}

/// 第 5 格读数的小注：`12 + 10 + 4 + 4 = 30`（全部由源表长度派生）。
pub(super) fn segment_formula_text() -> String {
  format!(
    "{} + {} + {} + {} = {}",
    FM_STEPS.len() * 2,
    INVERT_RULES.len() * 2,
    DOPPLER_TIPS.len(),
    SAT_ETIQUETTE.len(),
    sat_segment_count()
  )
}

/// 步骤卡标题：去掉 core 标题的 `1. ` 序号（译文也按同一前缀裁掉）。
pub(super) fn step_name_text(index: usize) -> String {
  let full = kt_tracked(FM_STEPS[index].0);
  sat_step_name(&full).to_owned()
}

/// 多普勒四张卡片的派生标题词条键。
pub(super) const DOPPLER_TITLE_KEYS: [&str; 4] = [
  "knowledge.so-dop-1-title",
  "knowledge.so-dop-2-title",
  "knowledge.so-dop-3-title",
  "knowledge.so-dop-4-title",
];

/// 第 `index` 条多普勒要点的标题词条键；越界时回落到第一条。
pub(super) fn doppler_title_key(index: usize) -> &'static str {
  DOPPLER_TITLE_KEYS
    .get(index)
    .copied()
    .unwrap_or(DOPPLER_TITLE_KEYS[0])
}

/// 通联礼仪四张卡片的派生标题词条键。
pub(super) const ETIQUETTE_TITLE_KEYS: [&str; 4] = [
  "knowledge.so-eti-1-title",
  "knowledge.so-eti-2-title",
  "knowledge.so-eti-3-title",
  "knowledge.so-eti-4-title",
];

/// 第 `index` 条通联礼仪的标题词条键；越界时回落到第一条。
pub(super) fn etiquette_title_key(index: usize) -> &'static str {
  ETIQUETTE_TITLE_KEYS
    .get(index)
    .copied()
    .unwrap_or(ETIQUETTE_TITLE_KEYS[0])
}

/// 含汉字的摘词（core 中文原值）→ 三语词条键；`最大仰角` / `呼号` 复用既有词条。
pub(super) const CHIP_KEYS: [(&str, &str); 39] = [
  ("过境时间", "knowledge.so-k-pass-time"),
  ("最大仰角", "radio.max-elevation"),
  ("提前 5 分钟", "knowledge.so-k-early"),
  ("下行频率", "knowledge.so-k-downlink-freq"),
  ("守听", "knowledge.so-k-listen"),
  ("确认有人使用", "knowledge.so-k-in-use"),
  ("只报呼号", "knowledge.so-k-callsign-only"),
  ("等别人点你", "knowledge.so-k-wait"),
  ("确认收到", "knowledge.so-k-confirm"),
  ("简短", "knowledge.so-k-brief"),
  ("让出信道", "knowledge.so-k-yield"),
  ("VHF · 上行", "knowledge.so-k-vhf-up"),
  ("UHF · 下行", "knowledge.so-k-uhf-down"),
  ("UHF · 上行", "knowledge.so-k-uhf-up"),
  ("VHF · 下行", "knowledge.so-k-vhf-down"),
  ("收发边带相反", "knowledge.so-k-opposite-sideband"),
  ("CW 最省心", "knowledge.so-k-cw"),
  ("高 ↔ 低", "knowledge.so-k-high-low"),
  ("调谐方向相反", "knowledge.so-k-tuning-reverse"),
  ("透明转发", "knowledge.so-k-transparent"),
  ("听到自己", "knowledge.so-k-hear-self"),
  ("下行偏高", "knowledge.so-k-high"),
  ("向上微调", "knowledge.so-k-tune-up"),
  ("归零", "knowledge.so-k-zero"),
  ("标称频率", "knowledge.so-k-nominal"),
  ("下行偏低", "knowledge.so-k-low"),
  ("向下微调", "knowledge.so-k-tune-down"),
  ("线性全程跟踪", "knowledge.so-k-linear-track"),
  ("方向相反", "knowledge.so-k-opposite-dir"),
  ("呼号", "log.callsign"),
  ("网格坐标", "knowledge.so-k-grid"),
  ("信号弱", "knowledge.so-k-weak"),
  ("仰角低", "knowledge.so-k-low-elev"),
  ("即将出窗", "knowledge.so-k-leaving"),
  ("同时收发", "knowledge.so-k-full-duplex"),
  ("避免漏听", "knowledge.so-k-avoid-miss"),
  ("八木指向", "knowledge.so-k-yagi"),
  ("旋转天线", "knowledge.so-k-rotate"),
  ("匹配极化", "knowledge.so-k-match-pol"),
];

/// 摘词的显示词条键：含汉字的摘词必须在 [`CHIP_KEYS`] 里登记，否则返回 `None`
/// （纯数字 / 缩写 / 单位类摘词按原样显示）。
pub(super) fn chip_key(text: &str) -> Option<&'static str> {
  CHIP_KEYS
    .iter()
    .find_map(|&(zh, key)| (zh == text).then_some(key))
}

/// 摘词是否含汉字（只有含汉字的摘词才需要走三语词条）。
#[cfg(test)]
pub(super) fn has_han(text: &str) -> bool {
  text.chars().any(|c| ('\u{4e00}'..='\u{9fff}').contains(&c))
}

/// 摘词当前语言的显示文本。
pub(super) fn chip_text(text: &str) -> String {
  match chip_key(text) {
    Some(key) => t(key),
    None => text.to_owned(),
  }
}
