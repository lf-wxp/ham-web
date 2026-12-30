//! 页面文案映射：把 core 的概念落点 / 工位摘词 / 规则摘词接到三语词条，
//! 并派生页头计数、面板口径、读数小注与安装图标记文案。
//!
//! 摘词、短名与落点在 core 里以中文派生值保存；这里的映射表把它们一一对到词条
//! （能复用既有词条的复用），单测保证 core 的每条值都在表里登记、中文词条与 core 值逐字一致。

use ham_web_core::mobile::{
  MOB_CONCEPT_META, MOB_INSTALL_META, MOB_TIP_META, MOBILE_CONCEPTS, MOBILE_INSTALL, MOBILE_TIPS,
  mob_segment_count,
};

use crate::data::kt_tracked;
use crate::i18n::{t, tf, tp};

/// 页头计数 1：`4 个核心概念`（复用 `/transceiver` 的计数词条）。
pub(super) fn concept_count_text() -> String {
  let count = MOBILE_CONCEPTS.len();
  tp("knowledge.trx-count-concepts", count, &[&count.to_string()])
}

/// 页头计数 2：`4 条安装要点`。
pub(super) fn install_count_text() -> String {
  let count = MOBILE_INSTALL.len();
  tp("knowledge.mob-count-install", count, &[&count.to_string()])
}

/// 页头计数 3：`4 条操作要点`（复用 `/atv` 的计数词条）。
pub(super) fn tip_count_text() -> String {
  let count = MOBILE_TIPS.len();
  tp("knowledge.atv-op-tip-count", count, &[&count.to_string()])
}

/// 页头计数 4：`20 段文字`（复用 `knowledge.wspr-segment-count`）。
pub(super) fn segment_count_text() -> String {
  let count = mob_segment_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

/// 导语：四个概念术语与四个工位名按源顺序填入（中文原文经知识库词典译出）。
pub(super) fn intro_text() -> String {
  let terms: Vec<String> = MOBILE_CONCEPTS
    .iter()
    .map(|&(term, _)| kt_tracked(term))
    .collect();
  let bays: Vec<String> = MOBILE_INSTALL
    .iter()
    .map(|&(name, _)| kt_tracked(name))
    .collect();
  let refs: Vec<&str> = terms
    .iter()
    .chain(bays.iter())
    .map(String::as_str)
    .collect();
  tf("knowledge.mob-intro", &refs)
}

/// 01 面板口径：`4 个 · C1–C4 车上的位置`。
pub(super) fn concepts_meta_text() -> String {
  let count = MOBILE_CONCEPTS.len();
  tp("knowledge.mob-concepts-meta", count, &[&count.to_string()])
}

/// 02 面板口径：`4 条 · P1–P4 四工位`。
pub(super) fn install_meta_text() -> String {
  let count = MOBILE_INSTALL.len();
  tp("knowledge.mob-install-meta", count, &[&count.to_string()])
}

/// 03 面板口径：`4 条 · 行车 / 传播 / 安全 / 呼号`。
pub(super) fn tips_meta_text() -> String {
  let count = MOBILE_TIPS.len();
  tp("knowledge.mob-tips-meta", count, &[&count.to_string()])
}

/// 读数小注 1：四个概念术语按源顺序用 ` / ` 连起来（`车台 / 直连电瓶 / 点火噪声 / 射频接地`）。
pub(super) fn readout_concepts_sub() -> String {
  MOBILE_CONCEPTS
    .iter()
    .map(|&(term, _)| kt_tracked(term))
    .collect::<Vec<_>>()
    .join(" / ")
}

/// 读数小注 2：四个工位名按源顺序用 ` → ` 连起来（`电源 → 天线 → 降噪 → 接地`）。
pub(super) fn readout_install_sub() -> String {
  MOBILE_INSTALL
    .iter()
    .map(|&(name, _)| kt_tracked(name))
    .collect::<Vec<_>>()
    .join(" → ")
}

/// 读数小注 3：四个规则短名按源顺序用 ` / ` 连起来（`驾驶 / 起伏 / 禁区 / 后缀`）。
pub(super) fn readout_tips_sub() -> String {
  MOB_TIP_META
    .iter()
    .map(|meta| t(tip_short_key(meta.short)))
    .collect::<Vec<_>>()
    .join(" / ")
}

/// 读数小注 4：`4 × 2 + 4 × 2 + 4 = 20`（各段字段数与合计都由源表长度派生）。
pub(super) fn readout_strings_sub() -> String {
  let concepts = MOBILE_CONCEPTS.len().to_string();
  let install = MOBILE_INSTALL.len().to_string();
  let tips = MOBILE_TIPS.len().to_string();
  let total = mob_segment_count().to_string();
  tf(
    "knowledge.mob-readout-strings-sub",
    &[&concepts, &install, &tips, &total],
  )
}

/// 安装图标题行右端：`P1–P4 · C1–C4`（取两套元数据的首尾编号）。
pub(super) fn map_range_text() -> String {
  let p_first = MOB_INSTALL_META[0].no;
  let p_last = MOB_INSTALL_META[MOB_INSTALL_META.len() - 1].no;
  let c_first = MOB_CONCEPT_META[0].no;
  let c_last = MOB_CONCEPT_META[MOB_CONCEPT_META.len() - 1].no;
  format!("{p_first}–{p_last} · {c_first}–{c_last}")
}

/// 安装图的无障碍名：四个工位名与四个概念术语按源顺序填入（中文原文经知识库词典译出）。
pub(super) fn map_aria_text() -> String {
  let bays: Vec<String> = MOBILE_INSTALL
    .iter()
    .map(|&(name, _)| kt_tracked(name))
    .collect();
  let concepts: Vec<String> = MOBILE_CONCEPTS
    .iter()
    .map(|&(term, _)| kt_tracked(term))
    .collect();
  let refs: Vec<&str> = bays
    .iter()
    .chain(concepts.iter())
    .map(String::as_str)
    .collect();
  tf("knowledge.mob-map-aria", &refs)
}

/// 概念落点前段（位置）→ 三语词条键。
pub(super) const STATION_WHERE_ENTRIES: [(&str, &str); 3] = [
  ("车内", "knowledge.mob-station-in-car"),
  ("车头", "knowledge.mob-station-front"),
  ("天线座", "knowledge.mob-station-antenna-base"),
];

/// 概念落点后段（部件）→ 三语词条键。
pub(super) const STATION_AT_ENTRIES: [(&str, &str); 4] = [
  ("主机", "knowledge.mob-station-main"),
  ("电瓶", "knowledge.mob-station-battery"),
  ("点火系统", "knowledge.mob-station-ignition"),
  ("车身", "knowledge.mob-station-body"),
];

/// 概念卡摘词（core 派生中文）→ 三语词条键。
pub(super) const CONCEPT_KEY_ENTRIES: [(&str, &str); 4] = [
  ("VHF/UHF · 25–50W", "knowledge.mob-key-rig"),
  ("避开点烟器限流", "knowledge.mob-key-battery"),
  ("滤波 + 屏蔽", "knowledge.mob-key-ignition"),
  ("改善辐射 · 降低噪声", "knowledge.mob-key-rfground"),
];

/// 工位位置（core 派生中文）→ 三语词条键。
pub(super) const BAY_WHERE_ENTRIES: [(&str, &str); 4] = [
  ("车头 · 电瓶舱", "knowledge.mob-bay-power"),
  ("车顶 · 中央", "knowledge.mob-bay-antenna"),
  ("点火系统 · 馈线", "knowledge.mob-bay-noise"),
  ("天线座 · 车身金属", "knowledge.mob-bay-ground"),
];

/// 工位关键行（core 派生中文）→ 三语词条键。
pub(super) const BAY_KEY_ENTRIES: [(&str, &str); 4] = [
  ("正负极 · 保险丝 · 线径", "knowledge.mob-bay-key-power"),
  ("磁吸 / 夹边 · 车顶中央", "knowledge.mob-bay-key-antenna"),
  ("点火滤波 · 磁环", "knowledge.mob-bay-key-noise"),
  ("可靠连接 · 编织带", "knowledge.mob-bay-key-ground"),
];

/// 工位摘词（core 派生中文）→ 三语词条键；`天线座` 与概念 C4 的落点共用同一词条。
pub(super) const BAY_CHIP_ENTRIES: [(&str, &str); 16] = [
  ("正负极接电瓶", "knowledge.mob-chip-positive-negative"),
  ("保险丝", "knowledge.mob-chip-fuse"),
  ("线径足够粗", "knowledge.mob-chip-wire-gauge"),
  ("减小压降", "knowledge.mob-chip-voltage-drop"),
  ("磁吸", "knowledge.mob-chip-magnetic"),
  ("夹边", "knowledge.mob-chip-lip"),
  ("车顶中央", "knowledge.mob-chip-roof-centre"),
  ("车身地网", "knowledge.mob-chip-body-ground"),
  ("点火滤波", "knowledge.mob-chip-ignition-filter"),
  ("绕磁环", "knowledge.mob-chip-toroid"),
  ("屏蔽层", "knowledge.mob-chip-shield"),
  ("共模电流", "knowledge.mob-chip-common-mode"),
  ("天线座", "knowledge.mob-station-antenna-base"),
  ("车身金属", "knowledge.mob-chip-body-metal"),
  ("可靠连接", "knowledge.mob-chip-reliable-bond"),
  ("接地编织带", "knowledge.mob-chip-ground-braid"),
];

/// 规则短名（core 派生中文）→ 三语词条键；`后缀` 复用既有词条。
pub(super) const TIP_SHORT_ENTRIES: [(&str, &str); 4] = [
  ("驾驶", "knowledge.mob-tip-short-driving"),
  ("起伏", "knowledge.mob-tip-short-flutter"),
  ("禁区", "knowledge.mob-tip-short-off-limits"),
  ("后缀", "radio.suffix"),
];

/// 规则场合前段（时间 / 情境）→ 三语词条键；`呼号` 复用既有词条。
pub(super) const TIP_WHEN_ENTRIES: [(&str, &str); 4] = [
  ("行驶中", "knowledge.mob-scene-driving"),
  ("移动中", "knowledge.mob-scene-moving"),
  ("停车", "knowledge.mob-scene-parked"),
  ("呼号", "log.callsign"),
];

/// 规则场合后段（领域）→ 三语词条键。
pub(super) const TIP_AT_ENTRIES: [(&str, &str); 4] = [
  ("当地法规", "knowledge.mob-scene-local-rules"),
  ("电波传播", "knowledge.mob-scene-propagation"),
  ("危险区域", "knowledge.mob-scene-hazard"),
  ("移动标识", "knowledge.mob-scene-mobile-id"),
];

/// 规则关键行（core 派生中文）→ 三语词条键。
pub(super) const TIP_KEY_ENTRIES: [(&str, &str); 4] = [
  ("安全优先", "knowledge.mob-tip-key-driving"),
  ("多径起伏 · 正常", "knowledge.mob-tip-key-flutter"),
  ("远离易燃环境", "knowledge.mob-tip-key-off-limits"),
  ("/M 陆地 · /MM 海上", "knowledge.mob-tip-key-suffix"),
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

/// 概念落点前段词条键；未知位置回落到第一项。
pub(super) fn station_where_key(value: &str) -> &'static str {
  lookup(&STATION_WHERE_ENTRIES, value, STATION_WHERE_ENTRIES[0].1)
}

/// 概念落点后段词条键；未知部件回落到第一项。
pub(super) fn station_at_key(value: &str) -> &'static str {
  lookup(&STATION_AT_ENTRIES, value, STATION_AT_ENTRIES[0].1)
}

/// 概念卡摘词词条键；未知摘词回落到第一项。
pub(super) fn concept_key_key(value: &str) -> &'static str {
  lookup(&CONCEPT_KEY_ENTRIES, value, CONCEPT_KEY_ENTRIES[0].1)
}

/// 工位位置词条键；未知位置回落到第一项。
pub(super) fn bay_where_key(value: &str) -> &'static str {
  lookup(&BAY_WHERE_ENTRIES, value, BAY_WHERE_ENTRIES[0].1)
}

/// 工位关键行词条键；未知关键行回落到第一项。
pub(super) fn bay_key_key(value: &str) -> &'static str {
  lookup(&BAY_KEY_ENTRIES, value, BAY_KEY_ENTRIES[0].1)
}

/// 工位摘词词条键；未知摘词回落到第一项。
pub(super) fn bay_chip_key(value: &str) -> &'static str {
  lookup(&BAY_CHIP_ENTRIES, value, BAY_CHIP_ENTRIES[0].1)
}

/// 规则短名词条键；未知短名回落到第一项。
pub(super) fn tip_short_key(value: &str) -> &'static str {
  lookup(&TIP_SHORT_ENTRIES, value, TIP_SHORT_ENTRIES[0].1)
}

/// 规则场合前段词条键；未知取值回落到第一项。
pub(super) fn tip_scene_when_key(value: &str) -> &'static str {
  lookup(&TIP_WHEN_ENTRIES, value, TIP_WHEN_ENTRIES[0].1)
}

/// 规则场合后段词条键；未知取值回落到第一项。
pub(super) fn tip_scene_at_key(value: &str) -> &'static str {
  lookup(&TIP_AT_ENTRIES, value, TIP_AT_ENTRIES[0].1)
}

/// 规则关键行词条键；未知关键行回落到第一项。
pub(super) fn tip_key_key(value: &str) -> &'static str {
  lookup(&TIP_KEY_ENTRIES, value, TIP_KEY_ENTRIES[0].1)
}
