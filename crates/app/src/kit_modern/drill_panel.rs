//! 紧凑练习面板：一行「DRILL · 题型」标签 + 右侧分数，下面是题面 / 选项 / 反馈 / 下一题。
//!
//! 与 `ModernPanel` 的分工：`ModernPanel` 的标题栏是「13px 标题 + meta」，用于读数、
//! 图表、表格这类**仪器分区**；这里是右栏里的**小练习**，标题是一枚等宽小标签，
//! 分数紧贴右侧、与底部「下一题」同一行，面板本身更窄更密。
//! 题面屏用 `--md-screen-bg` 内凹，与设计板 `s9-qcode-prompt` 同源。

use leptos::prelude::*;

use crate::cn::cn;
use crate::ui::TextValue;

/// 紧凑练习面板。
#[component]
pub fn ModernDrillPanel(
  /// 面板头的小标签（如 `DRILL 01 · Q → 含义`）。
  #[prop(into)]
  label: TextValue,
  /// 右侧分数（如「对 3 · 错 1」）。
  #[prop(into)]
  score: TextValue,
  /// 面板的无障碍名（与可见标签互为补充）。
  #[prop(optional, into)]
  aria_label: Option<TextValue>,
  #[prop(optional, into)] class: String,
  children: Children,
) -> impl IntoView {
  view! {
    <section
      class=cn(&["md-panel md-panel-flush md-drill", &class])
      aria-label=move || aria_label.as_ref().map(TextValue::get)
    >
      <div class="md-drill-body">
        <div class="md-drill-head">
          <span class="md-label">{move || label.get()}</span>
          <span class="md-drill-score">{move || score.get()}</span>
        </div>
        {children()}
      </div>
    </section>
  }
}
