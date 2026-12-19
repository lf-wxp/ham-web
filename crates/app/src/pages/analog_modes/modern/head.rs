//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 静态标签 / 5 行带宽谱。
//!
//! 复用 `ModernPageHead`：标题行经 `badge` 插槽放「等宽后缀 + 派生计数」（`display: contents`
//! 让它们直接参与标题行的 flex 排布），静态标签与带宽谱进 `actions`，范围说明经
//! `children` 落进网格；视觉取值由 `45-analog-modes.css` 收紧到设计板。

use leptos::prelude::*;

use super::spectrum::BandSpectrum;
use super::summary_text;
use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::ui::{Badge, BadgeTone, TextValue};

#[component]
pub(super) fn AnalogHead() -> impl IntoView {
  let badge = ViewFn::from(move || {
    view! {
      <span class="md-am-title-en md-mono">{move || t("knowledge.am-title-en")}</span>
      <span class="md-am-count md-mono">{move || summary_text()}</span>
    }
  });

  let actions = ViewFn::from(move || {
    view! {
      <div class="md-am-head-side">
        <div class="md-am-head-tags">
          <Badge>{move || t("exam.static-compile-time")}</Badge>
          <Badge tone=BadgeTone::Blue>{move || t("exam.reference-page-tag")}</Badge>
        </div>
        <BandSpectrum />
      </div>
    }
  });

  view! {
    <ModernPageHead
      kicker=TextValue::i18n("knowledge.am-kicker")
      title=Signal::derive(move || t("shell.analog-modes"))
      subtitle=Signal::derive(move || t("knowledge.cw-ssb-am-fm"))
      badge=badge
      actions=actions
    >
      <p class="md-am-scope">{move || t("knowledge.am-scope")}</p>
    </ModernPageHead>
  }
}
