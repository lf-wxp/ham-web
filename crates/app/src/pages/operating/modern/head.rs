//! 页头：眉标 + 30px 标题 + 等宽后缀 `QSO PRACTICE` + 3 组派生计数
//! （`23 条 · 38 段文字 · 5 道工序`）+ 副标题 + 导语 + 范围说明；右栏是 348px 工序单。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `111-operating.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的签名徽标（`STATIC · 编译期` /
//! `SIG · READ` / `NO INPUT · 只读`）按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::labels::{item_count_text, process_count_text, segment_count_text};
use super::run_sheet::OpRunSheet;
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn OpHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(item_count_text),
    Signal::derive(segment_count_text),
    Signal::derive(process_count_text),
  ];
  let side = ViewFn::from(|| view! { <OpRunSheet /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-op-count md-mono",
        side: "md-op-head-side",
      }
      kicker=TextValue::i18n("knowledge.op-kicker")
      title=Signal::derive(move || t("shell.operating-practice"))
      subtitle=Signal::derive(move || t("knowledge.contact-procedure-log-qsl"))
      suffix=InstrumentSuffix {
        class: "md-op-title-en",
        text: Signal::derive(move || t("knowledge.op-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-op-head-main">
        <p class="md-op-intro">{move || t("knowledge.op-intro")}</p>
        <p class="md-op-scope">
          <span class="md-mono md-op-scope-label" aria-hidden="true">
            {move || t("knowledge.anz-scope-label")}
          </span>
          <span class="md-op-scope-text">{move || t("knowledge.op-scope")}</span>
        </p>
      </div>
    </ModernInstrumentHead>
  }
}
