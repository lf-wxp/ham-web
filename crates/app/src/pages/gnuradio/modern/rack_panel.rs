//! 选型架面板：3 条类型栏（接收 3 / 收发 2 / 收发一体 1）与 6 条机型行。

use ham_web_core::gnuradio::GnuLane;
use leptos::prelude::*;

use super::lane::Lane;
use super::rack_meta_text;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn RackPanel() -> impl IntoView {
  let lanes = GnuLane::ALL
    .into_iter()
    .enumerate()
    .map(|(position, lane)| view! { <Lane position=position lane=lane /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-gnu-rack-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.gnu-rack-panel")
      meta=TextValue::from(Signal::derive(rack_meta_text))
    >
      <div class="md-gnu-rack">{lanes}</div>
    </ModernPanel>
  }
}
