//! 页头：眉标 + 30px 标题 + 等宽后缀 + 派生计数 + 副标题 + 范围说明 +
//! 318px 频谱 · 瀑布监看与 I/Q 正交环。
//!
//! 页头骨架走共享 `ModernInstrumentHead`（与 RTTY / 数字语音组网 / DSP / FT8 等 19 张仪器页
//! 同一实现）：标题行放「等宽后缀 + 派生计数」，监看进右栏，范围说明作子节点；视觉取值由
//! `56-sdr.css` 收紧到设计板，共享网格页头规则在 `09-page-head.css`。

use leptos::prelude::*;

use super::monitor::SdrMonitor;
use super::{SUMMARY, count_text};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn SdrHead() -> impl IntoView {
  let groups: Vec<Signal<String>> = SUMMARY
    .into_iter()
    .map(|(kind, count)| Signal::derive(move || count_text(kind, count)))
    .collect();
  let side = ViewFn::from(|| view! { <SdrMonitor /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-sdr-count md-mono",
        side: "md-sdr-head-side",
      }
      kicker=TextValue::i18n("knowledge.sdr-kicker")
      title=Signal::derive(move || t("shell.software-defined-radio-title"))
      subtitle=Signal::derive(move || t("radio.concepts-architecture-common-software"))
      suffix=InstrumentSuffix {
        class: "md-sdr-title-en",
        text: Signal::derive(move || t("knowledge.sdr-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <p class="md-sdr-scope">{move || t("knowledge.sdr-scope")}</p>
    </ModernInstrumentHead>
  }
}
