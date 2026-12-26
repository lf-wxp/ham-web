//! 页头：眉标 + 30px 标题 + 等宽后缀 + 4 组派生计数 + 副标题 + 导语 + 四档读法 +
//! 范围说明；右栏是 360px 四题索引。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；设计板的 `STATIC · 编译期` / `SIG · READ` /
//! `necpp · 14.2 MHz 核对` 签名徽标按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::head_side::AtpHeadSide;
use super::labels::{concept_count_text, segment_count_text, tip_count_text, topic_count_text};
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath, ReadPathItem};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

const READPATH: [ReadPathItem; 4] = [
  ("01", "knowledge.atp-readpath-radials", "blue"),
  ("02", "knowledge.atp-readpath-traps", "gold"),
  ("03", "knowledge.atp-readpath-lpda", "green"),
  ("04", "knowledge.atp-readpath-gain", "accent"),
];

#[component]
pub(super) fn AtpHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(topic_count_text),
    Signal::derive(concept_count_text),
    Signal::derive(tip_count_text),
    Signal::derive(segment_count_text),
  ];
  let side = ViewFn::from(|| view! { <AtpHeadSide /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-atp-count md-mono",
        side: "md-atp-head-side",
      }
      kicker=TextValue::i18n("knowledge.atp-kicker")
      title=Signal::derive(move || t("shell.antenna-topics"))
      subtitle=Signal::derive(move || t("knowledge.antenna-topics-subtitle"))
      suffix=InstrumentSuffix {
        class: "md-atp-title-en",
        text: Signal::derive(move || t("knowledge.atp-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-atp-head-main">
        <p class="md-atp-intro">{move || t("knowledge.atp-intro")}</p>
        <ModernReadPath path=ReadPath::FourSteps(&READPATH) />
        <p class="md-atp-scope">
          <span class="md-mono md-atp-scope-label">"SCOPE"</span>
          <span class="md-atp-scope-text">{move || t("knowledge.atp-scope")}</span>
        </p>
      </div>
    </ModernInstrumentHead>
  }
}
