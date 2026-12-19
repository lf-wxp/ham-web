//! 双语术语标题：把 `kt_tracked` 的原文拆成词头 + 等宽小字后缀。
//!
//! 渲染的是 `kt_tracked` 的完整译文：中文原文 `载波 Carrier` 拆成「载波」+
//! `Carrier`，`调制指数 m / β` 拆成「调制指数」+ `m / β`；英 / 西语译文保持
//! 整段（没有中文词头时不做拆分），术语本身不丢字。

use ham_web_core::modulation_theory::split_term;
use leptos::prelude::*;

use crate::data::kt_tracked;

#[component]
pub(super) fn TermName(term: &'static str) -> impl IntoView {
  view! {
    {move || {
      let mut localized = kt_tracked(term);
      let (head, tail) = split_term(&localized);
      match tail {
        Some(tail) => {
          let tail = tail.to_owned();
          localized.truncate(head.len());
          view! {
            {localized}
            " "
            <i class="md-mono">{tail}</i>
          }
            .into_any()
        }
        None => view! { {localized} }.into_any(),
      }
    }}
  }
}
