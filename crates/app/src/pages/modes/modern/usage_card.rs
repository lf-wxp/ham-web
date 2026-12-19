//! 一张用途索引卡：序号 + 用途名 + 派生模式缩写 chips + 整句原文。
//!
//! 卡片不是按钮，chips 不是链接；用途名是 h3，整句说明逐字显示。

use ham_web_core::modes::usage_modes;
use leptos::prelude::*;

use super::ordinal;
use crate::data::kt_tracked;

#[component]
pub(super) fn UsageCard(index: usize, name: &'static str, text: &'static str) -> impl IntoView {
  let no = ordinal(index);
  let data_use = (index + 1).to_string();
  let chips = usage_modes(text)
    .into_iter()
    .map(|abbr| view! { <span class="md-dm-use-chip md-mono">{abbr}</span> })
    .collect_view();

  view! {
    <article class="md-dm-use" data-use=data_use>
      <span class="md-dm-use-no md-mono" aria-hidden="true">
        {no}
      </span>
      <div class="md-dm-use-main">
        <div class="md-dm-use-head">
          <h3 class="md-dm-use-name">{move || kt_tracked(name)}</h3>
          <span class="md-dm-use-chips">{chips}</span>
        </div>
        <p class="md-dm-use-text">{move || kt_tracked(text)}</p>
      </div>
    </article>
  }
}
