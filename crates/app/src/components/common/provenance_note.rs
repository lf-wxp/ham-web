//! 溯源标注：页面底部一行「依据 XX，YYYY-MM 核对」。
//!
//! 依据文本走 `kt_tracked`（知识库文案），只有核心表里有条目的域才渲染 —— 来源没把握就不标。

use leptos::prelude::*;

use crate::data;
use crate::i18n::tf;

#[component]
pub fn ProvenanceNote(domain: &'static str) -> impl IntoView {
  let entry = data::use_provenance(domain);
  view! {
    {entry.map(|p| {
      view! {
        <p class="text-xs text-muted-foreground">
          {move || tf("common.provenance-line", &[&data::kt_tracked(p.source), p.checked_on])}
        </p>
      }
    })}
  }
}
