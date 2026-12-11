//! 带 0–100 刻度的比率量条（设计板 `.s9-report-meter`）：正确率这类读数用。
//!
//! 轨道与填充复用 [`crate::ui::BarMeter`]（6px、蓝填充），这里只补轨道下方
//! `0 / 50% / 100%` 三个刻度。整条对读屏隐藏：量条是图形通道，数值与名称已经由旁边的
//! 读数文字承担（读数格有可见标签），再挂一个同名的 `role="meter"` 只会让读屏念两遍。
//! 没有读数时值传 0 即得到空轨道，不需要单独的空态开关。

use leptos::prelude::*;

use crate::cn::cn;
use crate::ui::{BarMeter, BarSize};

/// 比率量条 + 0–100 刻度（纯图形，读屏不可见）。
#[component]
pub fn ModernScaleMeter(
  /// 比率，0–100（超出会被夹住，非有限值按 0）。
  #[prop(into)]
  value: Signal<f64>,
  #[prop(optional, into)] class: String,
) -> impl IntoView {
  view! {
    <div class=cn(&["md-scale-meter", &class]) aria-hidden="true">
      <BarMeter value=value size=BarSize::Sm color="var(--md-blue)" />
      <span class="md-scale-meter-scale">
        <span>"0"</span>
        <span>"50%"</span>
        <span>"100%"</span>
      </span>
    </div>
  }
}
