//! 02 要让开哪面板：5 条避让行 + 与 10m 空档的对照说明。

use ham_web_core::bandplan::AVOID_RANGES;
use leptos::prelude::*;

use super::avoid_row::AvoidRow;
use super::avoids_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AvoidsPanel() -> impl IntoView {
  let rows = (0..AVOID_RANGES.len())
    .map(|index| view! { <AvoidRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-bp-avoids"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-bp-avoids-title"
      aria_labelledby="md-bp-avoids-title"
      id="md-bp-avoids"
      title=TextValue::i18n("knowledge.bp-avoids-title")
      meta=TextValue::from(Signal::derive(avoids_meta_text))
    >
      <p class="md-bp-intro">{move || t("knowledge.bp-avoids-intro")}</p>
      <div class="md-bp-avoid-list">{rows}</div>
    </ModernPanel>
  }
}
