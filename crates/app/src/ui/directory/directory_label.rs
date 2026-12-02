//! 目录行中间那一段：色点、标签、计数 / 尾注。父项与子项共用，避免两套排版。

use leptos::prelude::*;

use crate::ui::Tooltip;
use crate::ui::control::TextValue;

pub(super) fn directory_label(
  modern: bool,
  label: TextValue,
  tip: Option<TextValue>,
  leading_class: Option<String>,
  count: Option<Signal<usize>>,
  meta: Option<TextValue>,
) -> impl IntoView {
  let count_class = if modern {
    "md-dir-count"
  } else {
    "ml-auto text-xs tabular-nums"
  };
  let text = move || label.get();
  let text_el = if let Some(tip) = tip {
    view! {
      <Tooltip class="min-w-0 flex-1" label=tip>
        <span class="min-w-0 w-full truncate">{text}</span>
      </Tooltip>
    }
    .into_any()
  } else {
    view! { <span class="min-w-0 flex-1 truncate">{text}</span> }.into_any()
  };
  view! {
    {leading_class.map(|c| {
      view! { <span class=format!("size-2 shrink-0 {c}") aria-hidden="true"></span> }
    })}
    {text_el}
    {count.map(|n| view! { <span class=count_class>{move || n.get()}</span> })}
    {meta.map(|m| view! { <span class=count_class>{move || m.get()}</span> })}
  }
}
