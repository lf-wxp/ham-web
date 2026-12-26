//! 页面文案：计数、口径、KEY 摘录、图形数值格式与词条键。
//!
//! 计数与数值全部由 `ham_web_core::antenna_topics` 的集合长度与派生函数给出；
//! 正文原文仍走知识库词典（`kt_tracked`）。模板 id 与公式符号不翻译。

use ham_web_core::antenna_topics::{
  ATP_DROOP_ROWS, ATP_EFFICIENCY_ROWS, ATP_GAIN_OFFSET_DB, ATP_LPDA_SIGMA, ATP_LPDA_SIGMA_SMALL,
  ATP_LPDA_TAU, ATP_LPDA_WEDGE_ELEMENTS, ATP_MODEL_TEMPLATE, ATP_TOPICS, AtpEfficiencyRow,
  AtpGainMark, AtpGainPower, AtpReflectionRow, AtpTopic, atp_concept_count, atp_efficiency_db,
  atp_efficiency_percent, atp_gain_dbi, atp_gain_fill, atp_lpda_readout, atp_lpda_small_readout,
  atp_model_line_count, atp_model_name, atp_model_wire_count, atp_reflection_bar,
  atp_section_concept_counts, atp_section_tip_counts, atp_segment_count, atp_tip_count,
  atp_topic_count,
};

use crate::i18n::{t, tf, tp};

/// 页头计数：`4 专题`。
pub(super) fn topic_count_text() -> String {
  let count = atp_topic_count();
  tp("knowledge.atp-topic-count", count, &[&count.to_string()])
}

/// 页头计数：`30 概念`。
pub(super) fn concept_count_text() -> String {
  let count = atp_concept_count();
  tp("knowledge.mdm-concept-count", count, &[&count.to_string()])
}

/// 页头计数：`14 要点`。
pub(super) fn tip_count_text() -> String {
  let count = atp_tip_count();
  tp("knowledge.lc-tip-count", count, &[&count.to_string()])
}

/// 页头计数：`74 段文字`。
pub(super) fn segment_count_text() -> String {
  let count = atp_segment_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

/// 可载入模型数：模板在求解器里登记时记 1，否则 0。
pub(super) fn model_count() -> usize {
  usize::from(atp_model_name().is_some())
}

fn join_slash(numbers: &[usize]) -> String {
  numbers
    .iter()
    .map(usize::to_string)
    .collect::<Vec<_>>()
    .join(" / ")
}

/// 读数带第 1 格小注：`8 / 6 / 7 / 9 · 按专题`。
pub(super) fn readout_concepts_sub_text() -> String {
  let counts = join_slash(&atp_section_concept_counts());
  tf("knowledge.atp-readout-order-sub", &[&counts])
}

/// 读数带第 2 格小注：`4 / 4 / 3 / 3 · 按专题`。
pub(super) fn readout_tips_sub_text() -> String {
  let counts = join_slash(&atp_section_tip_counts());
  tf("knowledge.atp-readout-order-sub", &[&counts])
}

/// 读数带第 3 格小注：`60 概念字段 + 14 要点`。
pub(super) fn readout_segments_sub_text() -> String {
  let fields = atp_concept_count() * 2;
  let tips = atp_tip_count();
  tf(
    "knowledge.atp-readout-segments-sub",
    &[&fields.to_string(), &tips.to_string()],
  )
}

/// 读数带第 4 格小注：`lpda-14-28mhz · 一次性交接`。
pub(super) fn readout_models_sub_text() -> String {
  tf("knowledge.atp-readout-models-sub", &[ATP_MODEL_TEMPLATE])
}

/// 01 / 02 / 04 面板口径：`8 概念 · 4 要点 · 2 组`。
pub(super) fn panel_meta_text(topic: &'static AtpTopic) -> String {
  let concepts = topic.concepts.len();
  tp(
    "knowledge.atp-panel-meta",
    concepts,
    &[
      &concepts.to_string(),
      &topic.tips.len().to_string(),
      &topic.groups.len().to_string(),
    ],
  )
}

/// 03 面板口径：`7 概念 · 3 要点 · 1 个模型`。
pub(super) fn lpda_meta_text() -> String {
  let Some(topic) = ATP_TOPICS.get(2) else {
    return String::new();
  };
  let concepts = topic.concepts.len();
  tp(
    "knowledge.atp-lpda-meta",
    concepts,
    &[
      &concepts.to_string(),
      &topic.tips.len().to_string(),
      &model_count().to_string(),
    ],
  )
}

/// 一条专题的导语词条键。
pub(super) fn section_lead_key(topic: usize) -> Option<&'static str> {
  match topic {
    0 => Some("knowledge.atp-lead-vertical"),
    1 => Some("knowledge.atp-lead-trap"),
    2 => Some("knowledge.atp-lead-lpda"),
    3 => Some("knowledge.atp-lead-gain"),
    _ => None,
  }
}

/// 一条专题的读图脚注词条键。
pub(super) fn section_foot_key(topic: usize) -> Option<&'static str> {
  match topic {
    0 => Some("knowledge.atp-foot-vertical"),
    1 => Some("knowledge.atp-foot-trap"),
    2 => Some("knowledge.atp-foot-lpda"),
    3 => Some("knowledge.atp-foot-gain"),
    _ => None,
  }
}

/// 一条专题的要点标题词条键（沿用旧页的四个标题）。
pub(super) fn tips_title_key(topic: usize) -> Option<&'static str> {
  match topic {
    0 => Some("knowledge.antenna-topics-vertical-tips"),
    1 => Some("knowledge.antenna-topics-trap-tips"),
    2 => Some("knowledge.antenna-topics-lpda-tips"),
    3 => Some("knowledge.antenna-topics-gain-tips"),
    _ => None,
  }
}

/// 概念组的标题与副行词条键。
#[derive(Clone, Copy)]
pub(super) struct GroupCopy {
  pub label: &'static str,
  pub hint: &'static str,
}

/// 一条专题里一个概念组（A / B / C）的文案键；未登记的组返回 `None`。
pub(super) fn group_copy(topic: usize, group: &str) -> Option<GroupCopy> {
  let (label, hint) = match (topic, group) {
    (0, "A") => (
      "knowledge.atp-group-vertical-a",
      "knowledge.atp-group-vertical-a-hint",
    ),
    (0, "B") => (
      "knowledge.atp-group-vertical-b",
      "knowledge.atp-group-vertical-b-hint",
    ),
    (1, "A") => (
      "knowledge.atp-group-trap-a",
      "knowledge.atp-group-trap-a-hint",
    ),
    (1, "B") => (
      "knowledge.atp-group-trap-b",
      "knowledge.atp-group-trap-b-hint",
    ),
    (2, "A") => (
      "knowledge.atp-group-lpda-a",
      "knowledge.atp-group-lpda-a-hint",
    ),
    (2, "B") => (
      "knowledge.atp-group-lpda-b",
      "knowledge.atp-group-lpda-b-hint",
    ),
    (3, "A") => (
      "knowledge.atp-group-gain-a",
      "knowledge.atp-group-gain-a-hint",
    ),
    (3, "B") => (
      "knowledge.atp-group-gain-b",
      "knowledge.atp-group-gain-b-hint",
    ),
    (3, "C") => (
      "knowledge.atp-group-gain-c",
      "knowledge.atp-group-gain-c-hint",
    ),
    _ => return None,
  };
  Some(GroupCopy { label, hint })
}

/// 30 条概念卡底部的 KEY 摘录词条键（顺序与四条专题的源概念数组一致，不跟展示重排）。
pub(super) const KEY_READS: [&[&str]; 4] = [
  &[
    "knowledge.atp-key-vertical-01",
    "knowledge.atp-key-vertical-02",
    "knowledge.atp-key-vertical-03",
    "knowledge.atp-key-vertical-04",
    "knowledge.atp-key-vertical-05",
    "knowledge.atp-key-vertical-06",
    "knowledge.atp-key-vertical-07",
    "knowledge.atp-key-vertical-08",
  ],
  &[
    "knowledge.atp-key-trap-01",
    "knowledge.atp-key-trap-02",
    "knowledge.atp-key-trap-03",
    "knowledge.atp-key-trap-04",
    "knowledge.atp-key-trap-05",
    "knowledge.atp-key-trap-06",
  ],
  &[
    "knowledge.atp-key-lpda-01",
    "knowledge.atp-key-lpda-02",
    "knowledge.atp-key-lpda-03",
    "knowledge.atp-key-lpda-04",
    "knowledge.atp-key-lpda-05",
    "knowledge.atp-key-lpda-06",
    "knowledge.atp-key-lpda-07",
  ],
  &[
    "knowledge.atp-key-gain-01",
    "knowledge.atp-key-gain-02",
    "knowledge.atp-key-gain-03",
    "knowledge.atp-key-gain-04",
    "knowledge.atp-key-gain-05",
    "knowledge.atp-key-gain-06",
    "knowledge.atp-key-gain-07",
    "knowledge.atp-key-gain-08",
    "knowledge.atp-key-gain-09",
  ],
];

/// 第 `topic` 个专题第 `concept` 条概念的 KEY 词条键。
pub(super) fn key_read_key(topic: usize, concept: usize) -> Option<&'static str> {
  KEY_READS
    .get(topic)
    .and_then(|keys| keys.get(concept))
    .copied()
}

/// 四题索引的名称词条键。
pub(super) fn index_name_key(topic: usize) -> Option<&'static str> {
  match topic {
    0 => Some("knowledge.atp-index-1-name"),
    1 => Some("knowledge.atp-index-2-name"),
    2 => Some("knowledge.atp-index-3-name"),
    3 => Some("knowledge.atp-index-4-name"),
    _ => None,
  }
}

/// 四题索引的范围词条键。
pub(super) fn index_hint_key(topic: usize) -> Option<&'static str> {
  match topic {
    0 => Some("knowledge.atp-index-1-hint"),
    1 => Some("knowledge.atp-index-2-hint"),
    2 => Some("knowledge.atp-index-3-hint"),
    3 => Some("knowledge.atp-index-4-hint"),
    _ => None,
  }
}

/// 四题索引的键读数词条键。
pub(super) fn index_key_key(topic: usize) -> Option<&'static str> {
  match topic {
    0 => Some("knowledge.atp-index-1-key"),
    1 => Some("knowledge.atp-trap-formula"),
    2 => Some("knowledge.atp-index-3-key"),
    3 => Some("knowledge.atp-gain-formula"),
    _ => None,
  }
}

/// 01 效率双读数的顶部读数：`36 + 36 Ω`。
pub(super) fn eff_top_text(row: &AtpEfficiencyRow) -> String {
  format!("{} + {} Ω", row.radiation_ohm, row.ground_loss_ohm)
}

/// 01 效率双读数的百分比读数：`50%`。
pub(super) fn eff_percent_text(row: &AtpEfficiencyRow) -> String {
  format!("{}%", atp_efficiency_percent(row).unwrap_or(0))
}

/// 01 效率双读数第一行脚注：`辐射 36 Ω + 地损 36 Ω`；第二行：`馈点 50 Ω · 驻波比 1.00`。
pub(super) fn eff_foot_text(index: usize) -> String {
  let Some(row) = ATP_EFFICIENCY_ROWS.get(index) else {
    return String::new();
  };
  match index {
    0 => tf(
      "knowledge.atp-eff-foot-1",
      &[
        &row.radiation_ohm.to_string(),
        &row.ground_loss_ohm.to_string(),
      ],
    ),
    _ => tf(
      "knowledge.atp-eff-foot-2",
      &[&(row.radiation_ohm + row.ground_loss_ohm).to_string()],
    ),
  }
}

/// 01 效率双读数的右端读数：第一行 `−3 dB`；第二行 `效率仍只有 72%`。
pub(super) fn eff_em_text(index: usize) -> String {
  let Some(row) = ATP_EFFICIENCY_ROWS.get(index) else {
    return String::new();
  };
  let percent = atp_efficiency_percent(row).unwrap_or(0);
  match index {
    0 => tf(
      "knowledge.atp-eff-em-1",
      &[&format!("{:.0}", atp_efficiency_db(percent).abs().round())],
    ),
    _ => tf("knowledge.atp-eff-em-2", &[&percent.to_string()]),
  }
}

/// 01 下垂地网四行的角度标签词条键。
pub(super) const DROOP_LABEL_KEYS: [&str; 4] = [
  "knowledge.atp-droop-0",
  "knowledge.atp-droop-30",
  "knowledge.atp-droop-45",
  "knowledge.atp-droop-60",
];

/// 01 下垂地网一行的电阻读数：`约 23 Ω`。
pub(super) fn droop_ohm_text(index: usize) -> String {
  let Some(row) = ATP_DROOP_ROWS.get(index) else {
    return String::new();
  };
  tf("knowledge.atp-droop-ohm", &[&row.ohm.to_string()])
}

/// 01 根数尺的第一段：`≥ 90 根`。
pub(super) fn radial_good_text() -> String {
  let good = ham_web_core::antenna_topics::ATP_RADIAL_GOOD;
  tf("knowledge.atp-radial-good", &[&good.to_string()])
}

/// 01 根数尺的第二段：`120 根`。
pub(super) fn radial_best_text() -> String {
  let best = ham_web_core::antenna_topics::ATP_RADIAL_BEST;
  tf("knowledge.atp-radial-best", &[&best.to_string()])
}

/// 01 根数尺的 90 根刻度百分比：`75%`。
pub(super) fn radial_mark_text() -> String {
  format!(
    "{:.0}%",
    ham_web_core::antenna_topics::atp_radial_mark_pct()
  )
}

/// 02 四种做法的名称词条键（顺序与 `ATP_TRAP_CHOICES` 一致）。
pub(super) const CHOICE_NAME_KEYS: [&str; 4] = [
  "knowledge.atp-choice-trap-name",
  "knowledge.atp-choice-fan-name",
  "knowledge.atp-choice-link-name",
  "knowledge.atp-choice-tuner-name",
];

/// 02 四种做法的说明词条键。
pub(super) const CHOICE_TEXT_KEYS: [&str; 4] = [
  "knowledge.atp-choice-trap-text",
  "knowledge.atp-choice-fan-text",
  "knowledge.atp-choice-link-text",
  "knowledge.atp-choice-tuner-text",
];

/// 02 四种做法的脚注词条键。
pub(super) const CHOICE_NOTE_KEYS: [&str; 4] = [
  "knowledge.atp-choice-trap-note",
  "knowledge.atp-choice-fan-note",
  "knowledge.atp-choice-link-note",
  "knowledge.atp-choice-tuner-note",
];

/// 02 替代做法面板口径：`4 种做法`。
pub(super) fn choice_count_text() -> String {
  let count = ham_web_core::antenna_topics::ATP_TRAP_CHOICES.len();
  tp("knowledge.atp-choice-count", count, &[&count.to_string()])
}

/// 03 楔形图题右端：`τ 0.90 · σ 0.16 · 12 根`。
pub(super) fn wedge_meta_text() -> String {
  tf(
    "knowledge.atp-wedge-meta",
    &[
      &format!("{ATP_LPDA_TAU:.2}"),
      &format!("{ATP_LPDA_SIGMA:.2}"),
      &ATP_LPDA_WEDGE_ELEMENTS.to_string(),
    ],
  )
}

/// 03 算例 8 格读数：`(名称, 读数, 小注)`，数值都由 `lpda_design` 派生。
pub(super) fn lpda_cells() -> Vec<(String, String, String)> {
  let (Some(main), Some(small)) = (atp_lpda_readout(), atp_lpda_small_readout()) else {
    return Vec::new();
  };
  vec![
    (
      t("knowledge.atp-lpda-name-cot"),
      format!("{:.2}", main.cot_alpha),
      t("knowledge.atp-lpda-note-cot"),
    ),
    (
      t("knowledge.atp-lpda-name-alpha"),
      format!("{:.1}°", main.half_angle_deg),
      t("knowledge.atp-lpda-note-alpha"),
    ),
    (
      t("knowledge.atp-lpda-name-bar"),
      format!("{:.2}", main.active_bandwidth),
      t("knowledge.atp-lpda-note-bar"),
    ),
    (
      t("knowledge.atp-lpda-name-bs"),
      format!("{:.2}", main.structure_bandwidth),
      t("knowledge.atp-lpda-note-bs"),
    ),
    (
      t("knowledge.atp-lpda-name-n"),
      format!("{:.1} → {}", main.elements_raw, main.elements),
      tf("knowledge.atp-lpda-note-n", &[&main.elements.to_string()]),
    ),
    (
      t("knowledge.atp-lpda-name-longest"),
      format!("{:.1} m", main.longest_m),
      t("knowledge.atp-lpda-note-longest"),
    ),
    (
      t("knowledge.atp-lpda-name-boom"),
      format!("{:.1} m", main.boom_m),
      t("knowledge.atp-lpda-note-boom"),
    ),
    (
      tf(
        "knowledge.atp-lpda-name-sigma",
        &[&format!("{ATP_LPDA_SIGMA_SMALL:.2}")],
      ),
      format!("{:.1} m", small.boom_m),
      t("knowledge.atp-lpda-note-sigma"),
    ),
  ]
}

/// 03 对照算例一行：`σ = 0.05`、`cot α = 2.0`、`臂长缩到 6.4 m`、`N = 9.7，取 10 根`。
pub(super) fn lpda_alt_texts() -> Vec<String> {
  let Some(small) = atp_lpda_small_readout() else {
    return Vec::new();
  };
  vec![
    format!("σ = {ATP_LPDA_SIGMA_SMALL:.2}"),
    tf(
      "knowledge.atp-lpda-alt-cot",
      &[&format!("{:.1}", small.cot_alpha)],
    ),
    tf(
      "knowledge.atp-lpda-alt-boom",
      &[&format!("{:.1} m", small.boom_m)],
    ),
    tf(
      "knowledge.atp-lpda-alt-n",
      &[
        &format!("{:.1}", small.elements_raw),
        &small.elements.to_string(),
      ],
    ),
  ]
}

/// 03 模型条头：`MODEL / lpda-14-28mhz`。
pub(super) fn model_head_text() -> String {
  tf("knowledge.atp-model-head", &[ATP_MODEL_TEMPLATE])
}

/// 03 模型条标签：`12 根 · 11 条交叉线`（计数直接从模板文本数出）。
pub(super) fn model_tag_text() -> String {
  tf(
    "knowledge.atp-model-tag",
    &[
      &atp_model_wire_count().to_string(),
      &atp_model_line_count().to_string(),
    ],
  )
}

/// 03 模型条求解器侧名称（词条与 `nec_templates` 的 name 同源，单测钉住）。
pub(super) fn model_name_text() -> String {
  t("knowledge.atp-model-name")
}

/// 04 双刻度刻度的左侧定位样式：`left:18%`。
pub(super) fn gain_mark_left(mark: &AtpGainMark) -> String {
  format!("left:{:.0}%", mark.left_pct)
}

/// 04 dBd 轨刻度文字：`0` / `6`。
pub(super) fn gain_dbd_tick(mark: &AtpGainMark) -> String {
  format!("{}", mark.dbd)
}

/// 04 dBi 轨刻度文字：`2.15` / `8.15`（`dbd + 2.15`）。
pub(super) fn gain_dbi_tick(mark: &AtpGainMark) -> String {
  format!("{:.2}", atp_gain_dbi(mark.dbd))
}

/// 04 双刻度两轨之间填充带的样式：`left:18%;width:60%`。
pub(super) fn gain_fill_style() -> String {
  let (left, width) = atp_gain_fill();
  format!("left:{left:.0}%;width:{width:.0}%")
}

/// 04 桥句左端的等宽读数：`+2.15 dB`。
pub(super) fn gain_bridge_value() -> String {
  format!("+{ATP_GAIN_OFFSET_DB:.2} dB")
}

/// 04 功率口径的倍率：`6.5×` / `4.0×`。
pub(super) fn gain_power_ratio(power: &AtpGainPower) -> String {
  format!("{:.1}×", power.ratio)
}

/// 04 功率口径的参照读数：`8.15 dBi` / `6 dBd`。
pub(super) fn gain_power_ref(power: &AtpGainPower) -> String {
  if power.is_dbi {
    format!("{:.2} dBi", power.ref_db)
  } else {
    format!("{} dBd", power.ref_db)
  }
}

/// 04 功率口径两格的名称词条键（顺序与 `ATP_GAIN_POWER` 一致）。
pub(super) const GAIN_POWER_LABEL_KEYS: [&str; 2] = [
  "knowledge.atp-gain-power-point",
  "knowledge.atp-gain-power-dipole",
];

/// 04 地面反射条两行的标签词条键（顺序与 `ATP_REFLECTION_ROWS` 一致）。
pub(super) const REFL_LABEL_KEYS: [&str; 2] =
  ["knowledge.atp-refl-ideal", "knowledge.atp-refl-average"];

/// 04 地面反射条的区间读数：`+4.8–6.9 dB` / `+3.2–5.6 dB`。
pub(super) fn reflection_value_text(row: &AtpReflectionRow) -> String {
  tf(
    "knowledge.atp-refl-range",
    &[&format!("{}", row.low_db), &format!("{}", row.high_db)],
  )
}

/// 04 地面反射条的定位样式：`left:68.6%;width:30%`。
pub(super) fn reflection_bar_style(row: &AtpReflectionRow) -> String {
  let (left, width) = atp_reflection_bar(row);
  format!("left:{left};width:{width}")
}

/// 04 地面反射条满刻度文字：`7 dB`。
pub(super) fn reflection_axis_end() -> String {
  format!(
    "{} dB",
    ham_web_core::antenna_topics::ATP_REFLECTION_SCALE_DB
  )
}

/// 04 三张测量卡的英文小标词条键。
pub(super) const METHOD_TAG_KEYS: [&str; 3] = [
  "knowledge.atp-method-a-tag",
  "knowledge.atp-method-b-tag",
  "knowledge.atp-method-c-tag",
];

/// 04 三张测量卡的标题词条键。
pub(super) const METHOD_NAME_KEYS: [&str; 3] = [
  "knowledge.atp-method-a-name",
  "knowledge.atp-method-b-name",
  "knowledge.atp-method-c-name",
];

/// 04 三张测量卡的说明词条键。
pub(super) const METHOD_TEXT_KEYS: [&str; 3] = [
  "knowledge.atp-method-a-text",
  "knowledge.atp-method-b-text",
  "knowledge.atp-method-c-text",
];

/// 04 三张测量卡的色相（顺序与 `METHOD_TAG_KEYS` 一致）。
pub(super) const METHOD_TONES: [&str; 3] = ["green", "blue", "gold"];

/// 04 远场卡的误差来源胶囊词条键。
pub(super) const METHOD_CHIP_KEYS: [&str; 5] = [
  "knowledge.atp-chip-s11",
  "knowledge.atp-chip-feedline",
  "knowledge.atp-chip-pol",
  "knowledge.atp-chip-ground",
  "knowledge.atp-chip-quant",
];
