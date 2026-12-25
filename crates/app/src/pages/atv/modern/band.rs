//! 频段面板：UHF → 430MHz → 1200MHz → 微波及以上四站梯 + 原文 + 脚注。
//!
//! 四站全部取自「频段」说明，430 / 1200 标「示例」；梯子只把原文顺序排开，
//! 不是全站频率表，频点与圆点配色都是装饰（`aria-hidden`）。

use ham_web_core::atv::ATV_CONCEPTS;
use leptos::prelude::*;

use super::{BAND_INDEX, BAND_STOPS, BandLabel};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn BandPanel() -> impl IntoView {
  let source = ATV_CONCEPTS[BAND_INDEX].1;

  view! {
    <ModernPanel
      class="md-atv-dim md-atv-band"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.atv-band-panel")
      meta=TextValue::i18n("knowledge.atv-band-meta")
    >
      <div class="md-atv-band-ladder" aria-hidden="true">
        {BAND_STOPS
          .iter()
          .map(|stop| {
            let label = move || match stop.label {
              BandLabel::Literal(text) => text.to_owned(),
              BandLabel::Key(key) => t(key),
            };
            view! {
              <div class="md-atv-band-stop" data-kind=stop.kind>
                <span class="md-atv-band-label md-mono">{label}</span>
                {stop.unit.map(|unit| view! { <span class="md-atv-band-unit md-mono">{unit}</span> })}
                <span class="md-atv-band-note">{move || t(stop.note_key)}</span>
              </div>
            }
          })
          .collect_view()}
      </div>
      <p class="md-atv-dim-source">
        <span class="md-atv-dim-label">{move || t("knowledge.atv-dim-source-label")}</span>
        {move || kt_tracked(source)}
      </p>
      <ModernPanelFoot>{move || t("knowledge.atv-band-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
