//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 静态标签 / 双卷书脊 / 读屏替代。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，书脊与读屏替代进右栏，
//! 范围说明（含等宽示例）作子节点；视觉取值由 `44-radio-law.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use ham_web_core::radio_law::{anchor_example, laws};
use leptos::prelude::*;

use super::spines::VolumeSpines;
use super::{spine_sr_text, summary_text, title_mod_text};
use crate::i18n::{t, tf_around};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn RadioLawHead() -> impl IntoView {
  let side = ViewFn::from(|| {
    view! {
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
    }
  });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-rl-count md-mono",
        side: "md-rl-head-side",
      }
      kicker=TextValue::i18n("knowledge.rl-kicker")
      title=Signal::derive(move || t("knowledge.radio-law"))
      subtitle=Signal::derive(move || t("knowledge.radio-law-subtitle"))
      suffix=InstrumentSuffix {
        class: "md-rl-title-mod md-mono",
        text: Signal::derive(title_mod_text),
      }
      counts=InstrumentCounts::Summary(Signal::derive(summary_text))
      side=side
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
    </ModernInstrumentHead>
  }
}
