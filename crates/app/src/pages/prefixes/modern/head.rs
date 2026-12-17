//! 页头：眉标 + 标题 + 派生计数 + 副标题 + 范围说明 + 静态标签（`STATIC · 编译期` / `SIG · INDEX`）。
//!
//! 复用 `ModernPageHead`：计数进 `badge`、静态标签进 `actions`、范围说明进 `children`；
//! 视觉取值由 `31-prefixes.css` 的 `.md-pfx-page .md-page-head*` 收紧到设计板。

use leptos::prelude::*;

use super::summary_text;
use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::ui::{Badge, BadgeTone, TextValue};

#[component]
pub(super) fn PrefixesHead() -> impl IntoView {
  let badge = ViewFn::from(move || {
    view! {
      <span class="md-pfx-count md-mono">{move || summary_text()}</span>
    }
  });

  let actions = ViewFn::from(move || {
    view! {
      <div class="md-pfx-head-side">
        <div class="md-pfx-head-tags">
          <Badge>{move || t("exam.static-compile-time")}</Badge>
          <Badge tone=BadgeTone::Blue>
            {move || t("knowledge.qcode-tag-index")}
          </Badge>
        </div>
      </div>
    }
  });

  view! {
    <ModernPageHead
      kicker=TextValue::i18n("exam.prefixes-kicker")
      title=Signal::derive(move || t("shell.callsign-prefixes"))
      subtitle=Signal::derive(move || t("radio.itu-allocations-and-call-area-quiz"))
      badge=badge
      actions=actions
    >
      <p class="md-pfx-scope">
        {move || t("radio.callsign-structure-lives-on")}
        " "
        <a href="/callsign">{move || t("tools.callsign-knowledge")}</a>
      </p>
    </ModernPageHead>
  }
}
