//! 页头：眉标 + 30px 标题 + 等宽后缀 `DX AWARDS` + 4 组派生计数 + 副标题 + 导语 +
//! 三步读法 + 范围说明；右栏是 380px 证书样本（`<1024` 落到下方铺满整宽）。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `116-awards.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。设计板的签名徽标（`STATIC · 编译期` /
//! `SIG · LOG` / `NO INPUT · 只读`）按「设计期说明文字不进产品页」的口径不进产品。

use leptos::prelude::*;

use super::labels::{
  award_count_text, issuer_count_text, object_count_text, scope_text, segment_count_text,
};
use super::specimen::AwSpecimen;
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn AwHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(award_count_text),
    Signal::derive(issuer_count_text),
    Signal::derive(object_count_text),
    Signal::derive(segment_count_text),
  ];
  let side = ViewFn::from(|| view! { <AwSpecimen /> });

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-aw-count md-mono",
        side: "md-aw-head-side",
      }
      kicker=TextValue::i18n("knowledge.aw-kicker")
      title=Signal::derive(move || t("shell.dx-awards-title"))
      subtitle=Signal::derive(move || t("knowledge.aw-sub"))
      suffix=InstrumentSuffix {
        class: "md-aw-title-en",
        text: Signal::derive(move || t("knowledge.aw-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-aw-head-main">
        <p class="md-aw-intro">{move || t("knowledge.aw-intro")}</p>
        <div
          class="md-aw-readpath"
          role="list"
          aria-label=move || t("knowledge.fl-readpath-aria")
        >
          <span class="md-mono md-aw-readpath-label" aria-hidden="true">
            {move || t("knowledge.aw-readpath-label")}
          </span>
          <span class="md-aw-readpath-item" role="listitem" data-tone="accent">
            <b class="md-mono">"01"</b>
            {move || t("knowledge.aw-readpath-1")}
          </span>
          <span class="md-aw-readpath-item" role="listitem" data-tone="gold">
            <b class="md-mono">"02"</b>
            {move || t("knowledge.aw-readpath-2")}
          </span>
          <span class="md-aw-readpath-item" role="listitem" data-tone="violet">
            <b class="md-mono">"03"</b>
            {move || t("knowledge.aw-readpath-3")}
          </span>
        </div>
        <p class="md-aw-scope">
          <span class="md-mono md-aw-scope-label" aria-hidden="true">
            {move || t("knowledge.anz-scope-label")}
          </span>
          <span class="md-aw-scope-text">{move || scope_text()}</span>
        </p>
      </div>
    </ModernInstrumentHead>
  }
}
