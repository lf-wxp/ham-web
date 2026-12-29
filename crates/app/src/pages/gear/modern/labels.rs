//! 现代风选机决策台的文案派生：页头计数、面板口径、读数小注、雷达 / 表格无障碍名
//! 与字段徽标。所有数量都由 `ham_web_core` 的常量或数组长度派生，不写死数字。

use ham_web_core::gear::{GEAR_TIPS, MAX_COMPARE, category_counts, gear_counts};
use ham_web_core::gear_score::{Axis, Preset};
use ham_web_core::gear_user::UserField;

use super::super::shared::{axis_short, preset_label};
use crate::i18n::{t, tf, tp};

/// 页头计数 1：`23 台机型`。
pub(super) fn model_count_text() -> String {
  let n = gear_counts().models;
  tp("knowledge.gear-count-models", n, &[&n.to_string()])
}

/// 页头计数 2：`6 个类别`。
pub(super) fn category_count_text() -> String {
  let n = gear_counts().categories;
  tf("knowledge.gear-count-categories", &[&n.to_string()])
}

/// 页头计数 3：`8 条按用途推荐`。
pub(super) fn picks_count_text() -> String {
  let n = gear_counts().picks;
  tf("knowledge.gear-count-picks", &[&n.to_string()])
}

/// 页头计数 4：`8 台有接收机实测`。
pub(super) fn rx_count_text() -> String {
  let n = gear_counts().rx;
  tf("knowledge.gear-count-rx", &[&n.to_string()])
}

/// 页头计数 5：`4 台并排`。
pub(super) fn compare_count_text() -> String {
  tf("knowledge.gear-count-compare", &[&MAX_COMPARE.to_string()])
}

/// 页头导语：三类数据的口径说明。
pub(super) fn intro_text() -> String {
  t("knowledge.gear-intro")
}

/// 页头范围说明。
pub(super) fn scope_text() -> String {
  t("knowledge.gear-scope")
}

/// 机型矩阵右上角：`23 台 · 6 类`。
pub(super) fn matrix_meta_text() -> String {
  let counts = gear_counts();
  tf(
    "knowledge.gear-matrix-meta",
    &[&counts.models.to_string(), &counts.categories.to_string()],
  )
}

/// 机型矩阵的无障碍名：`机型矩阵：6 类 23 台机型`。
pub(super) fn matrix_aria_text() -> String {
  let counts = gear_counts();
  tf(
    "knowledge.gear-matrix-aria",
    &[&counts.categories.to_string(), &counts.models.to_string()],
  )
}

/// 机型矩阵底注：`圆点 = 原表有接收机实测（8 台），不标价格与具体读数。`
pub(super) fn matrix_note_text() -> String {
  let rx = gear_counts().rx.to_string();
  tf("knowledge.gear-matrix-note", &[&rx])
}

/// 机型槽的悬停说明：`Icom IC-7300 · 原表有接收机实测` / `· 原表未收录`。
pub(super) fn matrix_slot_title(gear: &ham_web_core::gear::Gear) -> String {
  let state = if ham_web_core::gear_rx::for_gear(gear.id).is_some() {
    t("knowledge.gear-matrix-rx")
  } else {
    t("knowledge.gear-matrix-norx")
  };
  format!("{} · {state}", super::full_name(gear))
}

/// 读数 1 小注：`6 类 · 5 / 4 / 5 / 3 / 3 / 3`。
pub(super) fn readout_models_sub() -> String {
  let counts = category_counts();
  let per: Vec<String> = counts.iter().map(|(_, n)| n.to_string()).collect();
  tf(
    "knowledge.gear-readout-models-sub",
    &[&counts.len().to_string(), &per.join(" / ")],
  )
}

/// 读数 2 小注：`用途 → 机型 → 理由`。
pub(super) fn readout_picks_sub() -> String {
  t("knowledge.gear-readout-picks-sub")
}

/// 读数 3 小注：`仅 HF / 便携 · 原表 8 台`。
pub(super) fn readout_rx_sub() -> String {
  let rx = gear_counts().rx.to_string();
  tf("knowledge.gear-readout-rx-sub", &[&rx])
}

/// 读数 4 小注：`4 条实线 + 我的实测虚线`。
pub(super) fn readout_limit_sub() -> String {
  tf(
    "knowledge.gear-readout-limit-sub",
    &[&MAX_COMPARE.to_string()],
  )
}

/// 01 面板口径：`8 条 · 用途 → 机型 → 理由`。
pub(super) fn picks_meta_text() -> String {
  let picks = gear_counts().picks.to_string();
  tf("knowledge.gear-picks-meta", &[&picks])
}

/// 01 面板说明：起点数由推荐条数派生。
pub(super) fn picks_intro_text() -> String {
  let picks = gear_counts().picks.to_string();
  tf("knowledge.gear-picks-intro", &[&picks])
}

/// 用途卡右上计数：`3 台机型`（单台也带名词，避免英 / 西语单复数出错）。
pub(super) fn pick_count_text(count: usize) -> String {
  tp("knowledge.gear-count-models", count, &[&count.to_string()])
}

/// 02 面板口径：`6 类 · 最多 4 台 · 4 个用途预设`。
pub(super) fn select_meta_text() -> String {
  let counts = gear_counts();
  tf(
    "knowledge.gear-select-meta",
    &[
      &counts.categories.to_string(),
      &MAX_COMPARE.to_string(),
      &ham_web_core::gear_score::PRESETS.len().to_string(),
    ],
  )
}

/// 02 面板说明：并排上限由核心常量派生。
pub(super) fn select_intro_text() -> String {
  tf("knowledge.gear-select-intro", &[&MAX_COMPARE.to_string()])
}

/// A 步骤口径：`6 类 · 互斥`。
pub(super) fn step_category_meta_text() -> String {
  let n = gear_counts().categories.to_string();
  tf("knowledge.gear-step-category-meta", &[&n])
}

/// B 步骤口径：`HF / 全段收发信机 · 已选 3 / 4`。
pub(super) fn step_models_meta_text(category: &str, selected: usize) -> String {
  let name = super::super::shared::category_label(category);
  tf(
    "knowledge.gear-step-models-meta",
    &[&name, &selected.to_string(), &MAX_COMPARE.to_string()],
  )
}

/// C 步骤口径：`追稀有台 · 权重和 = 1 · 6 轴`。
pub(super) fn step_presets_meta_text(preset: &Preset) -> String {
  let name = preset_label(preset);
  let axes = preset.axes().len().to_string();
  tf("knowledge.gear-step-presets-meta", &[&name, &axes])
}

/// 预设卡右侧：`6 轴`。
pub(super) fn preset_axes_text(count: usize) -> String {
  tf("knowledge.gear-preset-axes", &[&count.to_string()])
}

/// 权重条的无障碍名：`按用途权重：追稀有台`。
pub(super) fn weights_aria_text(preset: &Preset) -> String {
  let name = preset_label(preset);
  tf("knowledge.gear-weights-aria", &[&name])
}

/// 机型按钮里读屏才念的状态：`已选第 1 台` / `未选`。
pub(super) fn model_state_text(position: Option<usize>) -> String {
  match position {
    Some(at) => tf(
      "knowledge.gear-model-state-selected",
      &[&(at + 1).to_string()],
    ),
    None => t("knowledge.gear-model-state-unselected"),
  }
}

/// 03 面板口径：`3 台 · 追稀有台 · 实线 = 库 / 原表`。
pub(super) fn compare_meta_text(models: usize, preset: &Preset) -> String {
  let name = preset_label(preset);
  tf("knowledge.gear-compare-meta", &[&models.to_string(), &name])
}

/// 标尺数字：整数、负数用排版减号 `−`。
fn scale_number(v: f64) -> String {
  format!("{v:.0}").replace('-', "−")
}

/// 03 面板说明：六轴标尺区间全部取自 `Axis::range()`。
pub(super) fn compare_intro_text() -> String {
  let (n0, n1) = Axis::ImdNarrow.range();
  let (f0, f1) = Axis::NoiseFloor.range();
  let (p0, p1) = Axis::Power.range();
  let (t0, t1) = Axis::TopBand.range();
  let (m0, m1) = Axis::Modes.range();
  let nums = [
    scale_number(n0),
    scale_number(n1),
    scale_number(f0),
    scale_number(f1),
    scale_number(p0),
    scale_number(p1),
    scale_number(t0),
    scale_number(t1),
    scale_number(m0),
    scale_number(m1),
  ];
  let args: Vec<&str> = nums.iter().map(String::as_str).collect();
  tf("knowledge.gear-compare-intro", &args)
}

/// 雷达图的无障碍名：`六轴雷达图：<机型…>；轴为 <轴…>。`
pub(super) fn radar_aria_text(models: &[&ham_web_core::gear::Gear], axes: &[Axis]) -> String {
  let names: Vec<String> = models.iter().map(|g| super::full_name(g)).collect();
  let axis_names: Vec<String> = axes
    .iter()
    .map(|a| super::super::shared::axis_label(*a))
    .collect();
  tf(
    "knowledge.gear-radar-aria",
    &[&names.join(" / "), &axis_names.join(" / ")],
  )
}

/// 得分行「缺：…」：一条不缺写「缺：无」，否则列短名。
pub(super) fn score_missing_text(missing: &[Axis]) -> String {
  if missing.is_empty() {
    return t("knowledge.gear-score-nomissing");
  }
  let list = missing
    .iter()
    .map(|a| axis_short(*a))
    .collect::<Vec<_>>()
    .join(" · ");
  tf("knowledge.score-missing", &[&list])
}

/// 得分行右侧：`4 轴计入`。
pub(super) fn score_used_text(count: usize) -> String {
  tp("knowledge.gear-score-used", count, &[&count.to_string()])
}

/// 表格窄屏提示：`窄屏时表格在自身框内横向滚动；首列固定，3 台逐列对照。`
pub(super) fn table_hint_text(models: usize) -> String {
  tf("knowledge.gear-table-hint", &[&models.to_string()])
}

/// 04 面板口径：`4 项 × 3 台 · 只存本机`；还没选机型（0 台）时去掉台数：`4 项 · 只存本机`。
pub(super) fn measure_meta_text(models: usize) -> String {
  let fields = UserField::ALL.len().to_string();
  if models == 0 {
    return tf("knowledge.gear-measure-meta-empty", &[&fields]);
  }
  tf(
    "knowledge.gear-measure-meta",
    &[&fields, &models.to_string()],
  )
}

/// 04 面板说明：本地实测值的口径。
pub(super) fn measure_intro_text() -> String {
  t("knowledge.gear-measure-intro")
}

/// 台账字段徽标：有基准标「叠加」，否则「仅记录」。
pub(super) fn field_badge_text(field: UserField) -> String {
  if field.has_baseline {
    t("knowledge.gear-badge-baseline")
  } else {
    t("knowledge.gear-badge-record")
  }
}

/// 台账字段的完整无障碍名：`Icom IC-7300 2 kHz 间隔动态范围（RMDR）`。
pub(super) fn field_aria_text(gear: &ham_web_core::gear::Gear, field: UserField) -> String {
  format!(
    "{} {}",
    super::full_name(gear),
    super::super::shared::field_label(field)
  )
}

/// 05 面板口径：`6 条`（复用既有计数词条）。
pub(super) fn after_meta_text() -> String {
  let n = GEAR_TIPS.len();
  tp("exam.formula-item-count", n, &[&n.to_string()])
}
