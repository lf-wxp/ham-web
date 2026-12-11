//! 内嵌读数小块（设计板 `F.tile` / `.s9-ds-tile`）：一行小标签 + 一行等宽读数 + 一行说明。
//!
//! 它是「面板里的一组等价读数」，不是容器：RST 的三块（R 可懂度 / S 强度 / T 音调）
//! 用它，任何「标签 + 数值 + 释义」的三段小块都可以复用。外框与底色沿用
//! `.md-tile`（内嵌小块的唯一来源），这里只补三段之间 4px 的纵向节奏。

use leptos::prelude::*;

#[component]
pub fn ModernTile(
  /// 顶部小标签（等宽大写，设计板 `F.label`）。
  #[prop(into)]
  label: Signal<String>,
  /// 读数（等宽数字或短区间，如 `1–5`）。
  #[prop(into)]
  value: Signal<String>,
  /// 读数下方的释义（可选）。
  #[prop(optional, into)]
  note: Option<Signal<String>>,
  /// 大号读数（22px）：给「一眼看清」的仪表读数用（复盘的成绩判读三格）。
  #[prop(optional)]
  large: bool,
) -> impl IntoView {
  view! {
    <div class="md-tile md-tile-readout" data-large=large.then_some("true")>
      <span class="md-label">{move || label.get()}</span>
      <span class="md-tile-value">{move || value.get()}</span>
      {note.map(|n| view! { <span class="md-tile-note">{move || n.get()}</span> })}
    </div>
  }
}
