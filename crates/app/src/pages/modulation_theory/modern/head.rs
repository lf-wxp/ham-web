//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 静态标签 / 300px 载波监看。
//!
//! 复用 `ModernPageHead`：标题行经 `badge` 插槽放「等宽后缀 + 派生计数」
//! （`display: contents` 让它们直接参与标题行的 flex 排布），静态标签与载波监看
//! 进 `actions`，范围说明经 `children` 落进网格；视觉取值由 `49-modulation-theory.css`
//! 收紧到设计板，共享网格页头规则在 `09-page-head.css`。

use leptos::prelude::*;

use super::monitor::CarrierMonitor;
use super::summary_text;
use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::ui::{Badge, BadgeTone, TextValue};

#[component]
pub(super) fn MdtHead() -> impl IntoView {
  let badge = ViewFn::from(move || {
    view! {
      <span class="md-mdt-title-en md-mono">{move || t("knowledge.mdt-title-en")}</span>
      <span class="md-mdt-count md-mono">{move || summary_text()}</span>
    }
  });

  let actions = ViewFn::from(move || {
    view! {
      <div class="md-mdt-head-side">
        <div class="md-mdt-head-tags">
          <Badge>{move || t("exam.static-compile-time")}</Badge>
          <Badge tone=BadgeTone::Blue>{move || t("exam.reference-page-tag")}</Badge>
        </div>
        <CarrierMonitor />
      </div>
    }
  });

  view! {
    <ModernPageHead
      kicker=TextValue::i18n("knowledge.mdt-kicker")
      title=Signal::derive(move || t("knowledge.modulation-theory"))
      subtitle=Signal::derive(move || t("knowledge.how-information-is-loaded"))
      badge=badge
      actions=actions
    >
      <p class="md-mdt-scope">{move || t("knowledge.mdt-scope")}</p>
    </ModernPageHead>
  }
}
