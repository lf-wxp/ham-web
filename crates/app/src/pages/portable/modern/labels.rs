//! 页面文案映射：把 core 的项目 / 要点 / 装包 / 字段表摘词接到三语词条，
//! 并派生页头计数、面板口径、读数小注与设台图标记文案。
//!
//! 摘词、短名与关键行在 core 里以中文派生值保存；这里的映射表把它们一一对到词条
//! （能复用既有词条的复用），单测保证 core 的每条值都在表里登记、中文词条与 core 值逐字一致。

use ham_web_core::portable::{
  PORTABLE_MODE_META, PORTABLE_PINS, PORTABLE_PROGRAM_META, PORTABLE_PROGRAMS, PORTABLE_TIP_META,
  portable_mode_count, portable_pota_field_count, portable_program_count, portable_segment_count,
  portable_sota_field_count, portable_tip_count,
};

use crate::i18n::{excerpt_key, pair, t, tf, tp};

/// 页头计数 1：`3 个项目`。
pub(super) fn program_count_text() -> String {
  let count = portable_program_count();
  tp("knowledge.por-count-programs", count, &[&count.to_string()])
}

/// 页头计数 2：`4 条要点`（复用既有计数词条）。
pub(super) fn tip_count_text() -> String {
  let count = portable_tip_count();
  tp("knowledge.cw-tip-count", count, &[&count.to_string()])
}

/// 页头计数 3：`2 种编号`。
pub(super) fn mode_count_text() -> String {
  let count = portable_mode_count();
  tp("knowledge.por-count-modes", count, &[&count.to_string()])
}

/// 页头计数 4：`13 段原文`（数字由项目 × 3 + 要点派生）。
pub(super) fn segment_count_text() -> String {
  let count = portable_segment_count();
  tp("knowledge.por-count-segments", count, &[&count.to_string()])
}

/// 读数小注 1：三个项目缩写按源顺序用 ` / ` 连起来（`SOTA / POTA / WWFF`）。
pub(super) fn readout_programs_sub() -> String {
  PORTABLE_PROGRAMS
    .iter()
    .map(|&(name, _, _)| name.to_owned())
    .collect::<Vec<_>>()
    .join(" / ")
}

/// 读数小注 2：四个要点短名按源顺序用 ` / ` 连起来。
pub(super) fn readout_tips_sub() -> String {
  PORTABLE_TIP_META
    .iter()
    .map(|meta| tip_short_text(meta.short))
    .collect::<Vec<_>>()
    .join(" / ")
}

/// 读数小注 3：两种模式标签（`SOTA 山峰 / POTA 公园`）加「需后端」。
pub(super) fn readout_modes_sub() -> String {
  let modes = PORTABLE_MODE_META
    .iter()
    .map(|meta| match meta.key {
      "pota" => t("radio.pota-parks"),
      _ => t("radio.sota-summits"),
    })
    .collect::<Vec<_>>()
    .join(" / ");
  pair(&modes, &t("knowledge.por-needs-backend"))
}

/// 读数小注 4：`3 × 3 + 4`（项目数 × 3 字段 + 要点数）。
pub(super) fn readout_strings_sub() -> String {
  format!(
    "{} × 3 + {}",
    portable_program_count(),
    portable_tip_count()
  )
}

/// 01 面板口径：`3 项 · A1–A3`。
pub(super) fn programs_meta_text() -> String {
  let count = portable_program_count();
  let first = PORTABLE_PROGRAM_META[0].no;
  let last = PORTABLE_PROGRAM_META[PORTABLE_PROGRAM_META.len() - 1].no;
  format!(
    "{} · {first}–{last}",
    tp(
      "learning.exam-schedule-count-checks",
      count,
      &[&count.to_string()]
    )
  )
}

/// 02 面板口径：`2 种编号 · 需后端`。
pub(super) fn lookup_meta_text() -> String {
  format!(
    "{} · {}",
    mode_count_text(),
    t("knowledge.por-needs-backend")
  )
}

/// 03 面板口径：`4 条要点 · B1–B4`。
pub(super) fn tips_meta_text() -> String {
  let count = portable_tip_count();
  let first = PORTABLE_TIP_META[0].no;
  let last = PORTABLE_TIP_META[PORTABLE_TIP_META.len() - 1].no;
  format!(
    "{} · {first}–{last}",
    tp("knowledge.cw-tip-count", count, &[&count.to_string()])
  )
}

/// 02 面板脚注：`SOTA 返回 7 个字段，POTA 返回 6 个字段；坐标两值显示为一行。`
pub(super) fn lookup_foot_text() -> String {
  let sota = portable_sota_field_count();
  let pota = portable_pota_field_count();
  tf(
    "knowledge.por-lookup-foot",
    &[
      &tf("knowledge.rg-index-fields", &[&sota.to_string()]),
      &tf("knowledge.rg-index-fields", &[&pota.to_string()]),
    ],
  )
}

/// 设台图标题行右端：`A1–A3 · L`（取项目与标记元数据的首尾编号）。
pub(super) fn map_range_text() -> String {
  let first = PORTABLE_PROGRAM_META[0].no;
  let last = PORTABLE_PROGRAM_META[PORTABLE_PROGRAM_META.len() - 1].no;
  let lookup = PORTABLE_PINS[PORTABLE_PINS.len() - 1].p;
  format!("{first}–{last} · {lookup}")
}

/// 设台图的无障碍名：三个场地名按源顺序填入（中文原文经词条映射译出）。
pub(super) fn map_aria_text() -> String {
  let fields: Vec<String> = PORTABLE_PROGRAM_META
    .iter()
    .map(|meta| program_field_text(meta.field))
    .collect();
  let refs: Vec<&str> = fields.iter().map(String::as_str).collect();
  tf("knowledge.por-map-aria", &refs)
}

/// 装包带标题行右端：`B1 + B4`（只摘第 1、4 条要点）。
pub(super) fn pack_range_text() -> String {
  format!(
    "{} + {}",
    PORTABLE_TIP_META[0].no,
    PORTABLE_TIP_META[PORTABLE_TIP_META.len() - 1].no
  )
}

/// 项目场地（core 派生中文）→ 三语词条键。
pub(super) const PROGRAM_FIELD_ENTRIES: [(&str, &str); 3] = [
  ("山峰", "knowledge.por-field-summit"),
  ("公园", "knowledge.por-field-park"),
  ("保护区", "knowledge.por-field-reserve"),
];

/// 项目玩法（core 派生中文）→ 三语词条键。
pub(super) const PROGRAM_PLAY_ENTRIES: [(&str, &str); 3] = [
  ("激活 + 追逐", "knowledge.por-play-sota"),
  ("更易参与", "knowledge.por-play-pota"),
  ("国际版 POTA", "knowledge.por-play-wwff"),
];

/// 项目关键行（core 派生中文）→ 三语词条键。
pub(super) const PROGRAM_KEY_ENTRIES: [(&str, &str); 3] = [
  ("登顶设台 · 双方积分", "knowledge.por-program-key-sota"),
  ("公园设台 · 门槛更低", "knowledge.por-program-key-pota"),
  ("保护区 · 国际版 POTA", "knowledge.por-program-key-wwff"),
];

/// 要点短名（core 派生中文）→ 三语词条键。
pub(super) const TIP_SHORT_ENTRIES: [(&str, &str); 4] = [
  ("轻装", "knowledge.por-tip-short-light"),
  ("频段", "knowledge.band"),
  ("公告", "knowledge.por-tip-short-spot"),
  ("安全", "rpg.station-safety"),
];

/// 要点场合前段（core 派生中文）→ 三语词条键。
pub(super) const TIP_WHEN_ENTRIES: [(&str, &str); 4] = [
  ("装备", "knowledge.wlk-tag-gear"),
  ("频率", "contest.freq"),
  ("计划", "knowledge.por-scene-plan"),
  ("户外", "knowledge.por-scene-outdoor"),
];

/// 要点场合后段（core 派生中文）→ 三语词条键。
pub(super) const TIP_AT_ENTRIES: [(&str, &str); 4] = [
  ("重量", "knowledge.por-scene-weight"),
  ("模式", "log.mode"),
  ("追逐者", "knowledge.por-scene-chaser"),
  ("风险", "knowledge.dsp-role-risk"),
];

/// 要点关键行（core 派生中文）→ 三语词条键。
pub(super) const TIP_KEY_ENTRIES: [(&str, &str); 4] = [
  ("电台 + 天线 + 电池", "knowledge.por-tip-key-light"),
  ("20m/40m · SSB / CW", "knowledge.por-tip-key-bands"),
  ("提前发布激活计划", "knowledge.por-tip-key-spot"),
  ("防雷 · 防雨 · 电源 · 饮水", "knowledge.por-tip-key-safety"),
];

/// 要点摘词（core 派生中文）→ 三语词条键；`防雨` / `充足电源` / `饮水` 与装包带共用词条。
pub(super) const TIP_CHIP_ENTRIES: [(&str, &str); 15] = [
  ("便携电台", "knowledge.por-pack-radio"),
  ("便携天线", "knowledge.por-pack-antenna"),
  ("电池（磷酸铁锂）", "knowledge.por-chip-battery-life"),
  ("20m", "knowledge.por-chip-20m"),
  ("40m", "knowledge.por-chip-40m"),
  ("SSB", "knowledge.por-chip-ssb"),
  ("CW", "knowledge.bp-legend-cw"),
  ("FT8/FT4", "knowledge.por-chip-ft8-ft4"),
  ("提前发布", "knowledge.por-chip-announce"),
  ("SOTAwatch 等", "knowledge.por-chip-sotawatch"),
  ("让追逐者守候", "knowledge.por-chip-wait"),
  ("防雷", "knowledge.por-chip-lightning"),
  ("防雨", "knowledge.por-pack-rain"),
  ("充足电源", "knowledge.por-pack-power"),
  ("饮水", "knowledge.por-pack-water"),
];

/// 装包带物件（core 派生中文）→ 三语词条键。
pub(super) const PACK_ENTRIES: [(&str, &str); 6] = [
  ("便携电台", "knowledge.por-pack-radio"),
  ("便携天线", "knowledge.por-pack-antenna"),
  ("电池", "knowledge.por-pack-battery"),
  ("充足电源", "knowledge.por-pack-power"),
  ("防雨", "knowledge.por-pack-rain"),
  ("饮水", "knowledge.por-pack-water"),
];

/// 字段表行标签（core 派生中文）→ 三语词条键。
pub(super) const FIELD_LABEL_ENTRIES: [(&str, &str); 7] = [
  ("编号", "radio.reference-label"),
  ("名称", "exam.name"),
  ("地区 / 实体", "knowledge.por-field-region"),
  ("海拔 / 网格", "knowledge.por-field-altitude-grid"),
  ("积分", "knowledge.por-field-points"),
  ("坐标", "knowledge.por-field-coord"),
  ("本地激活", "knowledge.por-field-local"),
];

/// 字段表「页面上怎么显示」列（core 派生中文）→ 三语词条键。
pub(super) const FIELD_SHOWN_ENTRIES: [(&str, &str); 7] = [
  ("结果标题行（等宽）", "knowledge.por-shown-ref"),
  ("标题行", "knowledge.por-shown-title"),
  ("标题行次要文字", "knowledge.por-shown-secondary"),
  ("读数行", "knowledge.por-shown-readout"),
  ("SOTA 读数行；POTA 不显示", "knowledge.por-shown-points"),
  ("读数行（4 位小数）", "knowledge.por-shown-coord"),
  ("结果底部（不区分大小写）", "knowledge.por-shown-local"),
];

/// 已登记的摘词走三语词条；未登记（core 新增条目而映射表还没补）时回退 core 原文，
/// 不再静默落到第一项 —— 那会把「保护区」显示成「山峰」，读者看不出表漏了词条。
fn excerpt_text(key: Option<&'static str>, value: &str) -> String {
  key.map_or_else(|| crate::data::core_text_tracked(value), t)
}

/// 项目场地词条键；未登记返回 `None`。
pub(super) fn program_field_key(value: &str) -> Option<&'static str> {
  excerpt_key(&PROGRAM_FIELD_ENTRIES, value)
}

/// 项目玩法词条键；未登记返回 `None`。
pub(super) fn program_play_key(value: &str) -> Option<&'static str> {
  excerpt_key(&PROGRAM_PLAY_ENTRIES, value)
}

/// 项目关键行词条键；未登记返回 `None`。
pub(super) fn program_key_key(value: &str) -> Option<&'static str> {
  excerpt_key(&PROGRAM_KEY_ENTRIES, value)
}

/// 要点短名词条键；未登记返回 `None`。
pub(super) fn tip_short_key(value: &str) -> Option<&'static str> {
  excerpt_key(&TIP_SHORT_ENTRIES, value)
}

/// 要点场合前段词条键；未登记返回 `None`。
pub(super) fn tip_when_key(value: &str) -> Option<&'static str> {
  excerpt_key(&TIP_WHEN_ENTRIES, value)
}

/// 要点场合后段词条键；未登记返回 `None`。
pub(super) fn tip_at_key(value: &str) -> Option<&'static str> {
  excerpt_key(&TIP_AT_ENTRIES, value)
}

/// 要点关键行词条键；未登记返回 `None`。
pub(super) fn tip_key_key(value: &str) -> Option<&'static str> {
  excerpt_key(&TIP_KEY_ENTRIES, value)
}

/// 要点摘词词条键；未登记返回 `None`。
pub(super) fn tip_chip_key(value: &str) -> Option<&'static str> {
  excerpt_key(&TIP_CHIP_ENTRIES, value)
}

/// 装包物件词条键；未登记返回 `None`。
pub(super) fn pack_key(value: &str) -> Option<&'static str> {
  excerpt_key(&PACK_ENTRIES, value)
}

/// 字段表行标签词条键；未登记返回 `None`。
pub(super) fn field_label_key(value: &str) -> Option<&'static str> {
  excerpt_key(&FIELD_LABEL_ENTRIES, value)
}

/// 字段表显示位置词条键；未登记返回 `None`。
pub(super) fn field_shown_key(value: &str) -> Option<&'static str> {
  excerpt_key(&FIELD_SHOWN_ENTRIES, value)
}

/// 项目场地显示文案。
pub(super) fn program_field_text(value: &str) -> String {
  excerpt_text(program_field_key(value), value)
}

/// 项目玩法显示文案。
pub(super) fn program_play_text(value: &str) -> String {
  excerpt_text(program_play_key(value), value)
}

/// 项目关键行显示文案。
pub(super) fn program_key_text(value: &str) -> String {
  excerpt_text(program_key_key(value), value)
}

/// 要点短名显示文案。
pub(super) fn tip_short_text(value: &str) -> String {
  excerpt_text(tip_short_key(value), value)
}

/// 要点场合前段显示文案。
pub(super) fn tip_when_text(value: &str) -> String {
  excerpt_text(tip_when_key(value), value)
}

/// 要点场合后段显示文案。
pub(super) fn tip_at_text(value: &str) -> String {
  excerpt_text(tip_at_key(value), value)
}

/// 要点关键行显示文案。
pub(super) fn tip_key_text(value: &str) -> String {
  excerpt_text(tip_key_key(value), value)
}

/// 要点摘词显示文案。
pub(super) fn tip_chip_text(value: &str) -> String {
  excerpt_text(tip_chip_key(value), value)
}

/// 装包物件显示文案。
pub(super) fn pack_name_text(value: &str) -> String {
  excerpt_text(pack_key(value), value)
}

/// 查询模式名（`山峰` / `公园`）显示文案；与项目场地共用同一组词条。
pub(super) fn mode_name_text(value: &str) -> String {
  program_field_text(value)
}

/// 结果读数格的读屏名：`SOTA 山峰结果读数`。
pub(super) fn result_readout_aria_text(mode_label: &str) -> String {
  tf("knowledge.por-result-readout-aria", &[mode_label])
}

/// 字段表行标签显示文案（`radio.points` 等旧词条带尾随空格，渲染前裁掉）。
pub(super) fn field_label_text(value: &str) -> String {
  excerpt_text(field_label_key(value), value)
    .trim()
    .to_owned()
}

/// 字段表「页面上怎么显示」列显示文案。
pub(super) fn field_shown_text(value: &str) -> String {
  excerpt_text(field_shown_key(value), value)
}
