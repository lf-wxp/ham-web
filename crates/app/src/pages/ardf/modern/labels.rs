//! 现代风 ARDF 的文案与派生读数：把 `ham_web_core::ardf` / `df_fix` 的计数、摘词、
//! 状态与结果读数接到三语词条。
//!
//! 原文（4 条概念、2 个频段）保持 core 里的中文原样；信号链编号、英文微标签、摘词
//! 与频段读数都是呈现派生。摘词以中文原文保存在 core，这里一一对到三语词条（能复用
//! 既有词条的复用）；单测保证 core 的每条摘词都在表里登记、中文词条与 core 摘词一致。

use ham_web_core::ardf::{
  ARDF_ALIAS_EN, ARDF_STATE_META, ardf_band_count, ardf_concept_count, ardf_df_rows,
};
use ham_web_core::df_fix::{DfFix, UNRELIABLE_MAJOR_M};
use ham_web_core::grid::grid_from_lat_lon;
use ham_web_core::related::RELATED;

use crate::data::core_text_tracked;
use crate::i18n::{excerpt_key, t, tf, tf_parts, tp};

/// 页头 / 面板计数的 `{}` 实参：调用点各自写词条字面量。
pub(super) fn count_args(count: usize) -> String {
  count.to_string()
}

/// 页头计数 1：`{} 个概念`（复用易混概念页的计数词条，按数量选单复数）。
pub(super) fn concept_count_text() -> String {
  let count = ardf_concept_count();
  tp(
    "exam.confusables-concepts-count",
    count,
    &[&count_args(count)],
  )
}

/// 页头计数 2：`{} 个频段`（复用既有计数词条，按数量选单复数）。
pub(super) fn band_count_text() -> String {
  let count = ardf_band_count();
  tp("knowledge.ws-band-count", count, &[&count_args(count)])
}

/// 页头计数 3：`{} 条方位线`。
pub(super) fn row_count_text() -> String {
  let count = ardf_df_rows();
  tf("knowledge.ardf-count-rows", &[&count_args(count)])
}

/// 03 面板口径：`{} 条方位线 · ≥ 2 条可解 · 本地计算`。
pub(super) fn fix_meta_text() -> String {
  let count = ardf_df_rows();
  tf("knowledge.ardf-fix-meta", &[&count_args(count)])
}

/// 范围说明第二句：三个分工链接前后的文本段（`tf_parts`，3 个 `{}` → 4 段）。
pub(super) fn scope_link_parts() -> Vec<String> {
  tf_parts("knowledge.ardf-scope-links")
}

/// `core::related::RELATED['/ardf']` 的登记条目（顺序即分工链接顺序）。
pub(super) fn related_links() -> &'static [(&'static str, &'static str)] {
  RELATED
    .iter()
    .find(|(route, _)| *route == "/ardf")
    .map_or(&[], |(_, items)| *items)
}

/// 分工链接的显示名（经知识库词典）。
pub(super) fn related_label(label: &str) -> String {
  core_text_tracked(label)
}

/// 核心概念的俗称（`猎狐`）。
pub(super) fn alias_text() -> String {
  t("knowledge.ardf-alias")
}

/// 俗称的英文写法（固定英文）。
pub(super) const ALIAS_EN: &str = ARDF_ALIAS_EN;

/// 摘词（core 中文原文）→ 三语词条键。
pub(super) const EXCERPT_ENTRIES: [(&str, &str); 22] = [
  ("角色", "knowledge.ardf-read-role"),
  ("信号源", "knowledge.ardf-read-source"),
  ("线索", "knowledge.ardf-read-clue"),
  ("信标", "knowledge.mw-chip-beacon"),
  ("环形", "knowledge.nvis-form-loop"),
  ("双向性", "knowledge.ardf-read-bidirectional"),
  ("加垂直振子", "knowledge.ardf-read-vertical"),
  ("心形 · 可辨单向", "knowledge.ardf-read-cardioid"),
  ("定向", "knowledge.ardf-read-directional"),
  ("环形 / 八木", "knowledge.ardf-read-loop-yagi"),
  ("定位法", "knowledge.ardf-read-locate"),
  ("三角交汇", "knowledge.ardf-read-triangulate"),
  ("常用", "knowledge.common"),
  ("长波", "knowledge.ardf-band-tag-longwave"),
  ("天线", "log.antenna"),
  ("尺寸小", "knowledge.ardf-read-small"),
  ("方向性", "knowledge.mlab-tag-directivity"),
  ("好", "knowledge.ardf-read-good"),
  ("环形天线", "knowledge.ardf-read-loop-antenna"),
  ("较大", "knowledge.ardf-read-larger"),
  ("波长", "tools.nec-r-wavelength"),
  ("长", "knowledge.ardf-read-long"),
];

/// 把 core 摘词翻成当前语言；未知摘词原样返回。
///
/// 词条按中文原文唯一登记（`i18n-check` 的唯一释义守卫），所以能复用的既有词条就复用；
/// 语义只对得上一半的（如 `log.locate` 是动词「定位」）另开本页专用键。
pub(super) fn excerpt_text(value: &str) -> String {
  excerpt_key(&EXCERPT_ENTRIES, value).map_or_else(|| value.to_owned(), t)
}

/// 环形字形（`sm` / `lg`）的读屏说明。
pub(super) fn loop_aria_text(size: &str) -> String {
  if size == "lg" {
    t("knowledge.ardf-loop-lg-aria")
  } else {
    t("knowledge.ardf-loop-sm-aria")
  }
}

/// 方向链节点 / 频段牌字形里的小字标签。
pub(super) fn glyph_text(kind: &str) -> String {
  match kind {
    "bidirectional" => t("knowledge.ardf-glyph-bidirectional"),
    _ => t("knowledge.ardf-glyph-cardioid"),
  }
}

/// 结果态的等宽英文码（固定英文）：`waiting` → `WAITING`。
pub(super) fn state_code(key: &str) -> &'static str {
  ARDF_STATE_META
    .iter()
    .find(|meta| meta.key == key)
    .map_or("", |meta| meta.en)
}

/// 结果态的中文 / 译文词（按稳定键取词条；调用点写死字面量供静态扫描）。
pub(super) fn state_text(key: &str) -> String {
  match key {
    "waiting" => t("knowledge.ardf-state-waiting"),
    "invalid" => t("knowledge.ardf-state-invalid"),
    "parallel" => t("knowledge.ardf-state-parallel"),
    "fix" => t("knowledge.ardf-state-fix"),
    "wide" => t("knowledge.ardf-state-wide"),
    "behind" => t("knowledge.ardf-state-behind"),
    _ => String::new(),
  }
}

/// 有解时的结果键：长半轴过大 → `wide`，有方位线朝后 → `behind`，否则 `fix`。
pub(super) fn fix_state_key(fix: &DfFix) -> &'static str {
  if fix.semi_major_m > UNRELIABLE_MAJOR_M {
    "wide"
  } else if fix.behind > 0 {
    "behind"
  } else {
    "fix"
  }
}

/// 参与条数读数：`{} / {} 条参与`。
pub(super) fn used_text(used: usize, rows: usize) -> String {
  tf(
    "knowledge.ardf-used",
    &[&used.to_string(), &rows.to_string()],
  )
}

/// 纬度读数（5 位小数，与旧面板一致）。
pub(super) fn lat_value_text(value: f64) -> String {
  format!("{value:.5}")
}

/// 经度读数（5 位小数）。
pub(super) fn lon_value_text(value: f64) -> String {
  format!("{value:.5}")
}

/// 交汇点换算出的 6 位 Maidenhead 网格（换算失败时给破折号）。
pub(super) fn grid_value(fix: &DfFix) -> String {
  grid_from_lat_lon(fix.lat, fix.lon)
    .filter(|grid| !grid.is_empty())
    .unwrap_or_else(|| "—".to_owned())
}

/// 95% 误差椭圆读数：`{} m × {} m`。
pub(super) fn ellipse_value_text(fix: &DfFix) -> String {
  format!("{:.0} m × {:.0} m", fix.semi_major_m, fix.semi_minor_m)
}

/// 95% 误差椭圆小注：`长轴 {}°`。
pub(super) fn ellipse_sub_text(fix: &DfFix) -> String {
  tf(
    "knowledge.ardf-ellipse-axis",
    &[&format!("{:.0}", fix.major_bearing_deg)],
  )
}

/// 残差读数：`{}°`（两位小数，与旧面板一致）。
pub(super) fn rms_value_text(fix: &DfFix) -> String {
  format!("{:.2}°", fix.rms_deg)
}

/// 残差小注：`{} 条方位线`（复用计数词条）。
pub(super) fn rms_sub_text(used: usize) -> String {
  tf("knowledge.ardf-count-rows", &[&used.to_string()])
}

/// 几何示意的读屏说明：`几何示意：{} 条方位线…`。
pub(super) fn plot_aria_text(used: usize) -> String {
  tf("knowledge.ardf-plot-aria", &[&used.to_string()])
}

/// 身后告警（按条数选单复数）。
pub(super) fn behind_text(count: usize) -> String {
  tp("ardf.df-behind", count, &[&count.to_string()])
}

/// 方位线输入字段。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(super) enum DfField {
  Lat,
  Lon,
  Azimuth,
  Sigma,
}

impl DfField {
  pub(super) const ALL: [Self; 4] = [Self::Lat, Self::Lon, Self::Azimuth, Self::Sigma];

  /// 稳定键（输入 `id` 后缀与 CSS 修饰符）。
  pub(super) const fn slug(self) -> &'static str {
    match self {
      Self::Lat => "lat",
      Self::Lon => "lon",
      Self::Azimuth => "az",
      Self::Sigma => "sigma",
    }
  }

  /// 账本列头（双语小标，如 `纬度 LAT`）。
  pub(super) fn col_text(self) -> String {
    match self {
      Self::Lat => t("knowledge.ardf-col-lat"),
      Self::Lon => t("knowledge.ardf-col-lon"),
      Self::Azimuth => t("knowledge.ardf-col-az"),
      Self::Sigma => t("knowledge.ardf-col-sigma"),
    }
  }

  /// 窄屏输入上方的短标签（如 `方位角 °`）。
  pub(super) fn short_text(self) -> String {
    match self {
      Self::Lat => t("radio.latitude"),
      Self::Lon => t("radio.longitude"),
      Self::Azimuth => t("knowledge.ardf-short-az"),
      Self::Sigma => t("knowledge.ardf-short-sigma"),
    }
  }

  /// 输入的完整无障碍名（`第 {} 次测向的纬度` …）。
  pub(super) fn row_label(self, number: usize) -> String {
    let number = number.to_string();
    match self {
      Self::Lat => tf("ardf.df-lat-n", &[&number]),
      Self::Lon => tf("ardf.df-lon-n", &[&number]),
      Self::Azimuth => tf("ardf.df-azimuth-n", &[&number]),
      Self::Sigma => tf("ardf.df-sigma-n", &[&number]),
    }
  }
}
