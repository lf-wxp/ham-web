//! 01 电池柜：按电压口径分成 2 组（12V 级成组 2 / 单节电芯 3），共 5 张电池卡。
//!
//! 两组顺序与组内顺序都由 `ham_web_core::power::BATTERY_GROUPS` / `BATTERY_META` 给出
//! （组内保持 `BATTERIES` 源顺序）；名称、提示与英文小标映射到三语词条。

use ham_web_core::power::BATTERY_GROUPS;
use leptos::prelude::*;

use super::battery_group::PwBatteryGroup;
use super::labels::rack_meta_text;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn PwRackPanel() -> impl IntoView {
  let groups = BATTERY_GROUPS
    .iter()
    .map(|group| view! { <PwBatteryGroup group=*group /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-pw-rack-panel"
      flush=true
      title_tag=PanelTitleTag::H2
      title_id="md-pw-rack-title"
      aria_labelledby="md-pw-rack-title"
      id="md-pw-rack"
      title=TextValue::i18n("knowledge.pw-rack-title")
      meta=TextValue::from(Signal::derive(rack_meta_text))
    >
      <div class="md-pw-groups">{groups}</div>
    </ModernPanel>
  }
}
