//! 页面文案映射：把 core 的呈现元数据与常量接到三语词条，并派生页头计数、面板口径与读数小注。

use ham_web_core::meters::{
  MEASUREMENT_LAB_CHART_CLAMP_SWR, MEASUREMENT_LAB_DEMOS, MEASUREMENT_LAB_DIRECTIVITY_DB,
  MEASUREMENT_LAB_DIRECTIVITY_FLOOR_SWR, MEASUREMENT_LAB_FLOOR_SCALE_SWR,
  MEASUREMENT_LAB_LOSS_DEFAULT_DB, MEASUREMENT_LAB_LOSS_MAX_DB, MEASUREMENT_LAB_LOSS_MIN_DB,
  MEASUREMENT_LAB_LOSS_STEP_DB, MEASUREMENT_LAB_METER_SWR, SOLT_STEP_META, SOLT_STEPS,
  SWR_PITFALLS, measurement_lab_segment_count, measurement_lab_true_swr,
};
use ham_web_core::text::format_ordinal;

use crate::i18n::{decimal_comma, t, tf, tp};

/// 数字按当前语言的小数分隔符格式化（保留一位小数）。
pub(super) fn dec(value: f64) -> String {
  let text = format!("{value:.1}");
  if decimal_comma() {
    text.replace('.', ",")
  } else {
    text
  }
}

/// 驻波读数文案：`3.6 : 1`。
pub(super) fn swr_text(value: f64) -> String {
  format!("{} : 1", dec(value))
}

/// 页头计数：`2 台演示`。
pub(super) fn demo_count_text() -> String {
  let count = MEASUREMENT_LAB_DEMOS;
  tp("knowledge.mlab-count-demos", count, &[&count.to_string()])
}

/// 页头计数：`4 件校准`。
pub(super) fn standard_count_text() -> String {
  let count = SOLT_STEPS.len();
  tp(
    "knowledge.mlab-count-standards",
    count,
    &[&count.to_string()],
  )
}

/// 页头计数：`5 条陷阱`（固定 5 条，译文用扁平复数词形）。
pub(super) fn pitfall_count_text() -> String {
  let count = SWR_PITFALLS.len();
  tf("knowledge.mlab-count-pitfalls", &[&count.to_string()])
}

/// 页头计数：`18 段文字`（复用 `knowledge.wspr-segment-count`）。
pub(super) fn segment_count_text() -> String {
  let count = measurement_lab_segment_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

/// 01 面板口径：`交互演示 A · 表头 3.0 : 1 · 损耗 0.2–3.0 dB`。
pub(super) fn mask_meta_text() -> String {
  let meter = dec(MEASUREMENT_LAB_METER_SWR);
  let min = dec(MEASUREMENT_LAB_LOSS_MIN_DB);
  let max = dec(MEASUREMENT_LAB_LOSS_MAX_DB);
  tf("knowledge.mlab-mask-meta", &[&meter, &min, &max])
}

/// 损耗滑块提示：`拖动 0.2 – 3.0 dB，曲线与读数即时更新；步进 0.1 dB。`
pub(super) fn slider_hint_text() -> String {
  let min = dec(MEASUREMENT_LAB_LOSS_MIN_DB);
  let max = dec(MEASUREMENT_LAB_LOSS_MAX_DB);
  let step = dec(MEASUREMENT_LAB_LOSS_STEP_DB);
  tf("knowledge.mlab-slider-hint", &[&min, &max, &step])
}

/// 三档刻度注记说明：`同一表头 3.0:1 在三个损耗位上的反推值；拖动滑块只改一个损耗值。`
pub(super) fn notch_note_text() -> String {
  tf(
    "knowledge.mlab-notch-note",
    &[&dec(MEASUREMENT_LAB_METER_SWR)],
  )
}

/// 实验台底注：默认态单程损耗 + 不标功率 / 频率 / 电缆型号。
pub(super) fn bench_note_text() -> String {
  tf(
    "knowledge.mlab-bench-note",
    &[&dec(MEASUREMENT_LAB_LOSS_DEFAULT_DB)],
  )
}

/// 实验台无障碍名：默认表头读数与天线端真值。
pub(super) fn bench_aria_text() -> String {
  let meter = dec(MEASUREMENT_LAB_METER_SWR);
  let truth = dec(measurement_lab_true_swr(MEASUREMENT_LAB_LOSS_DEFAULT_DB));
  tf("knowledge.mlab-bench-aria", &[&meter, &truth])
}

/// 掩盖曲线无障碍名：当前损耗与表头 3.0 处的真值。
pub(super) fn chart_aria_text(loss_db: f64) -> String {
  let loss = dec(loss_db);
  let meter = dec(MEASUREMENT_LAB_METER_SWR);
  let truth = dec(measurement_lab_true_swr(loss_db).min(999.0));
  tf("knowledge.mlab-chart-aria", &[&loss, &meter, &truth])
}

/// 掩盖曲线读图注：只表达形态，纵轴截断值由常量派生（整数字面）。
pub(super) fn chart_note_text() -> String {
  let clamp = format!("{:.0}", MEASUREMENT_LAB_CHART_CLAMP_SWR);
  tf("knowledge.mlab-chart-note", &[&clamp])
}

/// 方向性数值文案：`20 dB`（整数）。
pub(super) fn floor_db_text() -> String {
  format!("{:.0} dB", MEASUREMENT_LAB_DIRECTIVITY_DB)
}

/// 方向性下限尺无障碍名：20 dB、1.2 阈值与 1.0–3.0 比例尺。
pub(super) fn floor_aria_text() -> String {
  let db = format!("{:.0}", MEASUREMENT_LAB_DIRECTIVITY_DB);
  let floor = dec(MEASUREMENT_LAB_DIRECTIVITY_FLOOR_SWR);
  let min = dec(MEASUREMENT_LAB_FLOOR_SCALE_SWR[0]);
  let max = dec(MEASUREMENT_LAB_FLOOR_SCALE_SWR[3]);
  tf("knowledge.mlab-floor-aria", &[&db, &floor, &min, &max])
}

/// 方向性下限旗标：`不可信 < 1.2`。
pub(super) fn floor_flag_text() -> String {
  tf(
    "knowledge.mlab-floor-flag",
    &[&dec(MEASUREMENT_LAB_DIRECTIVITY_FLOOR_SWR)],
  )
}

/// 读数带第 1 格小注：`掩盖曲线 / SOLT 分步`。
pub(super) fn readout_demos_sub() -> String {
  t("knowledge.mlab-readout-demos-sub")
}

/// 读数带第 2 格小注：四个标准件短名（`短路 / 开路 / 负载 / 直通`）。
pub(super) fn readout_standards_sub() -> String {
  SOLT_STEP_META
    .iter()
    .map(|meta| t(solt_word_key(meta.glyph)))
    .collect::<Vec<_>>()
    .join(" / ")
}

/// 读数带第 3 格小注：`驻波 / 功率 / 场强`。
pub(super) fn readout_pitfalls_sub() -> String {
  t("knowledge.mlab-readout-pitfalls-sub")
}

/// 读数带第 4 格小注：`4 步 × 2 + 5 条 × 2`。
pub(super) fn readout_strings_sub() -> String {
  let steps = SOLT_STEPS.len();
  let pitfalls = SWR_PITFALLS.len();
  tf(
    "knowledge.mlab-readout-strings-sub",
    &[&steps.to_string(), &pitfalls.to_string()],
  )
}

/// SOLT 四件套短名（按 `SoltStepMeta::glyph`；复用既有短词条）。
pub(super) fn solt_word_key(glyph: &str) -> &'static str {
  match glyph {
    "short" => "tools.stub-match-short",
    "open" => "tools.stub-match-open",
    "load" => "knowledge.vna-solt-load",
    "thru" => "knowledge.vna-solt-thru",
    other => {
      debug_assert!(false, "unknown SOLT glyph: {other}");
      "knowledge.vna-solt-thru"
    }
  }
}

/// SOLT 当前步的读法键词条（按 `SoltStepMeta::glyph`）。
pub(super) fn solt_step_key_key(glyph: &str) -> &'static str {
  match glyph {
    "short" => "knowledge.mlab-step-key-short",
    "open" => "knowledge.mlab-step-key-open",
    "load" => "knowledge.mlab-step-key-load",
    "thru" => "knowledge.mlab-step-key-thru",
    other => {
      debug_assert!(false, "unknown SOLT glyph: {other}");
      "knowledge.mlab-step-key-thru"
    }
  }
}

/// 陷阱分类词条（按 `SwrPitfallMeta::tag`；能复用的词条复用，避免中文释义重复）。
pub(super) fn pitfall_tag_key(tag: &str) -> &'static str {
  match tag {
    "匹配" => "morse.match-label",
    "馈线" => "knowledge.fl-chain-feedline",
    "方向性" => "knowledge.mlab-tag-directivity",
    "功率" => "contest.power",
    "场强" => "knowledge.mlab-tag-field",
    other => {
      debug_assert!(false, "unknown pitfall tag: {other}");
      "knowledge.mlab-tag-field"
    }
  }
}

/// 02 面板口径：`交互演示 B · 4 件套 · 当前 01 / 04`。
pub(super) fn solt_meta_text(step: usize) -> String {
  let total = SOLT_STEPS.len();
  let current = step.min(total.saturating_sub(1));
  let total_text = format!("{total:02}");
  tf(
    "knowledge.mlab-solt-meta",
    &[&total.to_string(), &format_ordinal(current), &total_text],
  )
}

/// 02 循环提示：`下一步按 S → O → L → T 循环`。
pub(super) fn solt_loop_text() -> String {
  let letters = SOLT_STEP_META
    .iter()
    .map(|meta| meta.letter)
    .collect::<Vec<_>>()
    .join(" → ");
  tf("knowledge.mlab-solt-loop", &[&letters])
}

/// 03 面板口径：`5 条`（复用 `exam.formula-item-count`）。
pub(super) fn trap_meta_text() -> String {
  let count = SWR_PITFALLS.len();
  tp("exam.formula-item-count", count, &[&count.to_string()])
}

/// 陷阱列表无障碍名：`读数陷阱 5 条`（固定 5 条，译文用扁平复数词形）。
pub(super) fn traps_aria_text() -> String {
  let count = SWR_PITFALLS.len();
  tf("knowledge.mlab-traps-aria", &[&count.to_string()])
}
