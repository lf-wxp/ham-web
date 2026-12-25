//! 01 应急频带：遇险与应急 4 个读数单元（波段 + 旗标 / 25px 数值 + 单位 / 用途）。
//!
//! 页面里唯一的红色区块；组名、频点数与频段名分别来自 `FREQ_GROUPS[WATCH_INDEX]`、
//! 数组长度与 `FREQ_WATCH_SPAN`。

use ham_web_core::frequencies::{FREQ_GROUP_META, FREQ_GROUPS, FREQ_WATCH_SPAN};
use leptos::prelude::*;

use super::watch_cell::WatchCell;
use super::{WATCH_INDEX, freq_count_text, translated};
use crate::i18n::t;
use crate::kit_modern::{ModernPanelFoot, PanelFootStyle};

#[component]
pub(super) fn WatchPanel() -> impl IntoView {
  let group = &FREQ_GROUPS[WATCH_INDEX];
  let meta = FREQ_GROUP_META[WATCH_INDEX];
  let cells = (0..group.freqs.len())
    .map(|index| view! { <WatchCell index=index /> })
    .collect_view();

  view! {
    <section
      class="md-panel md-panel-flush md-fr-watch"
      data-tone="red"
      aria-labelledby="md-fr-watch-title"
    >
      <header class="md-fr-watch-head">
        <span class="md-fr-watch-no md-mono" aria-hidden="true">"01"</span>
        <h2 class="md-fr-watch-title" id="md-fr-watch-title">{translated(group.category)}</h2>
        <span class="md-fr-watch-en md-mono">{meta.en}</span>
        <span class="md-fr-watch-count md-mono">{move || freq_count_text(group.freqs.len())}</span>
        <span class="md-fr-watch-span md-mono">{FREQ_WATCH_SPAN}</span>
      </header>
      <div class="md-fr-watch-grid">{cells}</div>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("knowledge.frq-watch-foot")}
      </ModernPanelFoot>
    </section>
  }
}
