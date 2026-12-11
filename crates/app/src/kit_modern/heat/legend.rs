//! 热度图例：`少 ▫▫▫▫ 多` + 一条刻度说明 + 一条交互 / 口径说明。
//!
//! swatch 与 [`ModernHeatCell`](super::ModernHeatCell) 共用同一份 `heat_percent` 取值；
//! 文字才是可见通道（swatch 是 `aria-hidden` 的装饰）。

use leptos::prelude::*;

use crate::ui::TextValue;

use super::swatch::HeatSwatch;

/// 热力刻度的图例。
#[component]
pub fn ModernHeatLegend(
  /// 图例名（「热度」）。
  #[prop(into)]
  label: TextValue,
  /// 刻度左端（「少」）。
  #[prop(into)]
  low: TextValue,
  /// 刻度右端（「多」）。
  #[prop(into)]
  high: TextValue,
  /// 刻度说明（「格色 = 知识点错题数 ÷ 最热知识点（4 题）。」）。
  /// 分母这类要单独加重的数字由调用方排版，所以这里是视图插槽而不是整句文本。
  #[prop(optional)]
  rule: Option<ViewFn>,
  /// 交互 / 口径说明（「点知识点 → 专项练习 · 点域行 → 练整个域；正确率为累计作答口径。」）。
  #[prop(optional, into)]
  note: Option<TextValue>,
) -> impl IntoView {
  view! {
    <div class="md-heat-scale">
      <div class="md-heat-scale-row">
        <span class="md-label">{move || label.get()}</span>
        <span>{move || low.get()}</span>
        {(1..=4u8)
          .map(|lv| view! { <HeatSwatch level=lv /> })
          .collect_view()}
        <span>{move || high.get()}</span>
        {rule.map(|r| view! { <span class="md-heat-scale-rule">{r.run()}</span> })}
      </div>
      {note
        .map(|n| view! { <div class="md-heat-scale-row">{move || n.get()}</div> })}
    </div>
  }
}
