//! 页头：眉标 `OPERATING / REPEATER` + 30px 标题 + 等宽后缀 `REPEATER · GATEWAY` +
//! 派生计数 `4 概念 · 4 数字中继 · 3 互联网网关 · 1 查询台` + 副标题 + 范围说明；
//! 右栏是 300px 数据管线卡（`<1024` 落到范围说明下方铺满整宽）。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `131-repeater.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的签名徽标（`LIVE · RepeaterBook 只读` /
//! `LOCAL · CHIRP 导出` / `SIG · READ`）按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::data_path::RptDataPath;
use super::labels::head_count_text;
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn RptHead() -> impl IntoView {
  let side = ViewFn::from(|| view! { <RptDataPath /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-rpt-head-count md-mono",
        side: "md-rpt-head-side",
      }
      kicker=TextValue::i18n("knowledge.rpt-kicker")
      title=Signal::derive(move || t("shell.repeaters-gateways"))
      subtitle=Signal::derive(move || t("radio.repeater-principles-digital-repeaters"))
      suffix=InstrumentSuffix {
        class: "md-rpt-title-en md-mono",
        text: Signal::derive(move || t("knowledge.rpt-title-en")),
      }
      counts=InstrumentCounts::Summary(Signal::derive(head_count_text))
      side=side
    >
      <p class="md-rpt-scope">{move || t("knowledge.rpt-scope")}</p>
    </ModernInstrumentHead>
  }
}
