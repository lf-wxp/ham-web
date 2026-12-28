//! 02 直流母线：母线脊（13.8V → 0V）+ S1–S4 四站卡片 + 四张示意图形。
//!
//! 四个概念按 `SUPPLY_CONCEPTS` 源顺序挂在同一条母线上，站号 / 色相 / 图形键由
//! `SUPPLY_CONCEPT_META` 给出；站序只表示读法，不表示施工顺序。图形只画相对关系。

use ham_web_core::power_supply::SUPPLY_CONCEPTS;
use leptos::prelude::*;

use super::labels::rail_meta_text;
use super::station::PwsStation;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn PwsRailPanel() -> impl IntoView {
  let stations = (0..SUPPLY_CONCEPTS.len())
    .map(|index| view! { <PwsStation index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-pws-rail-panel"
      flush=true
      title_tag=PanelTitleTag::H2
      title_id="md-pws-rail-title"
      aria_labelledby="md-pws-rail-title"
      id="md-pws-rail"
      title=TextValue::i18n("knowledge.pws-rail-title")
      meta=TextValue::from(Signal::derive(rail_meta_text))
    >
      <p class="md-pws-intro-p">{move || t("knowledge.pws-rail-intro")}</p>
      <div class="md-pws-rail-wrap">
        <div class="md-pws-rail-spine" aria-hidden="true">
          <span class="md-pws-rail-cap md-mono">
            {move || t("knowledge.pw-bus-reading")}
          </span>
          <span class="md-pws-rail-line"></span>
          <span class="md-pws-rail-foot md-mono">
            {move || t("knowledge.pws-rail-foot")}
          </span>
        </div>
        <ol class="md-pws-stations">{stations}</ol>
      </div>
    </ModernPanel>
  }
}
