//! 01 电源三型：3 张拓扑卡（符号 / 级联链 / 特点整句分色）+ 说明 + 分色图例。
//!
//! 三张卡按 `SUPPLY_TYPES` 源顺序排列，编号 / 色相 / 符号键由 `SUPPLY_TYPE_META` 给出；
//! 级联链与特点分色只按原文分隔符与转折词拆段，不补段、不改字序。

use ham_web_core::power_supply::SUPPLY_TYPES;
use leptos::prelude::*;

use super::labels::types_meta_text;
use super::type_card::PwsTypeCard;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn PwsTypesPanel() -> impl IntoView {
  let cards = (0..SUPPLY_TYPES.len())
    .map(|index| view! { <PwsTypeCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-pws-types-panel"
      flush=true
      title_tag=PanelTitleTag::H2
      title_id="md-pws-types-title"
      aria_labelledby="md-pws-types-title"
      id="md-pws-types"
      title=TextValue::i18n("knowledge.pws-types-title")
      meta=TextValue::from(Signal::derive(types_meta_text))
    >
      <p class="md-pws-intro-p">{move || t("knowledge.pws-types-intro")}</p>
      <div
        class="md-pws-legend"
        role="list"
        aria-label=move || t("knowledge.pws-legend-aria")
      >
        <span role="listitem" data-kind="gain">
          <i aria-hidden="true"></i>
          {move || t("knowledge.pws-legend-gain")}
        </span>
        <span role="listitem" data-kind="cost">
          <i aria-hidden="true"></i>
          {move || t("knowledge.pws-legend-cost")}
        </span>
        <span role="listitem" data-kind="stage">
          <i aria-hidden="true"></i>
          {move || t("knowledge.pws-legend-stage")}
        </span>
      </div>
      <div class="md-pws-type-grid">{cards}</div>
    </ModernPanel>
  }
}
