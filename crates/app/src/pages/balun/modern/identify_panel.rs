//! 01 类型判读面板：A 段 2 张方向卡 + B 段 3 张实现卡 + 选型结论条。

use ham_web_core::balun::BalunConceptGroup;
use leptos::prelude::*;

use super::direction_card::{BnDirectionCard, DIRECTION_LABELS};
use super::impl_card::{BnImplCard, IMPL_LABELS};
use super::labels::{identify_meta_text, subcount_a_text, subcount_b_text};
use super::pick::BnPick;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn BnIdentifyPanel() -> impl IntoView {
  let directions = BalunConceptGroup::Direction
    .indices()
    .zip(DIRECTION_LABELS)
    .map(|(index, labels)| view! { <BnDirectionCard index=index labels=labels /> })
    .collect_view();
  let impls = BalunConceptGroup::Impl
    .indices()
    .zip(IMPL_LABELS)
    .map(|(index, labels)| view! { <BnImplCard index=index labels=labels /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-bn-identify"
      title_tag=PanelTitleTag::H2
      title_id="md-bn-identify-title"
      aria_labelledby="md-bn-identify-title"
      id="md-bn-identify"
      title=TextValue::i18n("knowledge.bn-identify-title")
      meta=TextValue::from(Signal::derive(identify_meta_text))
    >
      <div class="md-bn-subhead">
        <span class="md-mono">{move || t("knowledge.bn-subhead-a")}</span>
        <span class="md-mono">{subcount_a_text}</span>
      </div>
      <div class="md-bn-directions">{directions}</div>
      <div class="md-bn-subhead">
        <span class="md-mono">{move || t("knowledge.bn-subhead-b")}</span>
        <span class="md-mono">{subcount_b_text}</span>
      </div>
      <div class="md-bn-impls">{impls}</div>
      <BnPick />
    </ModernPanel>
  }
}
