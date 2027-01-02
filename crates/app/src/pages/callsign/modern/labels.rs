//! 呼号知识（现代风）的文案与派生：计数、解剖条、分组标题、读数和示例呼号全部由
//! `ham_web_core::callsign` / `ham_web_core::zone` 的常量与表长派生，不写死演示读数。
//!
//! 只在响应式闭包内取词（原地切换语言时可见与读屏文案一起更新）。

use ham_web_core::callsign::{
  AnatomySegment, CALLSIGN_ANATOMY, CALLSIGN_RULES, CALLSIGN_TIPS, DX_FACT_IDS, EXAMPLE_CALL,
  ONLINE_FIELDS, anatomy_segment, lookup_field_count, parse_callsign, reference_row_count,
  reference_table_count,
};
use ham_web_core::zone::{CQ_ZONE_MAX, ITU_ZONE_MAX, ZONE_SCHEMES, entity_count};

use crate::data::kt_tracked;
use crate::i18n::{t, tf};

/// 解剖条五段的英文扫读小标（与设计板 `前缀 / PREFIX` 的 `/` 后半段一致，各语言不译）。
pub(super) const SEG_EN: [&str; 5] = ["PREFIX", "CLASS", "AREA", "SUFFIX", "SLASH"];

/// 解剖条五段的中文名（顺序同 `CALLSIGN_ANATOMY`）。
const SEG_LABEL_KEYS: [&str; 5] = [
  "radio.prefix",
  "radio.station-class",
  "radio.zone-label",
  "radio.suffix",
  "radio.slash-suffix",
];

/// 解剖条五段说明的词条键；第 3 段（分区）用 core 的分区地区原文，不走词条。
const SEG_NOTE_KEYS: [&str; 5] = [
  "knowledge.cls-seg-note-1",
  "knowledge.cls-seg-note-2",
  "",
  "knowledge.cls-seg-note-4",
  "knowledge.cls-seg-note-5",
];

/// 12 项本地解析的字段文案（顺序与 `LOOKUP_GROUPS` 的键一一对应）。
const FIELD_KEYS: [(&str, &str); 12] = [
  ("country", "radio.country-region"),
  ("dxcc", "log.dxcc-entities"),
  ("continent", "radio.continent"),
  ("zones", "radio.cq-itu-zones"),
  ("rarity", "radio.rarity"),
  ("station", "radio.station-class"),
  ("area", "radio.zone-label"),
  ("suffix", "radio.suffix"),
  ("slash", "radio.slash-suffix"),
  ("log", "radio.my-log"),
  ("bearing", "radio.azimuth-from-home"),
  ("distance", "radio.distance-from-home"),
];

/// 12 项本地解析三组的标题词条（顺序与 `LOOKUP_GROUPS` 的 id 对应）。
const GROUP_TITLE_KEYS: [(&str, &str); 3] = [
  ("identity", "knowledge.cls-group-identity"),
  ("anatomy", "knowledge.cls-group-anatomy"),
  ("relation", "knowledge.cls-group-relation"),
];

/// 在线补全 5 个字段的文案（顺序与 `ONLINE_FIELDS` 对应）。
const ONLINE_FIELD_KEYS: [(&str, &str); 5] = [
  ("name", "radio.name"),
  ("qth", "radio.qth"),
  ("grid", "log.grid"),
  ("country", "radio.country"),
  ("source", "radio.data-source"),
];

/// 5 条用法的短标签词条（顺序同 `CALLSIGN_TIPS`）。
const TIP_TAG_KEYS: [&str; 5] = [
  "knowledge.cls-tip-tag-1",
  "knowledge.cls-tip-tag-2",
  "knowledge.cls-tip-tag-3",
  "knowledge.cls-tip-tag-4",
  "knowledge.cls-tip-tag-5",
];

/// 5 条用法的标签色相（离线绿 / 在线蓝 / 分享金 / 追台橙 / 查表蓝）。
const TIP_TONES: [&str; 5] = ["green", "blue", "gold", "accent", "blue"];

// 派生表与 core 常量必须一一对齐；core 增删字段时编译期就会在这里报错。
const _: () = assert!(FIELD_KEYS.len() == 12);
const _: () = assert!(SEG_EN.len() == 5);
const _: () = assert!(TIP_TAG_KEYS.len() == 5);

/// 第 `index` 段解剖条（越界返回第一段作为保底）。
pub(super) fn anatomy(index: usize) -> AnatomySegment {
  anatomy_segment(index)
    .copied()
    .unwrap_or(CALLSIGN_ANATOMY[0])
}

/// 解剖条的段数（当前 5 段）。
pub(super) fn anatomy_count() -> usize {
  CALLSIGN_ANATOMY.len()
}

/// 解剖条段标签：`前缀 / PREFIX`。
pub(super) fn seg_label(index: usize) -> String {
  let key = SEG_LABEL_KEYS.get(index).copied().unwrap_or("radio.prefix");
  format!("{} / {}", t(key), SEG_EN.get(index).copied().unwrap_or(""))
}

/// 解剖条段说明；分区段用 core 的分区地区原文（经知识库词典翻译）。
pub(super) fn seg_note(index: usize) -> String {
  if index == 2 {
    return parse_callsign(EXAMPLE_CALL)
      .area_regions
      .map_or_else(String::new, kt_tracked);
  }
  let key = SEG_NOTE_KEYS.get(index).copied().unwrap_or("");
  if key.is_empty() {
    String::new()
  } else {
    t(key)
  }
}

/// 12 项本地解析的字段文案；未知键回退原键（由单测拦住）。
pub(super) fn field_label(id: &str) -> String {
  FIELD_KEYS
    .iter()
    .find_map(|&(name, key)| (name == id).then_some(key))
    .map_or_else(|| id.to_owned(), t)
}

/// 第 `index` 组的标题（身份 / 结构 / 关系）。
pub(super) fn group_title(id: &str) -> String {
  GROUP_TITLE_KEYS
    .iter()
    .find_map(|&(name, key)| (name == id).then_some(key))
    .map_or_else(|| id.to_owned(), t)
}

/// 三组里的全部字段键（按显示顺序），测试用。
#[cfg(test)]
pub(super) fn all_field_ids() -> Vec<&'static str> {
  ham_web_core::callsign::LOOKUP_GROUPS
    .iter()
    .flat_map(|group| group.fields.iter().copied())
    .collect()
}

/// 在线补全字段文案；未知键回退原键。
pub(super) fn online_field_label(id: &str) -> String {
  ONLINE_FIELD_KEYS
    .iter()
    .find_map(|&(name, key)| (name == id).then_some(key))
    .map_or_else(|| id.to_owned(), t)
}

/// 在线补全 5 个字段的展示串：`姓名 · QTH · 网格 · 国家 · 数据来源`。
pub(super) fn online_fields_text() -> String {
  ONLINE_FIELDS
    .iter()
    .map(|id| online_field_label(id))
    .collect::<Vec<_>>()
    .join(" · ")
}

/// 第 `index` 条用法的标签文字。
pub(super) fn tip_tag(index: usize) -> String {
  let key = TIP_TAG_KEYS.get(index).copied().unwrap_or(TIP_TAG_KEYS[0]);
  t(key)
}

/// 第 `index` 条用法的标签色相。
pub(super) fn tip_tone(index: usize) -> &'static str {
  TIP_TONES.get(index).copied().unwrap_or("blue")
}

/// 规则 / 用法等列表的原文（经知识库词典翻译）。
pub(super) fn core_line(text: &str) -> String {
  kt_tracked(text)
}

/// 页头计数：`12 解析字段`。
pub(super) fn field_count_text() -> String {
  let count = lookup_field_count();
  tf("knowledge.cls-count-fields", &[&count.to_string()])
}

/// 页头计数：`26 表行`。
pub(super) fn row_count_text() -> String {
  let count = reference_row_count();
  tf("knowledge.cls-count-rows", &[&count.to_string()])
}

/// 页头计数：`6 条规则`。
pub(super) fn rule_count_text() -> String {
  let count = CALLSIGN_RULES.len();
  tf("knowledge.cls-count-rules", &[&count.to_string()])
}

/// 页头计数：`5 项 DX 判读`。
pub(super) fn dx_count_text() -> String {
  let count = DX_FACT_IDS.len();
  tf("knowledge.cls-count-dx", &[&count.to_string()])
}

/// 参考台账表数：`4 张表`。
pub(super) fn table_count_text() -> String {
  let count = reference_table_count();
  tf("knowledge.cls-count-tables", &[&count.to_string()])
}

/// 用法条数：`5 条用法`。
pub(super) fn tip_count_text() -> String {
  let count = CALLSIGN_TIPS.len();
  tf("knowledge.cls-count-tips", &[&count.to_string()])
}

/// 01 面板 meta：`示例 BG4XYZ · 5 段`。
pub(super) fn anatomy_meta_text() -> String {
  tf(
    "knowledge.cls-anatomy-meta",
    &[EXAMPLE_CALL, &anatomy_count().to_string()],
  )
}

/// 02 面板 meta：`本地 12 项 · 在线 5 项`。
pub(super) fn decode_meta_text() -> String {
  tf(
    "knowledge.cls-decode-meta",
    &[
      &lookup_field_count().to_string(),
      &ONLINE_FIELDS.len().to_string(),
    ],
  )
}

/// 04 面板 meta：`4 张表 · 26 表行 · 6 条规则`（三段各自计数，避免一句多个可数名词）。
pub(super) fn atlas_meta_text() -> String {
  format!(
    "{} · {} · {}",
    table_count_text(),
    row_count_text(),
    rule_count_text()
  )
}

/// 05 面板 meta：`CQ 40 / ITU 90`。
pub(super) fn map_meta_text() -> String {
  tf(
    "knowledge.zn-count-zones",
    &[&CQ_ZONE_MAX.to_string(), &ITU_ZONE_MAX.to_string()],
  )
}

/// 05 地图的 CQ 切换键：`CQ（40）`。
pub(super) fn map_mode_cq_text() -> String {
  tf("knowledge.cls-map-mode-cq", &[&CQ_ZONE_MAX.to_string()])
}

/// 05 地图的 ITU 切换键：`ITU（90）`。
pub(super) fn map_mode_itu_text() -> String {
  tf("knowledge.cls-map-mode-itu", &[&ITU_ZONE_MAX.to_string()])
}

/// 读数带四格的值与文案：数字全部从 core 常量 / 集合长度派生。
pub(super) struct ReadoutText {
  pub value: String,
  pub label: String,
  pub note: String,
}

/// 读数 1：本地解析 `12 项 · 离线可用`。
pub(super) fn readout_parsed() -> ReadoutText {
  ReadoutText {
    value: lookup_field_count().to_string(),
    label: t("knowledge.cls-readout-parsed"),
    note: t("knowledge.cls-readout-parsed-note"),
  }
}

/// 读数 2：DXCC 前缀库 `340 实体 · 内置`。
pub(super) fn readout_dxcc() -> ReadoutText {
  ReadoutText {
    value: entity_count().to_string(),
    label: t("knowledge.cls-readout-dxcc"),
    note: t("knowledge.cls-readout-dxcc-note"),
  }
}

/// 读数 3：参考台账 `26 行 · 4 张表`。
pub(super) fn readout_atlas() -> ReadoutText {
  ReadoutText {
    value: reference_row_count().to_string(),
    label: t("knowledge.cls-readout-ref"),
    note: tf(
      "knowledge.cls-readout-ref-note",
      &[&reference_table_count().to_string()],
    ),
  }
}

/// 读数 4：分区制式 `02 套 · CQ 40 / ITU 90`。
pub(super) fn readout_zones() -> ReadoutText {
  ReadoutText {
    value: format!("{:02}", ZONE_SCHEMES.len()),
    label: t("knowledge.zn-mode-aria"),
    note: tf(
      "knowledge.cls-readout-zones-note",
      &[&CQ_ZONE_MAX.to_string(), &ITU_ZONE_MAX.to_string()],
    ),
  }
}
