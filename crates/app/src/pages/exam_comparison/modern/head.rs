//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 + 静态标签 / 刻度 / 注。
//!
//! 复用 `ModernPageHead`：标题行经 `badge` 插槽放「码位后缀 + 派生计数」（`display: contents`
//! 让它们直接参与标题行的 flex 排布），静态标签、装饰刻度与注进 `actions`，范围说明经
//! `children` 落进网格；视觉取值由 `42-exam-comparison.css` 收紧到设计板。

use leptos::prelude::*;

use super::codes_text;
use super::ribbon::TierRibbon;
use super::summary_text;
use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::ui::{Badge, BadgeTone, TextValue};

#[component]
pub(super) fn ExamComparisonHead() -> impl IntoView {
  let badge = ViewFn::from(move || {
    view! {
      <span class="md-ec-title-mod md-mono">{codes_text()}</span>
      <span class="md-ec-count md-mono">{move || summary_text()}</span>
    }
  });

  let actions = ViewFn::from(move || {
    view! {
      <div class="md-ec-head-side">
        <div class="md-ec-head-tags">
          <Badge>{move || t("exam.static-compile-time")}</Badge>
          <Badge tone=BadgeTone::Blue>
            {move || t("knowledge.qcode-tag-index")}
          </Badge>
        </div>
        <TierRibbon />
        <span class="md-ec-head-note">
          {move || t("knowledge.exam-comparison-head-note")}
        </span>
      </div>
    }
  });

  view! {
    <ModernPageHead
      kicker=TextValue::i18n("knowledge.exam-comparison-kicker")
      title=Signal::derive(move || t("knowledge.exam-comparison"))
      subtitle=Signal::derive(move || t("knowledge.exam-comparison-subtitle"))
      badge=badge
      actions=actions
    >
      <p class="md-ec-scope">
        {move || t("knowledge.exam-comparison-hint")}
      </p>
    </ModernPageHead>
  }
}
