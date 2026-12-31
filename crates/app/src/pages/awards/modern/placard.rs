//! 奖状墙第 8 格：登记卡（谁颁发 / WHO ISSUES）。
//!
//! 四家机构由 `ham_web_core::awards::issuer_groups()` 派生：条数降序、同数按首次出现；
//! 每行有机构色块计数与奖项列表。宽屏 2×2、窄屏单列；颜色只标颁发机构，不表示难度或先后。

use ham_web_core::awards::issuer_groups;
use leptos::prelude::*;

use super::labels::issuer_count_text;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn AwPlacard() -> impl IntoView {
  let groups = issuer_groups();
  view! {
    <aside class="md-aw-placard" aria-label=move || t("knowledge.aw-placard-aria")>
      <div class="md-aw-placard-head">
        <span class="md-mono">{move || t("knowledge.aw-placard-kicker")}</span>
        <span class="md-mono">{move || issuer_count_text()}</span>
      </div>
      <h3>{move || t("knowledge.aw-placard-title")}</h3>
      <div class="md-aw-issuers">
        {groups
          .iter()
          .map(|group| {
            let name = group.name;
            let tone = group.tone;
            let count = group.count;
            let awards = group.awards.join(" · ");
            view! {
              <div class="md-aw-issuer-row" data-tone=tone>
                <span class="md-aw-issuer-name">{move || kt_tracked(name)}</span>
                <span class="md-aw-issuer-bar" aria-hidden="true">
                  {(0..count).map(|_| view! { <i></i> }).collect_view()}
                </span>
                <b class="md-mono">{count}</b>
                <span class="md-aw-issuer-list md-mono">{awards}</span>
              </div>
            }
          })
          .collect_view()}
      </div>
      <p class="md-aw-placard-note">{move || t("knowledge.aw-placard-note")}</p>
    </aside>
  }
}
