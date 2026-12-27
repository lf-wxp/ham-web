//! 页面文案：计数、面板口径、词条键与图例；编号、缩写与图形标签不翻译。
//!
//! 计数全部由 `ham_web_core::antenna_modeling` 的数组长度与派生函数给出；
//! 原文经 `kt_tracked` 挂知识库词典，界面文案走 `knowledge.amt-*` 三语词条。

use ham_web_core::antenna_modeling::{
  MODELING_CALC_META, MODELING_PATTERN_META, MODELING_SOFTWARE, MODELING_STEPS, MODELING_TIPS,
  MODELING_TOOLS, ModelingPatternMeta,
};
use ham_web_core::antenna_pattern::PatternKind;

use crate::data::kt_tracked;
use crate::i18n::{t, tf, tp};

/// 4 项读数第 1 格小注：四条软件名（逐条随词典翻译）以 `/` 连接。
pub(super) fn readout_software_sub_text() -> String {
  MODELING_SOFTWARE
    .iter()
    .map(|&(name, _, _)| kt_tracked(name))
    .collect::<Vec<_>>()
    .join(" / ")
}

/// 4 项读数第 2 格小注：`7 方位 + 4 仰角 · 纯示意`。
pub(super) fn readout_patterns_sub_text() -> String {
  tf(
    "knowledge.amt-readout-patterns-sub",
    &[&azimuth_count().to_string(), &elevation_count().to_string()],
  )
}

/// 页头计数：`4 款软件`。
pub(super) fn software_count_text() -> String {
  let count = MODELING_SOFTWARE.len();
  tp(
    "knowledge.amt-phrase-software",
    count,
    &[&count.to_string()],
  )
}

/// 页头计数：`4 步流程`。
pub(super) fn steps_count_text() -> String {
  let count = MODELING_STEPS.len();
  tp("knowledge.amt-phrase-steps", count, &[&count.to_string()])
}

/// 页头计数：`11 型方向图`。
pub(super) fn patterns_count_text() -> String {
  let count = MODELING_PATTERN_META.len();
  tp(
    "knowledge.amt-phrase-patterns",
    count,
    &[&count.to_string()],
  )
}

/// 页头计数：`3 个估算器`。
pub(super) fn calculators_count_text() -> String {
  let count = MODELING_CALC_META.len();
  tp(
    "knowledge.amt-phrase-calculators",
    count,
    &[&count.to_string()],
  )
}

/// 方位角图型数（7）。
pub(super) fn azimuth_count() -> usize {
  MODELING_PATTERN_META
    .iter()
    .filter(|meta| !meta.kind.is_elevation())
    .count()
}

/// 仰角图型数（4）。
pub(super) fn elevation_count() -> usize {
  MODELING_PATTERN_META
    .iter()
    .filter(|meta| meta.kind.is_elevation())
    .count()
}

/// 01 面板口径：`11 型 · 7 方位 + 4 仰角 · 归一化`。
pub(super) fn scope_meta_text() -> String {
  let total = MODELING_PATTERN_META.len();
  let types = tp("knowledge.an-type-count", total, &[&total.to_string()]);
  let azimuth = azimuth_count().to_string();
  let elevation = elevation_count().to_string();
  tf("knowledge.amt-scope-meta", &[&types, &azimuth, &elevation])
}

/// 02 面板口径：`3 个估算器 · 本地公式 · 随输入即时`。
pub(super) fn estimate_meta_text() -> String {
  tf("knowledge.amt-est-meta", &[&calculators_count_text()])
}

/// 页头建模链路口径：`4 步`。
pub(super) fn pipeline_meta_text() -> String {
  let count = MODELING_STEPS.len();
  tp("knowledge.dcm-step-count", count, &[&count.to_string()])
}

/// 方位轨头口径：`7 · 0–360°`。
pub(super) fn rail_az_meta_text() -> String {
  format!("{} · 0–360°", azimuth_count())
}

/// 仰角轨头口径：`4 · 0–90°`。
pub(super) fn rail_el_meta_text() -> String {
  format!("{} · 0–90°", elevation_count())
}

/// 某型方向图的元数据（稳定键与英文小标）。
pub(super) fn pattern_meta(kind: PatternKind) -> &'static ModelingPatternMeta {
  MODELING_PATTERN_META
    .iter()
    .find(|meta| meta.kind == kind)
    .unwrap_or(&MODELING_PATTERN_META[0])
}

/// 某型方向图的稳定键（`dipole-e` 等，供单选值与页面锚点用）。
pub(super) fn pattern_key(kind: PatternKind) -> &'static str {
  pattern_meta(kind).key
}

/// 稳定键反查方向图型式；未知键返回 `None`。
pub(super) fn pattern_by_key(key: &str) -> Option<PatternKind> {
  MODELING_PATTERN_META
    .iter()
    .find(|meta| meta.key == key)
    .map(|meta| meta.kind)
}

/// 当前型式的英文小标（`DIPOLE E` 等，不翻译）。
pub(super) fn pattern_en_text(kind: PatternKind) -> &'static str {
  pattern_meta(kind).en
}

/// 当前型式的平面徽标：`方位角 · 0–360°` / `仰角 · 0–90°`。
pub(super) fn pattern_plane_text(kind: PatternKind) -> String {
  if kind.is_elevation() {
    t("knowledge.amt-plane-el")
  } else {
    t("knowledge.amt-plane-az")
  }
}

/// 某型方向图的一条读法格词条键（`shape` / `peak` / `use` / `note`）。
///
/// 词条键写字面量让 `i18n-check` 静态核对词条存在；数值相同的读法格合并分支共用一条词条，
/// 避免中文释义重复导致反向索引二义。未登记的读法格名返回空串。
pub(super) fn pattern_fact_key(kind: PatternKind, fact: &str) -> &'static str {
  use PatternKind::{
    DeltaLoop, DipoleE, DipoleEl, DipoleH, Loop, SquareLoop, Vertical, VerticalGP, Yagi, Yagi2,
    Yagi4,
  };
  match (kind, fact) {
    (DipoleE, "shape") => "knowledge.amt-p-dipole-e-shape",
    (DipoleE, "peak") => "knowledge.amt-p-dipole-e-peak",
    (DipoleE, "use") => "knowledge.amt-p-dipole-e-use",
    (DipoleE, "note") => "knowledge.amt-p-dipole-e-note",
    (DipoleH, "shape") => "knowledge.amt-p-dipole-h-shape",
    (DipoleH, "peak") => "knowledge.amt-p-dipole-h-peak",
    (DipoleH, "use") => "knowledge.amt-p-dipole-h-use",
    (DipoleH, "note") => "knowledge.amt-p-dipole-h-note",
    (Yagi, "shape") => "knowledge.amt-p-yagi3-shape",
    (Yagi | Yagi2 | Yagi4, "peak") => "knowledge.amt-p-yagi3-peak",
    (Yagi, "use") => "knowledge.amt-p-yagi3-use",
    (Yagi, "note") => "knowledge.amt-p-yagi3-note",
    (Yagi2, "shape") => "knowledge.amt-p-yagi2-shape",
    (Yagi2, "use") => "knowledge.amt-p-yagi2-use",
    (Yagi2, "note") => "knowledge.amt-p-yagi2-note",
    (Yagi4, "shape") => "knowledge.amt-p-yagi4-shape",
    (Yagi4, "use") => "knowledge.amt-p-yagi4-use",
    (Yagi4, "note") => "knowledge.amt-p-yagi4-note",
    (SquareLoop, "shape") => "knowledge.amt-p-square-shape",
    (SquareLoop, "peak") => "knowledge.amt-p-square-peak",
    (SquareLoop | DeltaLoop, "use") => "knowledge.amt-p-square-use",
    (SquareLoop, "note") => "knowledge.amt-p-square-note",
    (DeltaLoop, "shape") => "knowledge.amt-p-delta-shape",
    (DeltaLoop, "peak") => "knowledge.amt-p-delta-peak",
    (DeltaLoop, "note") => "knowledge.amt-p-delta-note",
    (Vertical, "shape") => "knowledge.amt-p-vertical-shape",
    (Vertical | VerticalGP, "peak") => "knowledge.amt-p-vertical-peak",
    (Vertical | VerticalGP, "use") => "knowledge.amt-p-vertical-use",
    (Vertical, "note") => "knowledge.amt-p-vertical-note",
    (VerticalGP, "shape") => "knowledge.amt-p-vertical-gp-shape",
    (VerticalGP, "note") => "knowledge.amt-p-vertical-gp-note",
    (DipoleEl, "shape") => "knowledge.amt-p-dipole-el-shape",
    (DipoleEl, "peak") => "knowledge.amt-p-dipole-el-peak",
    (DipoleEl, "use") => "knowledge.amt-p-dipole-el-use",
    (DipoleEl, "note") => "knowledge.amt-p-dipole-el-note",
    (Loop, "shape") => "knowledge.amt-p-loop-shape",
    (Loop, "peak") => "knowledge.amt-p-loop-peak",
    (Loop, "use") => "knowledge.amt-p-loop-use",
    (Loop, "note") => "knowledge.amt-p-loop-note",
    _ => "",
  }
}

/// 某型方向图的一条读法格文案。
pub(super) fn pattern_fact_text(kind: PatternKind, fact: &str) -> String {
  let key = pattern_fact_key(kind, fact);
  if key.is_empty() {
    String::new()
  } else {
    t(key)
  }
}

/// 右侧「切换」说明：`方位 7 型 · 仰角 4 型；Tab 进入轨道，方向键换型。`
pub(super) fn pattern_switch_text() -> String {
  tf(
    "knowledge.amt-switch-text",
    &[&azimuth_count().to_string(), &elevation_count().to_string()],
  )
}

/// 架高读数的文本：`0.50 λ`。
pub(super) fn height_value_text(height_wl: f64) -> String {
  format!("{height_wl:.2} λ")
}

/// 一步建模流程的动作词词条键。未登记的步骤键返回 `None`。
pub(super) fn step_words_key(key: &str) -> Option<&'static str> {
  match key {
    "model" => Some("knowledge.amt-step-model-words"),
    "band" => Some("knowledge.amt-step-band-words"),
    "solve" => Some("knowledge.amt-step-solve-words"),
    "tune" => Some("knowledge.amt-step-tune-words"),
    _ => None,
  }
}

/// 一步建模流程的动作词；未登记的步骤键返回空串。
pub(super) fn step_words_text(key: &str) -> String {
  step_words_key(key).map(t).unwrap_or_default()
}

/// 03 面板口径：`4 款软件 · 4 步流程`。
pub(super) fn software_meta_text() -> String {
  format!("{} · {}", software_count_text(), steps_count_text())
}

/// 04 面板口径：`4 条 · 5 个关联计算器`。
pub(super) fn notes_meta_text() -> String {
  let tips = MODELING_TIPS.len();
  let tools = MODELING_TOOLS.len();
  format!(
    "{} · {}",
    tp("exam.formula-item-count", tips, &[&tips.to_string()]),
    tp("knowledge.amt-tools-meta", tools, &[&tools.to_string()]),
  )
}

/// 关联计算器说明：`5 个链接跳到 /tools 的对应锚点；本页不复制计算器内容。`
pub(super) fn tools_note_text() -> String {
  let count = MODELING_TOOLS.len().to_string();
  tf("knowledge.amt-tools-note", &[&count])
}

/// 一条使用要点的名称词条键。未登记的要点键返回 `None`。
pub(super) fn tip_name_key(key: &str) -> Option<&'static str> {
  match key {
    "model-first" => Some("knowledge.amt-tip-model-first-name"),
    "environment" => Some("knowledge.amt-tip-environment-name"),
    "wire-segments" => Some("knowledge.amt-tip-wire-segments-name"),
    "free-tools" => Some("knowledge.amt-tip-free-tools-name"),
    _ => None,
  }
}

/// 一条使用要点的名称；未登记的要点键返回空串。
pub(super) fn tip_name_text(key: &str) -> String {
  tip_name_key(key).map(t).unwrap_or_default()
}

/// 一条使用要点的短标签词条键。未登记的要点键返回 `None`。
pub(super) fn tip_short_key(key: &str) -> Option<&'static str> {
  match key {
    "model-first" => Some("knowledge.amt-tip-model-first-short"),
    "environment" => Some("knowledge.amt-tip-environment-short"),
    "wire-segments" => Some("knowledge.amt-tip-wire-segments-short"),
    "free-tools" => Some("knowledge.amt-tip-free-tools-short"),
    _ => None,
  }
}

/// 一条使用要点的短标签；未登记的要点键返回空串。
pub(super) fn tip_short_text(key: &str) -> String {
  tip_short_key(key).map(t).unwrap_or_default()
}

/// 读数格里的引向器标签：`引向器 1`（复用 NEC 设计器的「引向器 {}」）。
pub(super) fn director_label_text(index: usize) -> String {
  tf("tools.nec-design-director", &[&(index + 1).to_string()])
}

/// 读数文本：固定两位小数（不补 0 到整米、不四舍五入成整数）。
pub(super) fn meter_text(value: f64) -> String {
  format!("{value:.2}")
}

/// 软件台账行的色相：按序号轮转 accent / blue / green / gold。
pub(super) fn software_tone(index: usize) -> &'static str {
  ["accent", "blue", "green", "gold"][index % 4]
}
