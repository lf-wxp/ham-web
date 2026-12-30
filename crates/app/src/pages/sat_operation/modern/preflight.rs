//! 航前条：本页唯一外链（原生 `<a href="/satellites">`）与只读路由标记 `/satellites →`。
//!
//! 航前句三个界面词条逐字沿用旧页；不改写、不新增第二个链接。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn SoPreflight() -> impl IntoView {
  view! {
    <div class="md-so-preflight">
      <span class="md-mono md-so-preflight-label" aria-hidden="true">
        "PRE-FLIGHT"
      </span>
      <p class="md-so-preflight-text">
        {move || t("knowledge.first-go-to")}
        <a href="/satellites" class="md-so-preflight-link">
          {move || t("knowledge.amateur-satellites")}
        </a>
        {move || t("knowledge.to-look-up-pass")}
      </p>
      <span class="md-mono md-so-preflight-route" aria-hidden="true">
        "/satellites →"
      </span>
    </div>
  }
}
