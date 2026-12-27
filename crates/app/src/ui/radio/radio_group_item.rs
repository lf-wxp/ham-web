use leptos::prelude::*;
use wasm_bindgen::JsCast;

use crate::cn::cn;

use super::radio_group::RadioCtx;

/// 方向键在同一组内移动选择：焦点先落到目标项，再交给它的 `click` ——
/// 于是 `aria-checked` 与 `on_change` 都只有一条实现（WAI-ARIA 的「选中随焦点」）。
///
/// 与 `Chip` 的方向键行为同口径；刻意没做 roving tabindex，组内每一项仍在 Tab 序里。
/// 禁用项会被跳过（与原生 radio 组一致）：否则 `focus()` / `click()` 都落空，焦点停在原地。
fn move_focus(ev: &web_sys::KeyboardEvent, step: isize) {
  let Some(current) = ev
    .current_target()
    .and_then(|t| t.dyn_into::<web_sys::Element>().ok())
  else {
    return;
  };
  let Some(current_node) = current.dyn_ref::<web_sys::Node>() else {
    return;
  };
  // 向上找最近的 `[data-slot="radio-group"]`，而不是直接取父元素：调用方可能把单选项
  // 包进自己的容器（如整行可点的 tab 行），父元素里只有自己一枚，方向键会在原地打转。
  let Some(group) = current
    .closest("[data-slot=\"radio-group\"]")
    .ok()
    .flatten()
  else {
    return;
  };
  let Ok(nodes) = group.query_selector_all("[data-slot=\"radio-group-item\"]") else {
    return;
  };
  let items: Vec<web_sys::HtmlElement> = (0..nodes.length())
    .filter_map(|i| nodes.item(i))
    .filter_map(|n| n.dyn_into::<web_sys::HtmlElement>().ok())
    .collect();
  let len = items.len() as isize;
  if len == 0 {
    return;
  }
  let Some(idx) = items
    .iter()
    .position(|item| item.is_same_node(Some(current_node)))
  else {
    return;
  };
  // 从当前项的下一项起沿 step 方向最多看 len - 1 个候选（不回到当前项），跳过禁用项。
  // `<button>` 的 `disabled` 属性由 Leptos 按布尔属性写入 / 移除，属性在即禁用。
  let target = (1..len)
    .map(|offset| (idx as isize + step * offset).rem_euclid(len) as usize)
    .filter_map(|next| items.get(next))
    .find(|item| !item.has_attribute("disabled"));
  if let Some(target) = target {
    let _ = target.focus();
    // `click` 而非直接调 `on_change`：已选中 / 禁用两条守卫都在组件的 click 里。
    target.click();
  }
}

#[component]
pub fn RadioGroupItem(
  #[prop(into)] value: String,
  #[prop(optional, into)] id: Option<String>,
  #[prop(optional, into)] disabled: Signal<bool>,
  #[prop(optional, into)] class: String,
) -> impl IntoView {
  let ctx = expect_context::<RadioCtx>();
  // 现代风：圆形单选（`md-check md-radio`），选中是橙底 + 内圈白点。
  let modern = crate::kit::is_modern_at_mount();
  let class = if modern {
    cn(&["md-check md-radio shrink-0", &class])
  } else {
    cn(&["pxl-check pxl-radio shrink-0", &class])
  };
  let v = StoredValue::new(value);
  let checked = move || ctx.value.with(|cur| v.with_value(|v| cur == v));
  let is_disabled = move || ctx.disabled.get() || disabled.get();
  view! {
    <button
      type="button"
      role="radio"
      data-slot="radio-group-item"
      id=id
      value=v.get_value()
      class=class
      aria-checked=move || checked().to_string()
      data-state=move || if checked() { "checked" } else { "unchecked" }
      disabled=is_disabled
      on:click=move |_| {
        if !is_disabled() && !checked() {
          ctx.on_change.run(v.get_value());
        }
      }
      on:keydown=move |ev: web_sys::KeyboardEvent| {
        let step = match ev.key().as_str() {
          "ArrowRight" | "ArrowDown" => 1,
          "ArrowLeft" | "ArrowUp" => -1,
          _ => return,
        };
        // 方向键在这里是「移动选择」，不兼作页面滚动。
        ev.prevent_default();
        move_focus(&ev, step);
      }
    >
      {move || {
        checked()
          .then(|| {
            view! {
              <span
                data-slot="radio-group-indicator"
                data-state="checked"
                // 现代风的选中动画是平滑的 `md-check-pop`；`motion-check` 是像素风的逐格跳。
                class=if modern {
                  "md-check-pop relative flex items-center justify-center"
                } else {
                  "motion-check relative flex items-center justify-center"
                }
              >
                <span class=if modern { "md-radio-dot" } else { "pxl-radio-dot" }></span>
              </span>
            }
          })
      }}
    </button>
  }
}
