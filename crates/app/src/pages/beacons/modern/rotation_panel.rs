//! 02 轮询表 / ROTATION：18 台信标按列优先排（桌面 3×6、平板 2×9 两行式、手机 1×18），
//! 序号 01–18 就是 10 秒时隙顺序。

use ham_web_core::beacons::BEACONS;
use leptos::prelude::*;

use super::roster_row::BcRosterRow;
use super::{rot_foot_text, rot_meta_text};
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn BcRotation(#[prop(into)] current: Signal<usize>) -> impl IntoView {
  let rows = (0..BEACONS.len())
    .map(|index| view! { <BcRosterRow index=index current=current /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-bc-rot"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-bc-rot-title"
      aria_labelledby="md-bc-rot-title"
      title=TextValue::i18n("knowledge.bc-rot-title")
      meta=TextValue::from(Signal::derive(rot_meta_text))
    >
      <ol class="md-bc-list">{rows}</ol>
      <ModernPanelFoot class="md-bc-panel-foot">
        {move || rot_foot_text()}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
