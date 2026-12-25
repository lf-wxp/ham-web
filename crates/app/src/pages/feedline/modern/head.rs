//! 页头：眉标 + 30px 标题 + 等宽后缀 + 4 组派生计数 + 副标题 + 范围说明 +
//! 三档读法索引；右栏是 340px 驻波表（含三档图例与窄屏五段速览）。
//!
//! 页头骨架走共享 `ModernInstrumentHead`；视觉取值由 `78-feedline.css` 收紧到设计板，
//! 共享网格页头规则在 `09-page-head.css`。

use leptos::prelude::*;

use super::head_side::FlHeadSide;
use super::{
  READPATH, concept_count_text, line_count_text, scope_text, segment_count_text, step_count_text,
};
use crate::i18n::t;
use crate::kit_modern::{
  InstrumentCounts, InstrumentHeadClasses, InstrumentSuffix, ModernInstrumentHead,
};
use crate::ui::TextValue;

#[component]
pub(super) fn FlHead() -> impl IntoView {
  let groups = vec![
    Signal::derive(line_count_text),
    Signal::derive(concept_count_text),
    Signal::derive(step_count_text),
    Signal::derive(segment_count_text),
  ];
  let side = ViewFn::from(|| view! { <FlHeadSide /> });
  let path_items = READPATH
    .iter()
    .map(|&(no, key, tone)| {
      view! {
        <span role="listitem" data-tone=tone>
          <b class="md-mono">{no}</b>
          {move || t(key)}
        </span>
      }
    })
    .collect_view();

  view! {
    <ModernInstrumentHead
      classes=InstrumentHeadClasses {
        count: "md-fl-count md-mono",
        side: "md-fl-head-side",
      }
      kicker=TextValue::i18n("knowledge.fl-kicker")
      title=Signal::derive(move || t("shell.matching-feedlines"))
      subtitle=Signal::derive(move || t("knowledge.coax-baluns-atus-swr"))
      suffix=InstrumentSuffix {
        class: "md-fl-title-en",
        text: Signal::derive(move || t("knowledge.fl-title-en")),
      }
      counts=InstrumentCounts::Groups(groups)
      side=side
    >
      <div class="md-fl-head-main">
        <p class="md-fl-scope">{move || scope_text()}</p>
        <div
          class="md-fl-readpath"
          role="list"
          aria-label=move || t("knowledge.fl-readpath-aria")
        >
          <span class="md-fl-readpath-label md-mono" aria-hidden="true">
            {move || t("knowledge.pol-readpath-label")}
          </span>
          {path_items}
        </div>
      </div>
    </ModernInstrumentHead>
  }
}
