//! 01 台面：说明 + 四色图例 + A 电与场 2 / B 功率与匹配 4 / C 波形与频谱 3 三族卡片。
//!
//! 说明与图例只给读图提示（每张卡只画仪表表面，不标量程与读数）；设计板脚注里的
//! 来源与派生说明不搬进产品页。

use ham_web_core::meters::METER_FAMILIES;
use leptos::prelude::*;

use super::bay::MtrBay;
use super::labels::{bench_meta_text, family_name_key};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn MtrBenchPanel() -> impl IntoView {
  let bays = (0..METER_FAMILIES.len())
    .map(|index| view! { <MtrBay family_index=index /> })
    .collect_view();
  let families = METER_FAMILIES
    .iter()
    .map(|family| {
      let key = family_name_key(family.key);
      let tone = family.tone;
      let letter = family.letter;
      view! {
        <span role="listitem" data-tone=tone>
          <i aria-hidden="true"></i>
          {format!("{letter} ")}
          {move || t(key)}
        </span>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-mtr-bench-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-mtr-bench-title"
      aria_labelledby="md-mtr-bench-title"
      id="md-mtr-bench"
      title=TextValue::i18n("knowledge.mtr-bench-title")
      meta=TextValue::from(Signal::derive(bench_meta_text))
    >
      <p class="md-mtr-panel-intro">{move || t("knowledge.mtr-bench-intro")}</p>
      <div
        class="md-mtr-legend"
        role="list"
        aria-label=move || t("knowledge.mtr-legend-aria")
      >
        {families}
        <span role="listitem" data-kind="face">
          <i aria-hidden="true"></i>
          {move || t("knowledge.mtr-legend-face")}
        </span>
      </div>
      <div class="md-mtr-bays">{bays}</div>
    </ModernPanel>
  }
}
