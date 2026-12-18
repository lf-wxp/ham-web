//! 矩阵里的一格：等级名 + 权限摘要 + 考试形式，三字段逐字来自 core。
//! 窄屏用 `data-code` 前置体系码位（CSS `::before`），数据属性由调用方给出。

use ham_web_core::exam_comparison::Level;
use leptos::prelude::*;

use crate::data::kt_tracked;

#[component]
pub(super) fn MatrixCell(level: Level, code: &'static str, tier: usize) -> impl IntoView {
  let data_tier = (tier + 1).to_string();
  view! {
    <div class="md-ec-cell" data-code=code data-tier=data_tier>
      <div class="md-ec-cell-name md-mono">{move || kt_tracked(level.name)}</div>
      <p class="md-ec-cell-priv">{move || kt_tracked(level.privileges)}</p>
      <p class="md-ec-cell-exam">{move || kt_tracked(level.exam)}</p>
    </div>
  }
}
