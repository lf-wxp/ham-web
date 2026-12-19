//! 一张共用底座卡：名称 + 许可 / 机制标签 + 类型 + 概念原文 + 供给的模式 chips。
//!
//! 底座卡不是按钮，chips 不是链接；名称、标签、原文与供给关系是唯一语义来源。

use ham_web_core::modern_digital_modes::Foundation;
use leptos::prelude::*;

use super::FoundationMeta;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn FoundationCard(
  foundation: Foundation,
  meta: &'static FoundationMeta,
) -> impl IntoView {
  let Foundation { name, desc, feeds } = foundation;
  let tone = meta.tone;
  let tag_key = meta.tag_key;
  let tag_tone = meta.tag_tone;
  let kind_key = meta.kind_key;

  view! {
    <article class="md-mdm-found" data-tone=tone>
      <header class="md-mdm-found-head">
        <h3 class="md-mdm-found-name">{move || kt_tracked(name)}</h3>
        <span class="md-mdm-found-tag" data-tone=tag_tone>{move || t(tag_key)}</span>
        <span class="md-mdm-found-kind">{move || t(kind_key)}</span>
      </header>
      <p class="md-mdm-found-desc">{move || kt_tracked(desc)}</p>
      <div class="md-mdm-found-foot">
        <span class="md-mdm-found-label">{move || t("knowledge.mdm-found-feed")}</span>
        {feeds
          .into_iter()
          .map(|mode| {
            view! { <span class="md-mdm-found-chip md-mono">{move || kt_tracked(mode)}</span> }
          })
          .collect_view()}
      </div>
    </article>
  }
}
