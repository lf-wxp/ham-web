//! 现代风业余电视页：页头 → 三种形态 → 两把尺 → 开台清单。

use leptos::prelude::*;

use super::checklist::ChecklistPanel;
use super::dims::DimsPanels;
use super::forms::FormsPanel;
use super::head::AtvHead;

#[component]
pub(crate) fn ModernAtvPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-atv-page">
        <AtvHead />
        <FormsPanel />
        <DimsPanels />
        <ChecklistPanel />
      </div>
    </div>
  }
}
