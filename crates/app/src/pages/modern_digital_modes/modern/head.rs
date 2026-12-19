//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 静态标签与用途分流。
//!
//! 复用 `ModernPageHead`：标题行经 `badge` 插槽放「等宽后缀 + 派生计数」
//! （`display: contents` 让它们直接参与标题行的 flex 排布），静态标签与
//! 用途分流进 `actions`，范围说明经 `children` 落进网格；视觉取值由
//! `47-modern-digital-modes.css` 收紧到设计板。

use leptos::prelude::*;

use super::routes_panel::RoutesPanel;
use super::summary_text;
use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::ui::{Badge, BadgeTone, TextValue};

#[component]
pub(super) fn MdmHead() -> impl IntoView {
  let badge = ViewFn::from(move || {
    view! {
      <span class="md-mdm-title-en md-mono">{move || t("knowledge.mdm-title-en")}</span>
      <span class="md-mdm-count md-mono">{move || summary_text()}</span>
    }
  });

  let actions = ViewFn::from(move || {
    view! {
      <div class="md-mdm-head-side">
        <div class="md-mdm-head-tags">
          <Badge>{move || t("exam.static-compile-time")}</Badge>
          <Badge tone=BadgeTone::Blue>{move || t("exam.reference-page-tag")}</Badge>
        </div>
        <RoutesPanel />
      </div>
    }
  });

  view! {
    <ModernPageHead
      kicker=TextValue::i18n("knowledge.mdm-kicker")
      title=Signal::derive(move || t("knowledge.modern-digital-modes"))
      subtitle=Signal::derive(move || t("knowledge.modern-digital-modes-subtitle"))
      badge=badge
      actions=actions
    >
      <p class="md-mdm-scope">{move || t("knowledge.mdm-scope")}</p>
    </ModernPageHead>
  }
}
