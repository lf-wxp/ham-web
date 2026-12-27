//! 页头：眉标 + 30px 标题 + 等宽后缀 + 4 组派生计数 + 副标题 + 导语 + 四步读法索引 +
//! 范围说明；右栏是 360px 双端口测试台。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `95-vna.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的 `STATIC · 编译期` / `SIG · TOOLS` /
//! `NO INPUT · 只读` 签名徽标按「设计期说明文字不进产品页」的口径不进产品。顺序与设计板一致：
//! 导语 → 读法索引 → 范围说明（`<1024` 双端口台落到三者之后）。

use leptos::prelude::*;

use super::READPATH;
use super::bench::VnaBench;
use super::labels::{concept_count_text, segment_count_text, step_count_text, use_count_text};
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn VnaHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(concept_count_text),
    Signal::derive(step_count_text),
    Signal::derive(use_count_text),
    Signal::derive(segment_count_text),
  ];
  let side = ViewFn::from(|| view! { <VnaBench /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-vna-count md-mono",
        side: "md-vna-head-side",
      }
      kicker=TextValue::i18n("knowledge.vna-kicker")
      title=Signal::derive(move || t("knowledge.vna-vector-network-analyzer"))
      subtitle=Signal::derive(move || t("knowledge.calibration-methods-and-antenna"))
      suffix=InstrumentSuffix {
        class: "md-vna-title-en",
        text: Signal::derive(move || t("knowledge.vna-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-vna-head-main">
        <p class="md-vna-intro">{move || t("knowledge.vna-intro")}</p>
        <ModernReadPath path=ReadPath::FourSteps(&READPATH) />
        <p class="md-vna-scope">
          <span class="md-mono md-vna-scope-label" aria-hidden="true">
            {move || t("knowledge.anz-scope-label")}
          </span>
          <span class="md-vna-scope-text">{move || t("knowledge.vna-scope")}</span>
        </p>
      </div>
    </ModernInstrumentHead>
  }
}
