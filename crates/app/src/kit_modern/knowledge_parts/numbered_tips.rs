use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::translated;

/// 纯正文的操作提醒。范围说明和边界条留在各自面板的列表之外。
#[component]
pub fn ModernNumberedTips(
  class: &'static str,
  row_class: &'static str,
  number_class: &'static str,
  tips: &'static [&'static str],
  #[prop(optional)] decorative_number: bool,
) -> impl IntoView {
  let rows = tips
    .iter()
    .enumerate()
    .map(|(index, &text)| {
      view! {
        <li class=row_class>
          <span class=number_class aria-hidden=decorative_number.then_some("true")>
            {format_ordinal(index)}
          </span>
          <p>{translated(text)}</p>
        </li>
      }
    })
    .collect_view();

  view! { <ol class=class>{rows}</ol> }
}
