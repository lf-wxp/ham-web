//! 04 的一张互联网语音网关卡：序号 + 名称 + 说明原文 + 底部身份 chips。

use ham_web_core::repeater::{INTERNET_GATEWAYS, INTERNET_TAGS};
use leptos::prelude::*;

use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn RptVoipCard(index: usize) -> impl IntoView {
  let (name, desc) = INTERNET_GATEWAYS
    .get(index)
    .copied()
    .unwrap_or(INTERNET_GATEWAYS[0]);
  let tags = INTERNET_TAGS.get(index).copied().unwrap_or(&[]);
  let tag_views = tags
    .iter()
    .map(|tag| {
      let text = *tag;
      view! { <span class="md-rpt-chip">{move || kt_tracked(text)}</span> }
    })
    .collect_view();

  view! {
    <article class="md-rpt-gw">
      <div class="md-rpt-gw-top">
        <span class="md-rpt-no md-mono" aria-hidden="true">
          {format!("{:02}", index + 1)}
        </span>
        <h3 class="md-rpt-gw-name">{name}</h3>
      </div>
      <p class="md-rpt-gw-desc">{move || kt_tracked(desc)}</p>
      <div class="md-rpt-gw-foot">
        <span class="md-rpt-field-label">{move || t("knowledge.rpt-voip-id")}</span>
        {tag_views}
      </div>
    </article>
  }
}
