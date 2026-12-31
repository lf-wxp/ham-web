//! 页面文案与派生读数：把 `ham_web_core::awards` 的计数、机构分组、对象与门槛摘词
//! 接到三语词条。
//!
//! 所有计数由 core 的数组长度或派生函数给出（奖状 7 / 机构 4 / 对象 7 / 原文 28 / 数字 5 /
//! 规定 2）；原文（简称 / 全称 / 机构 / 规则）经 `kt_tracked` 挂知识库词典，界面文案与
//! 对象 / 门槛摘词走 `knowledge.aw-*` 三语词条。`object` / `note` / `value` / `unit`
//! 的中文词条与 core 元数据逐字一致，单测钉住映射覆盖。

use ham_web_core::awards::{
  AWARD_TEXT_FIELDS, AwardMeta, award_count, award_segment_count, is_numeric, issuer_count,
  issuer_groups, numeric_award_count, object_count, quota_award_count,
};

use crate::i18n::{t, tf, tp};

/// 两位编号（序号、段数等）。
pub(super) fn pad2(n: usize) -> String {
  format!("{n:02}")
}

/// 页头计数 1：`7 张奖状`。
pub(super) fn award_count_text() -> String {
  let count = award_count();
  tp("knowledge.aw-count-awards", count, &[&count.to_string()])
}

/// 页头计数 2：`4 家机构`。
pub(super) fn issuer_count_text() -> String {
  let count = issuer_count();
  tp("knowledge.aw-count-issuers", count, &[&count.to_string()])
}

/// 页头计数 3：`7 类对象`。
pub(super) fn object_count_text() -> String {
  let count = object_count();
  tp("knowledge.aw-count-objects", count, &[&count.to_string()])
}

/// 页头计数 4：`28 段文字`（复用 WSPR 的段数词条）。
pub(super) fn segment_count_text() -> String {
  let count = award_segment_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

/// 01 面板口径：`7 张奖状 · 4 家机构`。
pub(super) fn wall_meta_text() -> String {
  format!("{} · {}", award_count_text(), issuer_count_text())
}

/// 02 面板口径：`7 类对象 · 5 张写明数字 · 2 张按机构规定`。
pub(super) fn index_meta_text() -> String {
  let numeric = numeric_award_count();
  let numeric_text = tp(
    "knowledge.aw-count-numeric",
    numeric,
    &[&numeric.to_string()],
  );
  let quota = quota_award_count();
  let quota_text = tp("knowledge.aw-count-quota", quota, &[&quota.to_string()]);
  format!("{} · {numeric_text} · {quota_text}", object_count_text())
}

/// 页头范围说明（奖状条数由源表派生）。
pub(super) fn scope_text() -> String {
  tf("knowledge.aw-scope", &[&award_count().to_string()])
}

/// 02 面板导语（奖状条数由源表派生）。
pub(super) fn index_intro_text() -> String {
  tf("knowledge.aw-index-intro", &[&award_count().to_string()])
}

/// 读数 1 小注：`DXCC → WPX`（取 `AWARDS` 首尾简称）。
pub(super) fn awards_range_text() -> String {
  let first = ham_web_core::awards::AWARDS.first().map_or("", |row| row.0);
  let last = ham_web_core::awards::AWARDS.last().map_or("", |row| row.0);
  format!("{first} → {last}")
}

/// 读数 2 小注：`ARRL / CQ / IARU / RSGB`（机构短名按分组顺序）。
pub(super) fn issuers_note_text() -> String {
  issuer_groups()
    .iter()
    .map(|group| group.short)
    .filter(|name| !name.is_empty())
    .collect::<Vec<_>>()
    .join(" / ")
}

/// 读数 4 小注：`7 × 4 字段`。
pub(super) fn segments_note_text() -> String {
  tf(
    "knowledge.aw-readout-segments-note",
    &[&award_count().to_string(), &AWARD_TEXT_FIELDS.to_string()],
  )
}

/// 计数对象（core 摘词中文）→ 三语词条键（顺序同 `AWARDS`）。
pub(super) const OBJECT_KEYS: [(&str, &str); 7] = [
  ("DXCC 实体", "log.dxcc-entities"),
  ("CQ 分区", "contest.cq-zone"),
  ("美国州", "knowledge.aw-object-was"),
  ("大洲", "radio.continent"),
  ("海岛组", "knowledge.aw-object-iota"),
  ("网格定位方块", "knowledge.aw-object-vucc"),
  ("呼号前缀", "shell.callsign-prefixes"),
];

/// 门槛口径（core 摘词中文）→ 三语词条键。
pub(super) const NOTE_KEYS: [(&str, &str); 3] = [
  ("按波段 / 模式细分", "knowledge.aw-note-split"),
  ("数字门槛", "knowledge.aw-note-numeric"),
  ("按机构规定", "knowledge.aw-note-quota"),
];

fn lookup(entries: &'static [(&'static str, &'static str)], value: &str) -> Option<&'static str> {
  entries
    .iter()
    .find_map(|&(name, key)| (name == value).then_some(key))
}

/// 计数对象词条键；未知取值返回 `None`（由调用方回落 core 原文，不冒充首条）。
pub(super) fn object_key(object: &str) -> Option<&'static str> {
  lookup(&OBJECT_KEYS, object)
}

/// 门槛口径词条键；未知取值返回 `None`。
pub(super) fn note_key(note: &str) -> Option<&'static str> {
  lookup(&NOTE_KEYS, note)
}

/// 计数对象的本地化名称；映射未覆盖时回落 core 原文。
pub(super) fn object_text(meta: &AwardMeta) -> String {
  object_key(meta.object).map_or_else(|| meta.object.to_owned(), t)
}

/// 门槛口径的本地化名称；映射未覆盖时回落 core 原文。
pub(super) fn note_text(meta: &AwardMeta) -> String {
  note_key(meta.note).map_or_else(|| meta.note.to_owned(), t)
}

/// 门槛读数：数字原样，`规定` 走词条。
pub(super) fn value_text(meta: &AwardMeta) -> String {
  if is_numeric(meta) {
    meta.value.to_owned()
  } else {
    t("knowledge.aw-value-quota")
  }
}

/// 门槛单位；空串表示原文没有量词（`6 大洲`），界面不渲染单位槽。
pub(super) fn unit_text(meta: &AwardMeta) -> String {
  match meta.unit {
    "个以上" => t("knowledge.aw-unit-plus"),
    "个" => t("rpg.dex-unit"),
    "数量" => t("tools.table-count"),
    _ => String::new(),
  }
}

/// 门槛栏与索引格的无障碍名：`门槛：100 个以上 DXCC 实体，按波段 / 模式细分`。
///
/// 量词与对象之间的空格是排印而不是文案：中文量词贴汉字对象（`50 个美国州`），
/// 拉丁对象前留一格（`40 个 CQ 分区`、`40 items — CQ zone`）。`unit_arg_text` 把
/// 这一格并进量词实参，三语模板只占位不写死空格（英 / 西语模板的 `{}— ` 承接它）。
pub(super) fn threshold_aria_text(meta: &AwardMeta) -> String {
  let object = object_text(meta);
  let note = note_text(meta);
  if !is_numeric(meta) {
    return tf("knowledge.aw-threshold-quota-aria", &[&object, &note]);
  }
  let value = value_text(meta);
  let unit = unit_arg_text(meta);
  let show_note = meta.note != "数字门槛";
  match (unit.is_empty(), show_note) {
    (true, _) => tf("knowledge.aw-threshold-aria-nounit", &[&value, &object]),
    (false, true) => tf(
      "knowledge.aw-threshold-aria-note",
      &[&value, &unit, &object, &note],
    ),
    (false, false) => tf("knowledge.aw-threshold-aria", &[&value, &unit, &object]),
  }
}

/// 量词实参：空量词原样返回；对象以非 ASCII 字符开头时量词直接贴对象，否则量词后
/// 留一格（见 [`threshold_aria_text`]）。
fn unit_arg_text(meta: &AwardMeta) -> String {
  let unit = unit_text(meta);
  if unit.is_empty() {
    return unit;
  }
  let cjk_object = object_text(meta)
    .chars()
    .next()
    .is_some_and(|c| !c.is_ascii());
  if cjk_object { unit } else { format!("{unit} ") }
}
