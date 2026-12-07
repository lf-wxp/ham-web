//! 紧凑数据读数：标签 + 等宽读数 + 单位（设计板 `.s9-ds-readout`）。
//!
//! 与 `ModernReadout`（内凹屏上的单串读数）和 `ModernStatCard`（大号统计卡）分工不同：
//! 这里是一排「小读数格」，左侧 2px 行动色规则线 + 内凹底，用来并排展示三五个计数
//! （通联路线的已通联 / 总关卡 / 信号格）。数字是等宽正文字号，单位是同一行的次要标签。
//!
//! 复用场景：任何需要在面板里横排一组「名称 + 数值 + 单位」的地方；容器用
//! `flex flex-wrap gap-2.5` 即可，组件自身按 `flex: 1 1 5.5rem` 参与换行。

use leptos::prelude::*;

use crate::ui::TextValue;

/// 一格数据读数。
#[component]
pub fn ModernDataReadout(
  /// 读数名称（「已通联」这类短标签）。
  #[prop(into)]
  label: TextValue,
  /// 数值（已格式化好的字符串，字号与字重由组件承担）。
  #[prop(into)]
  value: TextValue,
  /// 单位（「站」「/ 30」这类后缀），不传只显示数值。
  #[prop(optional, into)]
  unit: Option<TextValue>,
) -> impl IntoView {
  view! {
    <div class="md-data-readout">
      <span class="md-label">{move || label.get()}</span>
      <span class="md-data-readout-value">{move || value.get()}</span>
      {unit.map(|u| view! { <span class="md-label">{move || u.get()}</span> })}
    </div>
  }
}
