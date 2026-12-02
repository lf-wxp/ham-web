//! 复选框（对应 Radix Checkbox）。

use leptos::prelude::*;

use crate::cn::cn;
use crate::icons::{Icon, IconKind};

use super::control::{TextValue, invalid_attr};

#[component]
pub fn Checkbox(
  #[prop(into)] checked: Signal<bool>,
  on_change: Callback<bool>,
  #[prop(optional, into)] id: Option<String>,
  /// 无可见标签时的无障碍名称（表格里逐行的勾选必填）。
  #[prop(optional, into)]
  aria_label: Option<TextValue>,
  #[prop(optional, into)] disabled: Signal<bool>,
  /// 校验未通过（如「必须勾选同意」）：描边变红，读屏念「无效」。
  #[prop(optional, into)]
  invalid: Signal<bool>,
  /// 半选（如「全选」下的部分选中）：读屏 `aria-checked="mixed"`，视觉是一道横杠。
  /// 调用方负责在点击后清掉半选（通常回传 `true` 变成全选）。
  #[prop(optional, into)]
  indeterminate: Signal<bool>,
  #[prop(optional, into)] class: String,
) -> impl IntoView {
  // 现代风：`md-check`（16px 圆角方块，选中蓝底 + 1px 对勾）。
  let modern = crate::kit::is_modern_at_mount();
  let mixed = move || indeterminate.get() && !checked.get();
  let class = if modern {
    cn(&["md-check peer", &class])
  } else {
    cn(&["pxl-check peer", &class])
  };
  view! {
    <button
      type="button"
      role="checkbox"
      data-slot="checkbox"
      id=id
      class=class
      aria-checked=move || {
        if mixed() {
          "mixed"
        } else if checked.get() {
          "true"
        } else {
          "false"
        }
      }
      aria-label=move || aria_label.as_ref().map(TextValue::get)
      aria-invalid=invalid_attr(invalid)
      data-state=move || {
        if mixed() {
          "indeterminate"
        } else if checked.get() {
          "checked"
        } else {
          "unchecked"
        }
      }
      data-disabled=move || disabled.get().then_some("")
      disabled=move || disabled.get()
      on:click=move |_| {
        if !disabled.get_untracked() {
          on_change.run(!checked.get_untracked());
        }
      }
    >
      {move || {
        if !(checked.get() || indeterminate.get()) {
          return None;
        }
        Some(if modern {
          view! {
            <span
              data-slot="checkbox-indicator"
              data-state=move || if mixed() { "indeterminate" } else { "checked" }
              class="md-check-mark"
              style="pointer-events: none;"
            >
              <Icon kind=IconKind::Check class="md-check-mark-icon" />
            </span>
          }
          .into_any()
        } else if mixed() {
          view! {
            <span
              data-slot="checkbox-indicator"
              data-state="indeterminate"
              class="motion-check flex items-center justify-center text-current"
              style="pointer-events: none;"
            >
              <span class="block h-0.5 w-2 bg-current"></span>
            </span>
          }
          .into_any()
        } else {
          view! {
            <span
              data-slot="checkbox-indicator"
              data-state="checked"
              class="motion-check flex items-center justify-center text-current"
              style="pointer-events: none;"
            >
              <Icon kind=IconKind::Check class="size-6" />
            </span>
          }
          .into_any()
        })
      }}
    </button>
  }
}
