//! 标尺的一格：顶部 3px 分区色条 + 两位分区号 + 实体数；空区斜纹、0 实体，选中 accent。
//!
//! 键盘：roving tabindex；方向键按实际列数（CQ 10 / ITU 桌面 15、`<720` 10）移动焦点，
//! Home / End 到首尾；只移动焦点不自动选中，Enter / Space 由原生按钮触发选中。

use ham_web_core::zone::zone_color;
use leptos::prelude::*;
use wasm_bindgen::JsCast;

use super::state::ZoneState;
use super::{cell_aria_label, zone_max, zone_pad};

/// 方向键移动焦点：按网格当前 `grid-template-columns` 的实际列数换算上下行。
fn move_focus(ev: &web_sys::KeyboardEvent, zone: u8) {
  let key = ev.key();
  if !matches!(
    key.as_str(),
    "ArrowLeft" | "ArrowRight" | "ArrowUp" | "ArrowDown" | "Home" | "End"
  ) {
    return;
  }
  let Some(target) = ev
    .target()
    .and_then(|t| t.dyn_into::<web_sys::Element>().ok())
  else {
    return;
  };
  let Ok(Some(grid)) = target.closest("[data-zn-grid]") else {
    return;
  };
  let Ok(nodes) = grid.query_selector_all("[data-zn-cell]") else {
    return;
  };
  let cols = grid_columns(&grid).max(1) as isize;
  // 标尺连空区也保留，分区号与节点下标始终相差一。
  let index = isize::from(zone) - 1;
  let next = match key.as_str() {
    "Home" => 0,
    "End" => nodes.length() as isize - 1,
    "ArrowLeft" => index - 1,
    "ArrowRight" => index + 1,
    "ArrowUp" => index - cols,
    "ArrowDown" => index + cols,
    _ => return,
  };
  ev.prevent_default();
  if let Ok(index) = u32::try_from(next)
    && let Some(node) = nodes.item(index)
    && let Ok(cell) = node.dyn_into::<web_sys::HtmlElement>()
  {
    let _ = cell.focus();
  }
}

/// 当前实际列数：`getComputedStyle(grid).gridTemplateColumns` 已展开为逐列轨道宽度。
fn grid_columns(grid: &web_sys::Element) -> usize {
  let Ok(Some(style)) = crate::util::window().get_computed_style(grid) else {
    return 10;
  };
  let value = style
    .get_property_value("grid-template-columns")
    .unwrap_or_default();
  let count = value.split_whitespace().filter(|s| !s.is_empty()).count();
  if count == 0 { 10 } else { count }
}

#[component]
pub(super) fn ZnRulerCell(state: ZoneState, cq: bool, zone: u8, count: usize) -> impl IntoView {
  let color = zone_color(zone, zone_max(cq));
  let label = move || cell_aria_label(cq, zone, count);
  let on = move || state.is_cq.get() == cq && state.selected.get() == Some(zone);
  let tabindex = move || {
    let focusable = state.is_cq.get() == cq && state.ruler_focus.get() == zone;
    if focusable { "0" } else { "-1" }
  };

  view! {
    <button
      type="button"
      class="md-zn-cell"
      data-zn-cell=""
      data-zone=zone.to_string()
      data-zone-count=count.to_string()
      data-empty=(count == 0).then_some("1")
      data-on=move || on().then_some("1")
      aria-pressed=move || on().to_string()
      aria-label=label
      tabindex=tabindex
      style=format!("--zn-zc: {color}")
      on:click=move |_| state.select_zone.run(zone)
      on:focus=move |_| state.ruler_focus.set(zone)
      on:keydown=move |ev| move_focus(&ev, zone)
    >
      <span class="md-zn-cell-bar" aria-hidden="true"></span>
      <span class="md-zn-cell-no md-mono">{zone_pad(zone)}</span>
      <span class="md-zn-cell-count md-mono">{count}</span>
    </button>
  }
}
