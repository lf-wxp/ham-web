//! 页头：眉标 + 30px 标题 + 等宽后缀 + 3 组派生计数 + 副标题 + 导语 + 三步读法索引；
//! 右栏是 360px 六格响应矩阵与读图注。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `97-filters.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的签名徽标（`STATIC · 编译期` /
//! `SIG · TOOLS` / `NO INPUT · 只读`）按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::READPATH;
use super::labels::{segment_count_text, tip_count_text, type_count_text};
use super::matrix::FltMatrix;
use crate::i18n::t;
use crate::kit_modern::instrument_parts::{ModernReadPath, ReadPath};
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn FltHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(type_count_text),
    Signal::derive(tip_count_text),
    Signal::derive(segment_count_text),
  ];
  let side = ViewFn::from(|| view! { <FltMatrix /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-flt-count md-mono",
        side: "md-flt-head-side",
      }
      kicker=TextValue::i18n("knowledge.flt-kicker")
      title=Signal::derive(move || t("shell.filters-duplexers"))
      subtitle=Signal::derive(move || t("tools.low-pass-band-pass"))
      suffix=InstrumentSuffix {
        class: "md-flt-title-en",
        text: Signal::derive(move || t("knowledge.flt-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-flt-head-main">
        <p class="md-flt-intro">{move || t("knowledge.flt-intro")}</p>
        <ModernReadPath path=ReadPath::Steps(&READPATH) />
      </div>
    </ModernInstrumentHead>
  }
}
