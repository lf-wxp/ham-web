//! 页头：眉标 + 30px 标题 + 等宽后缀 + 4 组派生计数 + 副标题 + 范围说明 + 四档读法索引；
//! 右栏是 340px 接头剖面与安装五步速览。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `93-connectors.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的 `STATIC · 编译期` / `SIG · READ`
//! 签名徽标按「设计期说明文字不进产品页」的口径不进产品，只保留领域标签 `50 Ω / 75 Ω`。

use leptos::prelude::*;

use super::head_side::CnHeadSide;
use super::{
  READPATH, cable_count_text, connector_count_text, scope_text, segment_count_text, tip_count_text,
};
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn CnHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(connector_count_text),
    Signal::derive(cable_count_text),
    Signal::derive(tip_count_text),
    Signal::derive(segment_count_text),
  ];
  let side = ViewFn::from(|| view! { <CnHeadSide /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-cn-count md-mono",
        side: "md-cn-head-side",
      }
      kicker=TextValue::i18n("knowledge.cn-kicker")
      title=Signal::derive(move || t("knowledge.cables-and-connectors"))
      subtitle=Signal::derive(move || t("knowledge.cable-selection-rf-connectors"))
      suffix=InstrumentSuffix {
        class: "md-cn-title-en",
        text: Signal::derive(move || t("knowledge.cn-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-cn-head-main">
        <p class="md-cn-scope">{move || scope_text()}</p>
        <ModernReadPath path=ReadPath::FourSteps(&READPATH) />
      </div>
    </ModernInstrumentHead>
  }
}
