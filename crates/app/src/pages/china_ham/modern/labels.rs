//! 页面文案与派生读数：把 core 的计数、频段端点与信标偏移接到三语词条与本地数字格式。
//!
//! 所有计数由源表长度派生（`CHINA_HAM_CONCEPTS` / `XW2_TRANSPONDERS` / `PMR_VS_HAM` /
//! `CHINA_HAM_TIPS`），频段端点、`−15 kHz` 偏移与业余段内位置来自
//! `ham_web_core::china_ham` 的派生函数；西语界面的小数分隔符按 `decimal_comma()`
//! 换成逗号，与译文正文一致（CSS 用的百分比仍保留小数点）。

use ham_web_core::china_ham::{
  CHINA_HAM_CONCEPTS, CHINA_HAM_TIPS, CHM_CONCEPT_META, PMR_VS_HAM, XW2_TRANSPONDERS,
  ham_band_range, pmr_band_range, pmr_channel_count, split_frequency, xw2_downlink_range,
  xw2_uplink_range,
};

use crate::i18n::{decimal_comma, tf, tp};

/// 要点扫读标签对应的词条键（顺序同 `CHINA_HAM_TIPS` / `CHM_TIP_META`）；
/// `时效` 与 `干扰` 复用既有词条。
pub(super) const TIP_TAG_KEYS: [&str; 4] = [
  "knowledge.lor-tip-tag-currency",
  "knowledge.chm-tag-cross",
  "knowledge.chm-tag-swap",
  "knowledge.anz-tag-noise",
];

/// 02 制式条的 5 枚短标签（`反相` 复用既有词条，`CW 信标` 复用旧页表头词条）。
pub(super) const MODE_CHIP_KEYS: [&str; 5] = [
  "knowledge.chm-mode-uv",
  "radio.linear-inverting",
  "knowledge.chm-mode-bandwidth",
  "knowledge.chm-mode-ssb-cw",
  "knowledge.china-ham-beacon",
];

/// 页头计数 1：`4 概念`（复用既有「{} 概念」词条）。
pub(super) fn count_concepts_text() -> String {
  let count = CHINA_HAM_CONCEPTS.len();
  tp("knowledge.mdm-concept-count", count, &[&count.to_string()])
}

/// 页头计数 2：`6 转发器`。
pub(super) fn count_transponders_text() -> String {
  let count = XW2_TRANSPONDERS.len();
  tp(
    "knowledge.chm-count-transponders",
    count,
    &[&count.to_string()],
  )
}

/// 页头计数 3：`6 维对比`。
pub(super) fn count_aspects_text() -> String {
  let count = PMR_VS_HAM.len();
  tp("knowledge.chm-count-aspects", count, &[&count.to_string()])
}

/// 页头计数 4：`4 要点`（复用既有「{} 要点」词条）。
pub(super) fn count_tips_text() -> String {
  let count = CHINA_HAM_TIPS.len();
  tp("knowledge.lc-tip-count", count, &[&count.to_string()])
}

/// 页头范围说明：`XW-2` 的颗数由源表长度派生。
pub(super) fn scope_text() -> String {
  let count = XW2_TRANSPONDERS.len();
  tp("knowledge.chm-scope", count, &[&count.to_string()])
}

/// 01 面板口径：`4 条 · A 太空段 2 + B 地面段 2`。
pub(super) fn concepts_meta_text() -> String {
  let total = CHINA_HAM_CONCEPTS.len();
  let space = CHM_CONCEPT_META
    .iter()
    .filter(|meta| meta.segment == "space")
    .count();
  let ground = total - space;
  tf(
    "knowledge.chm-concepts-meta",
    &[&total.to_string(), &space.to_string(), &ground.to_string()],
  )
}

/// 概念段轨条数：`2 条`（复用既有「{} 条」词条）。
pub(super) fn segment_count_text(count: usize) -> String {
  tp("exam.formula-item-count", count, &[&count.to_string()])
}

/// 02 面板口径：`6 星 × 4 字段 · 发射设计值`。
pub(super) fn xw2_meta_text() -> String {
  let count = XW2_TRANSPONDERS.len();
  tp("knowledge.chm-xw2-meta", count, &[&count.to_string()])
}

/// 03 面板口径：`6 维对比 · 2 种身份`。
pub(super) fn pair_meta_text() -> String {
  let count = PMR_VS_HAM.len();
  tp("knowledge.chm-pair-meta", count, &[&count.to_string()])
}

/// 频段梯第 1 行的右侧短标签：`6 星`。
pub(super) fn band_down_tag_text() -> String {
  let count = XW2_TRANSPONDERS.len();
  tp("knowledge.chm-band-down-tag", count, &[&count.to_string()])
}

/// 频段梯第 2 行的右侧短标签：`20 信道`。
pub(super) fn band_pmr_tag_text() -> String {
  let count = pmr_channel_count();
  tp("knowledge.chm-band-pmr-tag", count, &[&count.to_string()])
}

/// 频段梯第 3 行的子行：`含 435.040–435.340 卫星上行`。
pub(super) fn band_ham_meta_text() -> String {
  let (up_start, up_end) = xw2_uplink_range();
  tf(
    "knowledge.chm-band-ham-meta",
    &[&pair_range(&up_start, &up_end)],
  )
}

/// 频段归属梯的完整读法（`role="img"` 的 aria-label，八段频点由 core 派生）。
pub(super) fn band_aria_text() -> String {
  let (down_start, down_end) = xw2_downlink_range();
  let (pmr_start, pmr_end) = pmr_band_range();
  let (ham_start, ham_end) = ham_band_range();
  let (up_start, up_end) = xw2_uplink_range();
  let numbers = [
    localize_number(&down_start),
    localize_number(&down_end),
    localize_number(pmr_start),
    localize_number(pmr_end),
    localize_number(ham_start),
    localize_number(ham_end),
    localize_number(&up_start),
    localize_number(&up_end),
  ];
  let args: Vec<&str> = numbers.iter().map(String::as_str).collect();
  tf("knowledge.chm-band-aria", &args)
}

/// 数值里的十进制小数点按当前语言换分隔符（西语用逗号；与知识库译文一致）。
pub(super) fn localize_number(text: &str) -> String {
  if decimal_comma() {
    text.replace('.', ",")
  } else {
    text.to_owned()
  }
}

/// 两个端点拼成范围（`145.675–145.990`），端点按当前语言换小数点。
pub(super) fn pair_range(start: &str, end: &str) -> String {
  format!("{}–{}", localize_number(start), localize_number(end))
}

/// 频率范围文本：`145.675–145.990`。
pub(super) fn range_text(range: (String, String)) -> String {
  pair_range(&range.0, &range.1)
}

/// 频率单元格的数值部分：拆出 `MHz` 前段并换小数点（单位在模板里单独排版）。
pub(super) fn freq_value(raw: &str) -> String {
  let (value, _) = split_frequency(raw);
  localize_number(value)
}

/// 频率单元格的单位部分（`MHz`）。
pub(super) fn freq_unit(raw: &str) -> &'static str {
  let (_, unit) = split_frequency(raw);
  if unit.is_empty() { "" } else { "MHz" }
}

/// 信标偏移的可见读数：`−15 kHz`（短横线 U+2212）。
pub(super) fn delta_label(khz: &str) -> String {
  format!("−{khz} kHz")
}

/// 信标偏移的读屏说明：`信标比下行低 15 kHz`。
pub(super) fn delta_sr_text(khz: &str) -> String {
  tf("knowledge.chm-delta-sr", &[khz])
}

/// 409 MHz 信道尺的 aria-label：两端与信道数由 core 派生。
pub(super) fn ch20_aria_text() -> String {
  let (start, end) = pmr_band_range();
  let channels = pmr_channel_count().to_string();
  tf(
    "knowledge.chm-ch20-aria",
    &[&localize_number(start), &localize_number(end), &channels],
  )
}

/// 信道尺中段：`20 信道 · 12.5 kHz`。
pub(super) fn ch20_mid_text() -> String {
  let count = pmr_channel_count();
  tp("knowledge.chm-ch20-mid", count, &[&count.to_string()])
}

/// 公众机卡脚注：信道格只示意个数，功率限值以附件 3 为准。
pub(super) fn pmr_note_text() -> String {
  let count = pmr_channel_count();
  tp("knowledge.chm-pmr-note", count, &[&count.to_string()])
}

/// 频道格最后一格的编号：`CH 20`（由信道数派生）。
pub(super) fn ch_last_label() -> String {
  format!("CH {:02}", pmr_channel_count())
}

/// 业余段条的 aria-label：段端点 + 卫星上行端点。
pub(super) fn ham_aria_text() -> String {
  let (ham_start, ham_end) = ham_band_range();
  let (up_start, up_end) = xw2_uplink_range();
  tf(
    "knowledge.chm-ham-aria",
    &[
      &localize_number(ham_start),
      &localize_number(ham_end),
      &localize_number(&up_start),
      &localize_number(&up_end),
    ],
  )
}

/// 业余段条底行左侧：`435.040–435.340 ↑`。
pub(super) fn ham_foot_text() -> String {
  let (up_start, up_end) = xw2_uplink_range();
  format!("{} ↑", pair_range(&up_start, &up_end))
}

/// 业余手台卡脚注：段内位置按频率等比，只示意位置。
pub(super) fn ham_note_text() -> String {
  let (ham_start, ham_end) = ham_band_range();
  tf(
    "knowledge.chm-ham-note",
    &[&localize_number(ham_start), &localize_number(ham_end)],
  )
}
