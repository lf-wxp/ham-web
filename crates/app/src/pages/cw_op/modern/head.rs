//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生读数 + 副标题 + 范围说明 + 静态标签 / 包络 / 注。
//!
//! 复用 `ModernPageHead`：标题行经 `badge` 插槽放「等宽后缀 + 派生读数」（`display: contents`
//! 让它们直接参与标题行的 flex 排布），静态标签、装饰包络与注进 `actions`，范围说明经
//! `children` 落进网格；视觉取值由 `40-cw.css` 收紧到设计板。

use leptos::prelude::*;

use super::envelope::CwEnvelope;
use super::summary_text;
use crate::i18n::{t, tf_parts};
use crate::kit_modern::ModernPageHead;
use crate::ui::{Badge, BadgeTone, TextValue};

#[component]
pub(super) fn CwHead() -> impl IntoView {
  let badge = ViewFn::from(move || {
    view! {
      <span class="md-cw-title-mod md-mono">{move || t("knowledge.cw-title-mod")}</span>
      <span class="md-cw-count md-mono">{move || summary_text()}</span>
    }
  });

  let actions = ViewFn::from(move || {
    view! {
      <div class="md-cw-head-side">
        <div class="md-cw-head-tags">
          <Badge>{move || t("exam.static-compile-time")}</Badge>
          <Badge tone=BadgeTone::Blue>{move || t("knowledge.qcode-tag-index")}</Badge>
        </div>
        <CwEnvelope />
        <span class="md-cw-head-note">{move || t("knowledge.cw-head-note")}</span>
      </div>
    }
  });

  view! {
    <ModernPageHead
      kicker=TextValue::i18n("knowledge.cw-kicker")
      title=Signal::derive(move || t("knowledge.cw-title"))
      subtitle=Signal::derive(move || t("knowledge.common-abbreviations-operating-etiquette"))
      badge=badge
      actions=actions
    >
      <p class="md-cw-scope">
        {move || {
          let parts = tf_parts("knowledge.cw-scope");
          let part = |i: usize| parts.get(i).cloned().unwrap_or_default();
          view! {
            {part(0)}
            <a href="/morse">{move || t("shell.morse-code")}</a>
            {part(1)}
            <a href="/rst">{move || t("radio.rst")}</a>
            {part(2)}
          }
        }}
      </p>
    </ModernPageHead>
  }
}
