//! 页面文案：计数、口径与行名；模板 id、公式与领域标签不翻译。
//!
//! 计数全部由 `ham_web_core::antenna_diy` 的数组长度与派生函数给出，
//! 相关主题从 `core::related::RELATED` 的登记条目取。

use ham_web_core::antenna_diy::{
  DIY_ANTENNAS, DIY_RELATIONS, diy_formula_count, diy_model_count, diy_model_name,
  diy_segment_count,
};
use ham_web_core::related::RELATED;

use crate::data::core_text_tracked;
use crate::i18n::{t, tf, tp};

/// 页头计数：`4 种`。
pub(super) fn build_count_text() -> String {
  let count = DIY_ANTENNAS.len();
  tp("knowledge.dm-kind-count", count, &[&count.to_string()])
}

/// 页头计数：`4 模板`。
pub(super) fn template_count_text() -> String {
  let count = diy_model_count();
  tp("knowledge.ad-template-count", count, &[&count.to_string()])
}

/// 页头计数：`16 段文字`。
pub(super) fn segment_count_text() -> String {
  let count = diy_segment_count();
  tp("knowledge.wspr-segment-count", count, &[&count.to_string()])
}

/// 读数带第 1 格小注：`4 张工单 · 全部列出`。
pub(super) fn readout_builds_sub_text() -> String {
  let count = DIY_ANTENNAS.len();
  tp(
    "knowledge.ad-readout-builds-sub",
    count,
    &[&count.to_string()],
  )
}

/// 读数带第 2 格小注：`4/4 挂 .nec 模板`。
pub(super) fn readout_models_sub_text() -> String {
  let models = diy_model_count();
  let builds = DIY_ANTENNAS.len();
  tf(
    "knowledge.ad-readout-models-sub",
    &[&format!("{models}/{builds}")],
  )
}

/// 读数带第 3 格小注：`143/f 与 71.5/f`。
pub(super) fn readout_origin_sub_text() -> String {
  tf(
    "knowledge.ad-readout-origin-sub",
    &[DIY_RELATIONS[0].value, DIY_RELATIONS[1].value],
  )
}

/// `core::related::RELATED['/antenna-diy']` 的登记条目。
pub(super) fn related_items() -> &'static [(&'static str, &'static str)] {
  RELATED
    .iter()
    .find(|(route, _)| *route == "/antenna-diy")
    .map_or(&[], |(_, items)| *items)
}

/// 相关主题条数（`3 条`）。
pub(super) fn related_count() -> usize {
  related_items().len()
}

/// 读数带第 4 格小注：登记的相关主题名用 ` · ` 连接。
pub(super) fn related_sub_text() -> String {
  related_items()
    .iter()
    .map(|&(_, label)| core_text_tracked(label))
    .collect::<Vec<_>>()
    .join(" · ")
}

/// 01 面板口径：`4 种 · 5 字段 · 4/4 挂模型`。
pub(super) fn register_meta_text() -> String {
  let builds = DIY_ANTENNAS.len();
  let models = diy_model_count();
  tf(
    "knowledge.ad-register-meta",
    &[&builds.to_string(), &format!("{models}/{builds}")],
  )
}

/// 02 面板口径：`2 个公式 · 4 种尺寸`。
pub(super) fn origin_meta_text() -> String {
  let formulas = diy_formula_count();
  let sizes = DIY_ANTENNAS.len();
  format!(
    "{} · {}",
    tp(
      "knowledge.ad-formula-count",
      formulas,
      &[&formulas.to_string()]
    ),
    tp("knowledge.ad-size-count", sizes, &[&sizes.to_string()]),
  )
}

/// 03 面板口径：`4 模板 · 一次性交接`。
pub(super) fn handoff_meta_text() -> String {
  format!(
    "{} · {}",
    template_count_text(),
    t("knowledge.ad-handoff-once")
  )
}

/// 求解器侧模型名的词条键（中文原文与 `nec_templates` 的 name 逐字一致，单测钉住）。
/// 未登记的模板回落空串，由 [`model_name_text`] 回退求解器侧原文。
pub(super) fn model_name_key(template: &str) -> &'static str {
  match template {
    "dipole-14mhz" => "knowledge.ad-model-dipole",
    "vertical-gp-2m" => "knowledge.ad-model-gp",
    "j-pole-2m" => "knowledge.ad-model-jpole",
    "yagi3-2m" => "knowledge.ad-model-yagi",
    _ => "",
  }
}

/// 工单与台账上的求解器侧模型名：已登记模板走三语词条，否则回退 `nec_templates` 原文。
pub(super) fn model_name_text(template: &str) -> String {
  let key = model_name_key(template);
  if !key.is_empty() {
    return t(key);
  }
  diy_model_name(template)
    .map(core_text_tracked)
    .unwrap_or_else(|| template.to_owned())
}

/// 关系图的短行名（54px 标签列）：`半波偶极` / `λ/4 GP` / `J 型` / `2m 八木`。
pub(super) fn figure_label_key(no: &str) -> &'static str {
  match no {
    "B1" => "knowledge.ad-fig-dipole",
    "B2" => "knowledge.ad-fig-gp",
    "B3" => "knowledge.ad-fig-jpole",
    _ => "knowledge.ad-fig-yagi",
  }
}
