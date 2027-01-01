//! 金色警示条：把「具体以主管部门公布为准」放在频点之前，右侧出口去 `/bandplan`。
//!
//! 警示条底色只取 `--md-gold` 6% 混色；链接换行时缩进到图标之后（`<720`）。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon};

#[component]
pub(super) fn EmcommCaveatStrip() -> impl IntoView {
  view! {
    <div class="md-ew-caveat" role="note">
      <span class="md-ew-caveat-ico">
        <ModernIcon kind=MIcon::Alert />
      </span>
      <div class="md-ew-caveat-text">
        <b>{move || t("knowledge.emcomm-caveat-title")}</b>
        <span>{move || t("knowledge.emcomm-caveat-text")}</span>
      </div>
      <a class="md-ew-caveat-link" href="/bandplan">
        {move || t("shell.band-plan")}
        <ModernIcon kind=MIcon::ArrowRight />
      </a>
    </div>
  }
}
