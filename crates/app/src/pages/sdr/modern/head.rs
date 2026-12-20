//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 318px 频谱 · 瀑布监看与 I/Q 正交环。
//!
//! 复用 `ModernPageHead`：标题行经 `badge` 插槽放「等宽后缀 + 派生计数」
//! （`display: contents` 让它们直接参与标题行的 flex 排布），监看进 `actions`，
//! 范围说明经 `children` 落进共享网格；视觉取值由 `56-sdr.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。

use leptos::prelude::*;

use super::monitor::SdrMonitor;
use super::{SUMMARY, count_text};
use crate::i18n::t;
use crate::kit_modern::{ModernCountSpans, ModernPageHead};
use crate::ui::TextValue;

#[component]
pub(super) fn SdrHead() -> impl IntoView {
  let badge = ViewFn::from(move || {
    let groups = SUMMARY
      .into_iter()
      .map(|(kind, count)| Signal::derive(move || count_text(kind, count)))
      .collect();
    view! {
      <span class="md-sdr-title-en">{move || t("knowledge.sdr-title-en")}</span>
      <ModernCountSpans class="md-sdr-count md-mono" groups=groups />
    }
  });

  let actions = ViewFn::from(move || {
    view! {
      <div class="md-sdr-head-side">
        <SdrMonitor />
      </div>
    }
  });

  view! {
    <ModernPageHead
      kicker=TextValue::i18n("knowledge.sdr-kicker")
      title=Signal::derive(move || t("shell.software-defined-radio-title"))
      subtitle=Signal::derive(move || t("radio.concepts-architecture-common-software"))
      badge=badge
      actions=actions
    >
      <p class="md-sdr-scope">{move || t("knowledge.sdr-scope")}</p>
    </ModernPageHead>
  }
}
