//! 知识页双语术语：只拆中文词头后的等宽后缀（如「载波 Carrier」「比特 Bit」）。
//! 宿主页负责挂载知识库词典和标题层级，译文到达时按完整译文重新判断是否拆分。

use ham_web_core::text::split_term;
use leptos::prelude::*;

use crate::data::kt_tracked;

#[component]
pub fn ModernTermName(term: &'static str) -> impl IntoView {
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
