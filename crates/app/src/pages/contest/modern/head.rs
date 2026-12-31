//! 页头：眉标 + 30px 标题 + 等宽后缀 `CONTEST START DESK` + 副标题 + 范围说明；
//! 右栏是 348px 赛历结构牌（7 站竞赛 / 10 个开赛日 / 8 个有赛月份 / 5 条要点）。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；设计板的签名徽标（`LOCAL MONTH · 本机月份` /
//! `SIG · LOG`）与结构牌来源说明按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::labels::scope_text;
use super::structure::CtStructure;
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn CtHead() -> impl IntoView {
  let side = ViewFn::from(|| view! { <CtStructure /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-mono",
        side: "md-ct-head-side",
      }
      kicker=TextValue::i18n("knowledge.ct-kicker")
      title=Signal::derive(move || t("shell.contesting"))
      subtitle=Signal::derive(move || t("knowledge.ct-subtitle"))
      suffix=InstrumentSuffix {
        class: "md-ct-title-en md-mono",
        text: Signal::derive(move || t("knowledge.ct-title-en")),
      }
      counts=InstrumentCounts::None
      side=side
    >
      <div class="md-ct-head-main">
        <p class="md-ct-scope">{move || scope_text()}</p>
      </div>
    </ModernInstrumentHead>
  }
}
