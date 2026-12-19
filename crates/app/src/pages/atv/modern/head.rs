//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 三形态索引；右侧静态标签与测试卡监视器。
//!
//! 复用 `ModernPageHead`：标题行经 `badge` 插槽放「等宽后缀 + 派生计数」
//! （`display: contents` 让它们直接参与标题行的 flex 排布），静态标签与监视器进
//! `actions`，范围说明与三形态索引经 `children` 落进网格；视觉取值由
//! `46-atv.css` 收紧到设计板。

use leptos::prelude::*;

use super::index::AtvIndex;
use super::monitor::AtvMonitor;
use super::scope_text;
use super::summary_text;
use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::ui::{Badge, BadgeTone, TextValue};

#[component]
pub(super) fn AtvHead() -> impl IntoView {
  let badge = ViewFn::from(move || {
    view! {
      <span class="md-atv-title-en md-mono">{move || t("knowledge.atv-title-en")}</span>
      <span class="md-atv-count md-mono">{move || summary_text()}</span>
    }
  });

  let actions = ViewFn::from(move || {
    view! {
      <div class="md-atv-head-side">
        <div class="md-atv-head-tags">
          <Badge>{move || t("exam.static-compile-time")}</Badge>
          <Badge tone=BadgeTone::Blue>{move || t("exam.reference-page-tag")}</Badge>
        </div>
        <AtvMonitor />
      </div>
    }
  });

  view! {
    <ModernPageHead
      kicker=TextValue::i18n("knowledge.atv-kicker")
      title=Signal::derive(move || t("shell.amateur-tv"))
      subtitle=Signal::derive(move || t("knowledge.atv-amateur-television-datv"))
      badge=badge
      actions=actions
    >
      <p class="md-atv-scope">{move || scope_text()}</p>
      <AtvIndex />
    </ModernPageHead>
  }
}
