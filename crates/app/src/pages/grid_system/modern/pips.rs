//! 4 格层级 pips：第 n 级亮前 n 格（只表层级深度，不表面积；读屏不读）。

use leptos::prelude::*;

#[component]
pub(super) fn GrPips(level: usize) -> impl IntoView {
  let cells = (0..4)
    .map(|index| {
      let on = if index <= level { "1" } else { "0" };
      view! { <i data-on=on></i> }
    })
    .collect_view();
  view! { <span class="md-gr-pips" aria-hidden="true">{cells}</span> }
}
