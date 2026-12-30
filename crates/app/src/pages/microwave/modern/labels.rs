//! 页面文案映射：把 core 的波段摘词 / 概念摘词 / 要点标题与摘词接到三语词条，
//! 并派生页头计数、面板口径、频率尺读数与读数小注。
//!
//! 摘词、摘词标题与短名在 core 里以中文派生值保存；这里的映射表把它们一一对到词条
//! （能复用既有词条的复用），单测保证 core 的每条值都在表里登记、中文词条与 core 值逐字一致。

use ham_web_core::microwave::{
  MICROWAVE_BANDS, MICROWAVE_CONCEPTS, MICROWAVE_TIPS, MW_AXIS_MAX, MW_AXIS_MIN, MW_BAND_META,
  mw_band_center_ghz, mw_segment_count,
};

use crate::i18n::{t, tf, tp};

/// 页头计数 1：`3 个波段`。
pub(super) fn band_count_text() -> String {
  let count = MICROWAVE_BANDS.len();
  tp("knowledge.rt-band-count", count, &[&count.to_string()])
}

/// 页头计数 2：`3 个核心概念`（复用 `/transceiver` 的计数词条）。
pub(super) fn concept_count_text() -> String {
  let count = MICROWAVE_CONCEPTS.len();
  tp("knowledge.trx-count-concepts", count, &[&count.to_string()])
}

/// 页头计数 3：`3 条操作要点`。
pub(super) fn tip_count_text() -> String {
  let count = MICROWAVE_TIPS.len();
  tp("knowledge.atv-op-tip-count", count, &[&count.to_string()])
}

/// 页头计数 4：`18 段文字`（复用 `knowledge.wspr-segment-count`）。
pub(super) fn segment_count_text() -> String {
  let count = mw_segment_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

/// 导语：把三段波长短名按源顺序填进括号（`3cm / 1.2cm / 6mm`）。
pub(super) fn intro_text() -> String {
  let waves: Vec<&str> = MW_BAND_META.iter().map(|meta| meta.wave).collect();
  tf("knowledge.mw-intro", &waves)
}

/// 01 面板口径：`微波频段 · 3 段 · 波长 → 频率 → 用法`。
pub(super) fn bands_meta_text() -> String {
  let count = MICROWAVE_BANDS.len();
  tp("knowledge.mw-bands-meta", count, &[&count.to_string()])
}

/// 01 面板说明：起止波长短名与三段的整数中心频率都从 core 元数据派生。
pub(super) fn bands_intro_text() -> String {
  let first = MW_BAND_META[0].wave;
  let last = MW_BAND_META[MW_BAND_META.len() - 1].wave;
  let centers: Vec<String> = MW_BAND_META
    .iter()
    .map(|meta| mw_band_center_ghz(meta).to_string())
    .collect();
  tf(
    "knowledge.mw-bands-intro",
    &[first, last, &centers[0], &centers[1], &centers[2]],
  )
}

/// 频率尺右端读数：`8–52 GHz · 线性刻度 · 示意`（起止频率取 core 常量）。
pub(super) fn axis_range_text() -> String {
  tf(
    "knowledge.mw-axis-range",
    &[&ghz_text(MW_AXIS_MIN), &ghz_text(MW_AXIS_MAX)],
  )
}

/// 频率尺的无障碍名：三段波长短名与约数中心频率按源顺序填入。
pub(super) fn axis_aria_text() -> String {
  let mut args: Vec<String> = Vec::with_capacity(MW_BAND_META.len() * 2);
  for meta in MW_BAND_META {
    args.push(meta.wave.to_owned());
    args.push(mw_band_center_ghz(&meta).to_string());
  }
  let refs: Vec<&str> = args.iter().map(String::as_str).collect();
  tf("knowledge.mw-axis-aria", &refs)
}

/// 02 面板口径：`核心概念 · 3 条 · 抛物面 → 波导 → 对准`。
pub(super) fn chain_meta_text() -> String {
  let count = MICROWAVE_CONCEPTS.len();
  tp("knowledge.mw-chain-meta", count, &[&count.to_string()])
}

/// 03 面板口径：`操作要点 · 3 条 · 顺序 / 口径 / 边界`。
pub(super) fn tips_meta_text() -> String {
  let count = MICROWAVE_TIPS.len();
  tp("knowledge.mw-tips-meta", count, &[&count.to_string()])
}

/// 读数小注 1：三段波长短名按源顺序用 ` / ` 连起来（`3cm / 1.2cm / 6mm`）。
pub(super) fn readout_bands_sub() -> String {
  MW_BAND_META
    .iter()
    .map(|meta| meta.wave)
    .collect::<Vec<_>>()
    .join(" / ")
}

/// 读数小注 2：`抛物面 / 波导 / 对准`。
pub(super) fn readout_concepts_sub() -> String {
  t("knowledge.mw-readout-concepts-sub")
}

/// 读数小注 3：`对准 / 口径 / 功率`。
pub(super) fn readout_tips_sub() -> String {
  t("knowledge.mw-readout-tips-sub")
}

/// 读数小注 4：`9 + 6 + 3 = 18`（各段字段数与合计都由源表长度派生）。
pub(super) fn readout_strings_sub() -> String {
  let bands = (MICROWAVE_BANDS.len() * 3).to_string();
  let concepts = (MICROWAVE_CONCEPTS.len() * 2).to_string();
  let tips = MICROWAVE_TIPS.len().to_string();
  let total = mw_segment_count().to_string();
  tf(
    "knowledge.mw-readout-strings-sub",
    &[&bands, &concepts, &tips, &total],
  )
}

/// 频率读数里的整数 GHz：`8.0` → `8`，`52.0` → `52`。
fn ghz_text(value: f64) -> String {
  if value.fract() == 0.0 {
    format!("{value:.0}")
  } else {
    format!("{value}")
  }
}

/// 波段摘词（core 派生中文）→ 三语词条键；`比赛` 复用既有词条。
pub(super) const BAND_CHIP_ENTRIES: [(&str, &str); 8] = [
  ("最活跃", "knowledge.mw-chip-most-active"),
  ("抛物面天线为主", "knowledge.mw-chip-dish-main"),
  ("窄波束", "knowledge.mw-chip-narrow-beam"),
  ("点对点", "knowledge.mw-chip-point-to-point"),
  ("比赛", "knowledge.ft8-plate-key-contest"),
  ("毫米波", "knowledge.mw-chip-mmwave"),
  ("带宽大", "knowledge.mw-chip-wide-band"),
  ("距离受限", "knowledge.mw-chip-range-limited"),
];

/// 概念卡摘词（core 派生中文）→ 三语词条键。
pub(super) const CONCEPT_KEY_ENTRIES: [(&str, &str); 3] = [
  ("高增益 · 窄波束", "knowledge.mw-key-dish"),
  ("损耗大 · 代替同轴电缆", "knowledge.mw-key-waveguide"),
  ("信标 · 功率计", "knowledge.mw-key-aim"),
];

/// 要点卡摘词标题（core 派生中文）→ 三语词条键。
pub(super) const TIP_TITLE_ENTRIES: [(&str, &str); 3] = [
  ("先对准再发射", "knowledge.mw-tip-title-aim"),
  ("短距小口径 · 长距大口径", "knowledge.mw-tip-title-aperture"),
  ("本地实验 · 注意功率与安全", "knowledge.mw-tip-title-safety"),
];

/// 要点卡摘词（core 派生中文）→ 三语词条键；`先对准再发射` 复用要点标题词条。
pub(super) const TIP_KEY_ENTRIES: [(&str, &str); 8] = [
  ("信标", "knowledge.mw-chip-beacon"),
  ("场强仪", "knowledge.mw-chip-field-strength"),
  ("先对准再发射", "knowledge.mw-tip-title-aim"),
  ("数十 km", "knowledge.mw-chip-tens-km"),
  ("小型抛物面", "knowledge.mw-chip-small-dish"),
  ("更大口径", "knowledge.mw-chip-larger-aperture"),
  ("本地竞赛与实验", "knowledge.mw-chip-local-contest"),
  ("功率与安全", "knowledge.mw-chip-power-safety"),
];

/// 波段摘词词条键；未知摘词回落到第一枚。
pub(super) fn band_chip_key(chip: &str) -> &'static str {
  BAND_CHIP_ENTRIES
    .iter()
    .find_map(|(name, entry)| (*name == chip).then_some(*entry))
    .unwrap_or("knowledge.mw-chip-most-active")
}

/// 概念卡摘词词条键；未知摘词回落到第一条。
pub(super) fn concept_key_key(key: &str) -> &'static str {
  CONCEPT_KEY_ENTRIES
    .iter()
    .find_map(|(name, entry)| (*name == key).then_some(*entry))
    .unwrap_or("knowledge.mw-key-dish")
}

/// 要点卡标题词条键；未知标题回落到第一条。
pub(super) fn tip_title_key(title: &str) -> &'static str {
  TIP_TITLE_ENTRIES
    .iter()
    .find_map(|(name, entry)| (*name == title).then_some(*entry))
    .unwrap_or("knowledge.mw-tip-title-aim")
}

/// 要点摘词词条键；未知摘词回落到第一枚。
pub(super) fn tip_key_key(key: &str) -> &'static str {
  TIP_KEY_ENTRIES
    .iter()
    .find_map(|(name, entry)| (*name == key).then_some(*entry))
    .unwrap_or("knowledge.mw-chip-beacon")
}
