//! 使用状态徽章：四档共宽描边，唯一主要用实描边，层级落在描边这个第二通道上。

use ham_web_core::bands::Usage;
use leptos::prelude::*;

#[component]
pub(super) fn UsageBadge(usage: Usage) -> impl IntoView {
  view! {
    <span class="md-bd-usage" data-usage=usage.slug()>
      {move || crate::i18n::t(usage.key())}
    </span>
  }
}
