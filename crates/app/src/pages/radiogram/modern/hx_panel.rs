//! 05 处理指令 HX：引言 + 7 张投递条（HXA–HXG）。
//!
//! 引言是 `RADIOGRAM_CONCEPTS[4]`（处理指令 HX）原文；7 条顺序照 `HX_TABLE`。

use ham_web_core::radiogram_knowledge::{HX_TABLE, RADIOGRAM_CONCEPTS};
use leptos::prelude::*;

use super::HX_ID;
use super::hx_card::RgHxCard;
use super::labels::hx_meta_text;
use crate::data::kt_tracked;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn RgHxPanel() -> impl IntoView {
  let cards = (0..HX_TABLE.len())
    .map(|index| view! { <RgHxCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      id=HX_ID
      tabindex="-1"
      aria_labelledby="rg-hx-title"
      title_id="rg-hx-title"
      class="md-rg-hx"
      title_tag=PanelTitleTag::H2
      title=TextValue::i18n("knowledge.rg-hx-title")
      meta=TextValue::from(Signal::derive(hx_meta_text))
    >
      <p class="md-rg-intro">
        {move || kt_tracked(RADIOGRAM_CONCEPTS[4].1)}
      </p>
      <div class="md-rg-hx-strip">{cards}</div>
    </ModernPanel>
  }
}
