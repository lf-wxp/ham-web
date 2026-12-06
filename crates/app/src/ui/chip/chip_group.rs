//! [`ChipGroup`]：把一组 [`Chip`](super::Chip) 包成互斥选择。

use leptos::context::Provider;
use leptos::prelude::*;

use crate::cn::cn;

use super::super::control::TextValue;
use super::shared::ChipCtx;

/// 分段选择组。
#[component]
pub fn ChipGroup(
  /// 当前选中的值。
  #[prop(into)]
  value: Signal<String>,
  on_change: Callback<String>,
  /// 整组的无障碍名称（旁边没有可见说明文字时必填）。
  #[prop(optional, into)]
  aria_label: Option<TextValue>,
  #[prop(optional, into)] disabled: Signal<bool>,
  #[prop(optional, into)] class: String,
  children: Children,
) -> impl IntoView {
  // 上下文必须用 `Provider` 收在自己的子树里：Leptos 的组件不会各自开一个作用域，
  // 同一个父级下并排的两个 `ChipGroup`（错题集的「分类」与「题库」就是）若在组件体里
  // `provide_context`，后创建的那组会把先创建的覆盖掉 —— 先创建那组的胶囊一旦重建
  // 就会拿到兄弟组的回调（点分类去改了题库筛选）。与 `ui::Select` 的修法一致。
  let ctx = ChipCtx {
    value,
    on_change,
    disabled,
  };
  view! {
    <Provider value=ctx>
      <div
        role="radiogroup"
        data-slot="chip-group"
        aria-label=move || aria_label.as_ref().map(TextValue::get)
        data-disabled=move || disabled.get().then_some("")
        class=cn(&["flex flex-wrap items-center gap-2", &class])
      >
        {children()}
      </div>
    </Provider>
  }
}
