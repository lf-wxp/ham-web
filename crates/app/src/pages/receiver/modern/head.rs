//! 页头：眉标 + 30px 标题 + 等宽后缀 + 4 组派生计数 + 副标题 + 导语 +
//! 三步读法索引 + 范围说明；右栏是 380px 信号窗口。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `103-receiver.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的签名徽标（`STATIC · 编译期` /
//! `SIG · READ` / `NO INPUT · 只读`）按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::READPATH;
use super::labels::{
  intro_text, metric_count_text, noise_count_text, segment_count_text, tip_count_text,
};
use super::window::RcvWindow;
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn RcvHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(metric_count_text),
    Signal::derive(noise_count_text),
    Signal::derive(tip_count_text),
    Signal::derive(segment_count_text),
  ];
  let side = ViewFn::from(|| view! { <RcvWindow /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-rcv-count md-mono",
        side: "md-rcv-head-side",
      }
      kicker=TextValue::i18n("knowledge.rcv-kicker")
      title=Signal::derive(move || t("shell.receiver-specs"))
      subtitle=Signal::derive(move || t("knowledge.sensitivity-selectivity-dynamic-range"))
      suffix=InstrumentSuffix {
        class: "md-rcv-title-en",
        text: Signal::derive(move || t("knowledge.rcv-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-rcv-head-main">
        <p class="md-rcv-intro">{move || intro_text()}</p>
        <ModernReadPath path=ReadPath::Steps(&READPATH) />
        <p class="md-rcv-scope">
          <span class="md-mono md-rcv-scope-label" aria-hidden="true">
            {move || t("knowledge.anz-scope-label")}
          </span>
          <span class="md-rcv-scope-text">{move || t("knowledge.rcv-scope")}</span>
        </p>
      </div>
    </ModernInstrumentHead>
  }
}
