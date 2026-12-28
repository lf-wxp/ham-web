//! 页头：眉标 + 30px 标题 + 等宽后缀 + 4 组派生计数 + 副标题 + 导语 + 三步读法索引 +
//! 范围说明；右栏是 380px 实验台。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `98-measurement-lab.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的 `INTERACTIVE · 本地计算` / `SIG · TOOLS` /
//! `NO STORAGE · 不落盘` 签名徽标按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::READPATH;
use super::bench::MlabBench;
use super::labels::{demo_count_text, pitfall_count_text, segment_count_text, standard_count_text};
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn MlabHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(demo_count_text),
    Signal::derive(standard_count_text),
    Signal::derive(pitfall_count_text),
    Signal::derive(segment_count_text),
  ];
  let side = ViewFn::from(|| view! { <MlabBench /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-mlab-count md-mono",
        side: "md-mlab-head-side",
      }
      kicker=TextValue::i18n("knowledge.mlab-kicker")
      title=Signal::derive(move || t("measurement.lab-title"))
      subtitle=Signal::derive(move || t("measurement.lab-subtitle"))
      suffix=InstrumentSuffix {
        class: "md-mlab-title-en",
        text: Signal::derive(move || t("knowledge.mlab-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-mlab-head-main">
        <p class="md-mlab-intro">{move || t("knowledge.mlab-intro")}</p>
        <ModernReadPath path=ReadPath::Steps(&READPATH) />
        <p class="md-mlab-scope">
          <span class="md-mono md-mlab-scope-label" aria-hidden="true">
            {move || t("knowledge.anz-scope-label")}
          </span>
          <span class="md-mlab-scope-text">{move || t("knowledge.mlab-scope")}</span>
        </p>
      </div>
    </ModernInstrumentHead>
  }
}
