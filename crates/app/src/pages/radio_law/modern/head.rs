//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 静态标签 / 双卷书脊 / 读屏替代。
//!
//! 复用 `ModernPageHead`：标题行经 `badge` 插槽放「等宽后缀 + 派生计数」，
//! 静态标签与书脊进 `actions`，范围说明经 `children` 落进网格；
//! 视觉取值由 `44-radio-law.css` 收紧到设计板。

use ham_web_core::radio_law::{anchor_example, laws};
use leptos::prelude::*;

use super::spines::VolumeSpines;
use super::{spine_sr_text, summary_text, title_mod_text};
use crate::i18n::{t, tf_around};
use crate::kit_modern::ModernPageHead;
use crate::ui::{Badge, BadgeTone, TextValue};

#[component]
pub(super) fn RadioLawHead() -> impl IntoView {
  let badge = ViewFn::from(move || {
    view! {
      <span class="md-rl-title-mod md-mono">{move || title_mod_text()}</span>
      <span class="md-rl-count md-mono">{move || summary_text()}</span>
    }
  });

  let actions = ViewFn::from(move || {
    view! {
      <div class="md-rl-head-side">
        <div class="md-rl-head-tags">
          <Badge>{move || t("exam.static-compile-time")}</Badge>
          <Badge tone=BadgeTone::Blue>{move || t("knowledge.qcode-tag-index")}</Badge>
        </div>
        <VolumeSpines />
        <p class="sr-only">
          {move || {
            laws()
              .iter()
              .map(spine_sr_text)
              .collect::<Vec<_>>()
              .join(" ")
          }}
        </p>
      </div>
    }
  });

  view! {
    <ModernPageHead
      kicker=TextValue::i18n("knowledge.rl-kicker")
      title=Signal::derive(move || t("knowledge.radio-law"))
      subtitle=Signal::derive(move || t("knowledge.radio-law-subtitle"))
      badge=badge
      actions=actions
    >
      <p class="md-rl-scope">
        {move || {
          let (before, after) = tf_around("knowledge.rl-scope");
          view! {
            {before}
            <code class="md-rl-code md-mono">{anchor_example()}</code>
            {after}
          }
        }}
      </p>
    </ModernPageHead>
  }
}
