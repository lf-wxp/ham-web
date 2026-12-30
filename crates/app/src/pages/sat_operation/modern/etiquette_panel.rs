//! 04 通联格式与礼仪：2 × 2 四张纪律卡（只报三样 / 让弱台先行 / 全双工 /
//! 指向卫星 · 匹配极化），`<720` 单列。
//!
//! 四条顺序照 `SAT_ETIQUETTE` / `SAT_ETIQUETTE_META`。

use ham_web_core::sat_operation::SAT_ETIQUETTE;
use leptos::prelude::*;

use super::etiquette_card::SoEtiquetteCard;
use super::labels::{etiquette_meta_text, etiquette_title_text};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn SoEtiquettePanel() -> impl IntoView {
  let cards = (0..SAT_ETIQUETTE.len())
    .map(|index| view! { <SoEtiquetteCard index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-so-eti-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-so-eti-title"
      aria_labelledby="md-so-eti-title"
      id="md-so-eti"
      title=TextValue::from(Signal::derive(etiquette_title_text))
      meta=TextValue::from(Signal::derive(etiquette_meta_text))
    >
      <p class="md-so-lead">{move || t("knowledge.so-etiquette-intro")}</p>
      <div
        class="md-so-eti-grid"
        role="list"
        aria-label=move || t("knowledge.qso-format-and-etiquette")
      >
        {cards}
      </div>
    </ModernPanel>
  }
}
