//! 码表 · 信号时值：点 1 / 划 3 / 字符内间隔 1 / 字符间隔 3 / 词间隔 7，只读比例条。

use ham_web_core::morse::TIMING;
use leptos::prelude::*;

use super::TIMING_ID;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

const KINDS: [&str; 5] = ["dot", "dash", "intra", "char", "word"];

#[component]
pub(super) fn MorseSheetTiming() -> impl IntoView {
  view! {
    <ModernPanel
      id=TIMING_ID
      tabindex="-1"
      class="md-morse-sheet md-morse-timing"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("morse.timing-panel")
      meta=TextValue::i18n("morse.timing-meta")
    >
      <div class="md-morse-time-list">
        {TIMING
          .iter()
          .enumerate()
          .map(|(index, &(label, value))| {
            let kind = KINDS.get(index).copied().unwrap_or("dot");
            let width = value.parse::<f64>().unwrap_or(0.0) / 7.0 * 100.0;
            view! {
              <div class="md-morse-time">
                <span class="md-label">{move || kt_tracked(label)}</span>
                <span class="md-morse-time-bar" aria-hidden="true">
                  <i data-kind=kind style=format!("--w:{width:.2}%")></i>
                </span>
                <b class="md-mono">{value}</b>
              </div>
            }
          })
          .collect_view()}
      </div>
      <ModernPanelFoot style=PanelFootStyle::Divided>{move || t("morse.timing-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
