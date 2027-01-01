//! 页面文案映射：把 core 的卡面填写位摘词、设计关单字标签接到三语词条，
//! 并派生页头计数、面板口径与读法句。
//!
//! 摘词与短标签在 core 里以中文保存；这里的映射表把它们一一对到词条（能复用既有词条的复用），
//! 单测保证 core 的每条值都在表里登记、中文词条与 core 值逐字一致。

use ham_web_core::qsl_card::{
  QSL_BACK_TIP_INDEX, QSL_PASS_META, qsl_no, qsl_pass_no, qsl_required_count, qsl_tip_count,
  qsl_total_count, qsl_zone_no,
};

use crate::i18n::{excerpt_key, t, tf, tp};

/// 页头计数 1：`{} 必备`。
pub(super) fn required_count_text() -> String {
  let count = qsl_required_count();
  tp(
    "knowledge.qslc-count-required",
    count,
    &[&count.to_string()],
  )
}

/// 页头计数 2：`{} 建议`。
pub(super) fn tip_count_text() -> String {
  let count = qsl_tip_count();
  tp("knowledge.qslc-count-tips", count, &[&count.to_string()])
}

/// 页头计数 3：`{} 项校样`。
pub(super) fn total_count_text() -> String {
  let count = qsl_total_count();
  tp("knowledge.qslc-count-total", count, &[&count.to_string()])
}

/// 校样目录 01 计数：`4 个区`（不能复用 `common.zone`：那条是「第 N 区」的编号，
/// en / es 会读成 `Zone 4` / `Zona 4`，这里要的是数量）。
pub(super) fn zone_count_text() -> String {
  let count = qsl_required_count();
  tp("knowledge.qslc-zone-count", count, &[&count.to_string()])
}

/// 校样目录 02 与面板 02 口径：`4 项`（复用排期检查计数词条）。
pub(super) fn required_item_count_text() -> String {
  let count = qsl_required_count();
  tp(
    "learning.exam-schedule-count-checks",
    count,
    &[&count.to_string()],
  )
}

/// 校样目录 03 计数：`4 条`（复用公式条数词条）。
pub(super) fn tip_item_count_text() -> String {
  let count = qsl_tip_count();
  tp("exam.formula-item-count", count, &[&count.to_string()])
}

/// 03 面板口径：`05–08 · 4 条建议`。
pub(super) fn passes_meta_text() -> String {
  let tips = qsl_tip_count();
  let first = qsl_pass_no(0);
  let last = qsl_pass_no(tips.saturating_sub(1));
  tp(
    "knowledge.qslc-passes-meta",
    tips,
    &[&first, &last, &tips.to_string()],
  )
}

/// 页头读法：`读法：01–04 看卡面四区，05–08 过四道设计关。`（编号由 core 派生）。
pub(super) fn scope_text() -> String {
  let first_zone = qsl_zone_no(0);
  let last_zone = qsl_zone_no(qsl_required_count().saturating_sub(1));
  let first_pass = qsl_pass_no(0);
  let last_pass = qsl_pass_no(qsl_tip_count().saturating_sub(1));
  tf(
    "knowledge.qslc-scope",
    &[&first_zone, &last_zone, &first_pass, &last_pass],
  )
}

/// 卡面图注：背面留位指向对应建议的编号（`QSL_BACK_TIP_INDEX` → 07）。
pub(super) fn caption_text() -> String {
  let first_zone = qsl_zone_no(0);
  let last_zone = qsl_zone_no(qsl_required_count().saturating_sub(1));
  let back = qsl_pass_no(QSL_BACK_TIP_INDEX);
  tf("knowledge.qslc-caption", &[&first_zone, &last_zone, &back])
}

/// 校样章底行：`04 + 04`（必备 + 建议，两位补零）。
pub(super) fn stamp_pair_text() -> String {
  format!(
    "{} + {}",
    qsl_no(qsl_required_count()),
    qsl_no(qsl_tip_count())
  )
}

/// 设计关右侧读法序列：`READ → ART → FILL → PRINT`（固定英文微标签，core 派生）。
pub(super) fn pass_sequence_text() -> String {
  QSL_PASS_META
    .iter()
    .map(|pass| pass.en)
    .collect::<Vec<_>>()
    .join(" → ")
}

/// 卡面填写位摘词（core 中文）→ 三语词条键；尽量复用既有词条。
pub(super) const FIELD_ENTRIES: [(&str, &str); 11] = [
  ("本台", "log.home"),
  ("对方", "morse.their-call"),
  ("日期", "log.date"),
  ("时间", "log.time"),
  ("频率", "contest.freq"),
  ("模式", "log.mode"),
  ("信号报告", "exam.signal-report"),
  ("姓名", "radio.name"),
  ("QTH", "radio.qth"),
  ("设备", "log.rig"),
  ("签名确认", "knowledge.qslc-field-sign"),
];

/// 设计关单字标签（core 中文）→ 三语词条键。
pub(super) const PASS_LABEL_ENTRIES: [(&str, &str); 4] = [
  ("读", "knowledge.qslc-pass-read"),
  ("画", "knowledge.qslc-pass-art"),
  ("写", "knowledge.qslc-pass-fill"),
  ("印", "knowledge.qslc-pass-print"),
];

/// 卡面填写位翻成当前语言；未知值原样返回。
pub(super) fn field_text(value: &str) -> String {
  excerpt_key(&FIELD_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}

/// 设计关单字标签翻成当前语言；未知值原样返回。
pub(super) fn pass_label_text(value: &str) -> String {
  excerpt_key(&PASS_LABEL_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}
