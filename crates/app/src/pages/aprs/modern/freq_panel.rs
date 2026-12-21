//! 频率台面板：频率尺 + 4 张频点卡（144.390 / 144.640 中国 + 日本 / 144.800 / 145.175）。

use ham_web_core::aprs::APR_FREQ_GROUPS;
use leptos::prelude::*;

use super::freq_card::FreqCard;
use super::freq_dial::FreqDial;
use super::freq_meta_text;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn FreqPanel() -> impl IntoView {
  let cards = (0..APR_FREQ_GROUPS.len())
    .map(|index| view! { <FreqCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-apr-freq-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.apr-freq-panel")
      meta=TextValue::from(Signal::derive(freq_meta_text))
    >
      <FreqDial />
      <div class="md-apr-freqs">{cards}</div>
    </ModernPanel>
  }
}
