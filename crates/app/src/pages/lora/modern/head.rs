//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 静态标签与 320px 三种数据网身份梯。
//!
//! 复用 `ModernPageHead`：标题行经 `badge` 插槽放「等宽后缀 + 派生计数」
//! （`display: contents` 让它们直接参与标题行的 flex 排布），静态标签与身份梯
//! 进 `actions`，范围说明经 `children` 落进共享网格；视觉取值由 `51-lora.css`
//! 收紧到设计板，共享网格页头规则在 `09-page-head.css`。

use leptos::prelude::*;

use super::layer_monitor::LayerMonitor;
use super::summary_text;
use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::ui::{Badge, BadgeTone, TextValue};

#[component]
pub(super) fn LorHead() -> impl IntoView {
  let badge = ViewFn::from(move || {
    view! {
      <span class="md-lor-title-en">{move || t("knowledge.lor-title-en")}</span>
      <span class="md-lor-count md-mono">{move || summary_text()}</span>
    }
  });

  let actions = ViewFn::from(move || {
    view! {
      <div class="md-lor-head-side">
        <div class="md-lor-head-tags">
          <Badge>{move || t("exam.static-compile-time")}</Badge>
          <Badge tone=BadgeTone::Blue>{move || t("exam.reference-page-tag")}</Badge>
        </div>
        <LayerMonitor />
      </div>
    }
  });

  view! {
    <ModernPageHead
      kicker=TextValue::i18n("knowledge.lor-kicker")
      title=Signal::derive(move || t("knowledge.lora-meshtastic-aredn"))
      subtitle=Signal::derive(move || t("knowledge.lora-meshtastic-aredn-subtitle"))
      badge=badge
      actions=actions
    >
      <p class="md-lor-scope">{move || t("knowledge.lor-scope")}</p>
    </ModernPageHead>
  }
}
