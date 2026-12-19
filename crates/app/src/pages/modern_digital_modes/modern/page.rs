//! 现代风现代数字模式页：页头（用途分流）→ 模式台 → 共用底座 → 要点。

use leptos::prelude::*;

use super::bay::ModeBay;
use super::foundations_panel::FoundationsPanel;
use super::head::MdmHead;
use super::rules_panel::RulesPanel;

#[component]
pub(crate) fn ModernDigitalModesPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-mdm-page">
        <MdmHead />
        <ModeBay />
        <FoundationsPanel />
        <RulesPanel />
      </div>
    </div>
  }
}
