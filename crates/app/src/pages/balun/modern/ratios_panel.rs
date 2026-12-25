//! 02 阻抗比与用途面板：读数口径 + 4 组 5 行 + 4:1 易混对照。

use ham_web_core::balun::BalunRatioGroup;
use leptos::prelude::*;

use super::labels::ratios_meta_text;
use super::ratio_group::BnRatioGroup;
use super::trap::BnTrap;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn BnRatiosPanel() -> impl IntoView {
  let groups = BalunRatioGroup::ALL
    .iter()
    .map(|&group| view! { <BnRatioGroup group=group /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-bn-ratios"
      title_tag=PanelTitleTag::H2
      title_id="md-bn-ratios-title"
      aria_labelledby="md-bn-ratios-title"
      id="md-bn-ratios"
      title=TextValue::i18n("knowledge.bn-ratios-title")
      meta=TextValue::from(Signal::derive(ratios_meta_text))
    >
      <div class="md-bn-ratio-legend">
        <span>
          <b>{move || t("knowledge.bn-ratio-legend-label")}</b>
          <i>{move || t("knowledge.bn-ratio-legend-note")}</i>
        </span>
      </div>
      <div>{groups}</div>
      <BnTrap />
    </ModernPanel>
  }
}
