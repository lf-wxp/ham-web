//! 开关行：`ui::Switch` + 可见文字标签（设计板 `.s9-morse-switch`）。
//!
//! 与裸 `Switch` 的分工：设置项常常需要一个可见标签；这里把「开关 + 标签」收成一个
//! 紧凑的一行（莫尔斯呼号配置、解码配置等），标签即无障碍名，视觉由
//! `kit/38-switch-row.css` 收成设计稿的 28×16 小开关（触屏命中区仍保留 44px）。

use leptos::prelude::*;

use crate::cn::cn;
use crate::ui::{Switch, TextValue};

/// 开关行。
#[component]
pub fn ModernSwitchRow(
  /// 可见标签（同时也是默认无障碍名）。
  #[prop(into)]
  label: TextValue,
  /// 是否打开（受控）。
  #[prop(into)]
  checked: Signal<bool>,
  /// 切换后的新状态。
  on_change: Callback<bool>,
  /// 无可见标签时的无障碍名称（默认取 `label`）。
  #[prop(optional, into)]
  aria_label: Option<TextValue>,
  #[prop(optional, into)] class: String,
) -> impl IntoView {
  let label_show = label.clone();
  let label_aria = label;
  let aria_name = Signal::derive(move || {
    aria_label
      .as_ref()
      .map(TextValue::get)
      .unwrap_or_else(|| label_aria.get())
  });
  view! {
    <label class=cn(&["md-switch-row", &class])>
      <Switch checked=checked on_change=on_change aria_label=aria_name />
      <span class="md-switch-row-label">{move || label_show.get()}</span>
    </label>
  }
}
