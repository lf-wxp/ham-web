//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 静态标签与类型分族面板。
//!
//! 复用 `ModernPageHead`：标题行经 `badge` 插槽放「等宽后缀 + 派生计数」
//! （`display: contents` 让它们直接参与标题行的 flex 排布），静态标签与
//! 类型分族进 `actions`，范围说明经 `children` 落进网格；视觉取值由
//! `48-modes.css` 收紧到设计板。

use leptos::prelude::*;

use super::cover::FamilyCover;
use super::{scope_text, summary_text};
use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::ui::{Badge, BadgeTone, TextValue};

#[component]
pub(super) fn ModesHead() -> impl IntoView {
  let badge = ViewFn::from(move || {
    view! {
      <span class="md-dm-title-en md-mono">{move || t("knowledge.dm-title-en")}</span>
      <span class="md-dm-count md-mono">{move || summary_text()}</span>
    }
  });

  let actions = ViewFn::from(move || {
    view! {
      <div class="md-dm-head-side">
        <div class="md-dm-head-tags">
          <Badge>{move || t("exam.static-compile-time")}</Badge>
          <Badge tone=BadgeTone::Blue>{move || t("exam.reference-page-tag")}</Badge>
        </div>
        <FamilyCover />
      </div>
    }
  });

  view! {
    <ModernPageHead
      kicker=TextValue::i18n("knowledge.dm-kicker")
      title=Signal::derive(move || t("shell.digital-modes"))
      subtitle=Signal::derive(move || t("knowledge.digital-voice-and-data"))
      badge=badge
      actions=actions
    >
      <p class="md-dm-scope">{move || scope_text()}</p>
    </ModernPageHead>
  }
}
