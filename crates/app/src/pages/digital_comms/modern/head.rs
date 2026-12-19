//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 静态标签与 320px 星座监看。
//!
//! 复用 `ModernPageHead`：标题行经 `badge` 插槽放「等宽后缀 + 派生计数」
//! （`display: contents` 让它们直接参与标题行的 flex 排布），静态标签与星座监看
//! 进 `actions`，范围说明经 `children` 落进共享网格；视觉取值由
//! `50-digital-comms.css` 收紧到设计板，共享网格页头规则在 `09-page-head.css`。

use leptos::prelude::*;

use super::monitor::ConstellationMonitor;
use super::summary_text;
use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::ui::{Badge, BadgeTone, TextValue};

#[component]
pub(super) fn DcmHead() -> impl IntoView {
  let badge = ViewFn::from(move || {
    view! {
      <span class="md-dcm-title-en md-mono">{move || t("knowledge.dcm-title-en")}</span>
      <span class="md-dcm-count md-mono">{move || summary_text()}</span>
    }
  });

  let actions = ViewFn::from(move || {
    view! {
      <div class="md-dcm-head-side">
        <div class="md-dcm-head-tags">
          <Badge>{move || t("exam.static-compile-time")}</Badge>
          <Badge tone=BadgeTone::Blue>{move || t("exam.reference-page-tag")}</Badge>
        </div>
        <ConstellationMonitor />
      </div>
    }
  });

  view! {
    <ModernPageHead
      kicker=TextValue::i18n("knowledge.dcm-kicker")
      title=Signal::derive(move || t("knowledge.digital-communications"))
      subtitle=Signal::derive(move || t("knowledge.how-bits-travel-reliably"))
      badge=badge
      actions=actions
    >
      <p class="md-dcm-scope">{move || t("knowledge.dcm-scope")}</p>
    </ModernPageHead>
  }
}
