//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 静态标签 / 30MHz 覆盖尺 / 读屏替代。
//!
//! 复用 `ModernPageHead`：标题行经 `badge` 插槽放「等宽后缀 + 派生计数」（`display: contents`
//! 让它们直接参与标题行的 flex 排布），静态标签与覆盖尺进 `actions`，范围说明经 `children`
//! 落进网格；视觉取值由 `43-license-classes.css` 收紧到设计板。

use leptos::prelude::*;

use super::coverage::CoverageRuler;
use super::{summary_text, threshold_text};
use crate::i18n::{t, tf, tf_parts};
use crate::kit_modern::ModernPageHead;
use crate::ui::{Badge, BadgeTone, TextValue};

#[component]
pub(super) fn LicenseHead() -> impl IntoView {
  let badge = ViewFn::from(move || {
    view! {
      <span class="md-lc-title-mod md-mono">{move || t("knowledge.lc-title-mod")}</span>
      <span class="md-lc-count md-mono">{move || summary_text()}</span>
    }
  });

  let actions = ViewFn::from(move || {
    view! {
      <div class="md-lc-head-side">
        <div class="md-lc-head-tags">
          <Badge>{move || t("exam.static-compile-time")}</Badge>
          <Badge tone=BadgeTone::Blue>{move || t("knowledge.qcode-tag-index")}</Badge>
        </div>
        <CoverageRuler />
        <p class="sr-only">
          {move || {
            let threshold = threshold_text();
            tf(
              "knowledge.lc-cover-sr",
              &[&threshold, &threshold, &threshold],
            )
          }}
        </p>
      </div>
    }
  });

  view! {
    <ModernPageHead
      kicker=TextValue::i18n("knowledge.lc-kicker")
      title=Signal::derive(move || t("shell.a-b-c-license"))
      subtitle=Signal::derive(move || t("radio.frequency-range-power-limit"))
      badge=badge
      actions=actions
    >
      <p class="md-lc-scope">
        {move || {
          let parts = tf_parts("knowledge.lc-scope");
          let part = |i: usize| parts.get(i).cloned().unwrap_or_default();
          view! {
            {part(0)}
            <a href="/radio-law">{move || t("knowledge.radio-law")}</a>
            {part(1)}
            <a href="/license">{move || t("shell.licensing")}</a>
            {part(2)}
          }
        }}
      </p>
    </ModernPageHead>
  }
}
