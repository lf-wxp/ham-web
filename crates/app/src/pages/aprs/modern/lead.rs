//! 报告链导语（01 APRS）：系统名 + 角色词 + 英文全称 + 原文整句。
//!
//! 术语与说明取自 `APRS_CONCEPTS[APR_LEAD.concept]`（经知识库词典），角色词与英文全称
//! 来自 `APR_LEAD`（呈现派生）；导语是整块面板的系统身份，不是第五张链路卡。

use ham_web_core::aprs::{APR_LEAD, APRS_CONCEPTS};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::translated;

#[component]
pub(super) fn LeadCard() -> impl IntoView {
  let (name, text) = APRS_CONCEPTS[APR_LEAD.concept];
  let role = APR_LEAD.role;
  let no = format_ordinal(0);
  let label_id = "md-apr-lead-name";

  view! {
    <article class="md-apr-lead" aria-labelledby=label_id>
      <header class="md-apr-lead-head">
        <span class="md-apr-lead-no md-mono" aria-hidden="true">{no}</span>
        <h3 class="md-apr-lead-name" id=label_id>{translated(name)}</h3>
        <span class="md-apr-lead-role">{translated(role.label())}</span>
        <span class="md-apr-lead-en md-mono">{APR_LEAD.en}</span>
      </header>
      <p class="md-apr-lead-text">{translated(text)}</p>
    </article>
  }
}
