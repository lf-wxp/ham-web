//! 结论带（设计板 `.s9-conf-tip`）：左侧 2px 行动色轨道 + 一行小标签 + 一句结论。
//!
//! 与 `ModernCallout` 的分工：Callout 是分色的口径 / 告警 / 成功说明（3px 色轨 +
//! 标题 + 正文）；这里只做「一句话记住 / 口诀 / 结论」的单一强调条：底色是 8%
//! 行动色洗底，标签走 `accent-ink`，正文仍是前景色。外距由宿主页面给（组件不自带
//! margin），页面可以把标签与正文在窄屏叠成上下两行。
//!
//! 复用场景：易混淆概念每组组尾的「一句话记住」；任何需要把一句结论从正文里
//! 抬成收束句的速查段。

use leptos::prelude::*;

use crate::cn::cn;
use crate::ui::TextValue;

/// 结论带：`role="note"`，可见标签同时作为无障碍名称。
#[component]
pub fn ModernTakeaway(
  /// 结论前的小标签（「一句话记住」）；同时是 `role="note"` 的 `aria-label`。
  #[prop(into)]
  label: TextValue,
  #[prop(optional, into)] class: String,
  children: Children,
) -> impl IntoView {
  let label_a11y = label.clone();
  let label_visible = label;
  let class = cn(&["md-takeaway", &class]);
  view! {
    <div class=class role="note" aria-label=move || label_a11y.get()>
      <span class="md-takeaway-label">{move || label_visible.get()}</span>
      <span class="md-takeaway-text">{children()}</span>
    </div>
  }
}
