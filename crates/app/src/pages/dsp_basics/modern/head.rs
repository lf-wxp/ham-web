//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 308px 采样监看（三条迹线 + 奈奎斯特闸）。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：标题行放「等宽后缀 + 派生计数」，采样监看进右栏，
//! 范围说明作子节点；视觉取值由 `52-dsp.css` 收紧到设计板，共享网格页头规则在
//! `09-page-head.css`。

use leptos::prelude::*;

use super::monitor::SamplingMonitor;
use super::{SUMMARY, count_text};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn DspHead() -> impl IntoView {
  let groups: Vec<Signal<String>> = SUMMARY
    .into_iter()
    .map(|(kind, count)| Signal::derive(move || count_text(kind, count)))
    .collect();
  let side = ViewFn::from(|| view! { <SamplingMonitor /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-dsp-count md-mono",
        side: "md-dsp-head-side",
      }
      kicker=TextValue::i18n("knowledge.dsp-kicker")
      title=Signal::derive(move || t("knowledge.dsp-fundamentals"))
      subtitle=Signal::derive(move || t("knowledge.sampling-quantization-fft-filtering"))
      suffix=InstrumentSuffix {
        class: "md-dsp-title-en",
        text: Signal::derive(move || t("knowledge.dsp-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-dsp-scope">{move || t("knowledge.dsp-scope")}</p>
    </ModernInstrumentHead>
  }
}
