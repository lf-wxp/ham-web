//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 静态标签 / 30MHz 覆盖尺 / 读屏替代。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，覆盖尺与读屏替代进右栏，
//! 范围说明（含站内链接）作子节点；视觉取值由 `43-license-classes.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use leptos::prelude::*;

use super::coverage::CoverageRuler;
use super::{summary_text, threshold_text};
use crate::i18n::{t, tf, tf_parts};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn LicenseHead() -> impl IntoView {
  let side = ViewFn::from(|| {
    view! {
      <CoverageRuler />
      <p class="sr-only">
        {move || {
          let threshold = threshold_text();
          tf("knowledge.lc-cover-sr", &[&threshold, &threshold, &threshold])
        }}
      </p>
    }
  });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-lc-count md-mono",
        side: "md-lc-head-side",
      }
      kicker=TextValue::i18n("knowledge.lc-kicker")
      title=Signal::derive(move || t("shell.a-b-c-license"))
      subtitle=Signal::derive(move || t("radio.frequency-range-power-limit"))
      suffix=InstrumentSuffix {
        class: "md-lc-title-mod md-mono",
        text: Signal::derive(move || t("knowledge.lc-title-mod")),
      }
      counts=InstrumentCounts::Summary(Signal::derive(summary_text))
      side=side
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
    </ModernInstrumentHead>
  }
}
