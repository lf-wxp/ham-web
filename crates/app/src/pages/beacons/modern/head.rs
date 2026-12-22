//! 页头：眉标 + 30px 标题 + 等宽后缀 + 副标题 + 范围说明 + 340px 轮询结构。
//!
//! 页头骨架走共享 `ModernInstrumentHead`：设计板在标题旁不放计数行（计数已由右栏「轮询结构」
//! 承接），所以计数区用 `InstrumentCounts::None`；视觉取值由 `66-beacons.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。

use leptos::prelude::*;

use super::structure::BcStructure;
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn BcHead() -> impl IntoView {
  let side = ViewFn::from(|| view! { <BcStructure /> });

  view! {
    <ModernInstrumentHead
      // 计数行走 None 不渲染；count 类名是 `InstrumentHeadClasses` 的必填项，传已登记的等宽类即可。
      classes=InstrumentHeadClasses {
        count: "md-mono",
        side: "md-bc-head-side",
      }
      kicker=TextValue::i18n("knowledge.bc-kicker")
      title=Signal::derive(move || t("knowledge.international-beacon-network"))
      subtitle=Signal::derive(move || t("knowledge.ncdxf-iaru-18-beacons"))
      suffix=InstrumentSuffix {
        class: "md-bc-title-en",
        text: Signal::derive(move || t("knowledge.bc-title-en")),
      }
      counts=InstrumentCounts::None
      side=side
    >
      <p class="md-bc-scope">{move || t("knowledge.bc-scope")}</p>
    </ModernInstrumentHead>
  }
}
