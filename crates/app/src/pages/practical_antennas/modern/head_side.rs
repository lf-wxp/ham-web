//! 页头右栏：`2.5–3.2 kΩ → 50 Ω` 领域标签 + 场景 → 候选选型盘。

use ham_web_core::practical_antennas::PRACTICAL_RATIO_TAG;
use leptos::prelude::*;

use super::figure::PtFigure;
use crate::kit_modern::instrument_parts::ModernDomainTag;

#[component]
pub(super) fn PtHeadSide() -> impl IntoView {
  view! {
    <ModernDomainTag text=PRACTICAL_RATIO_TAG />
    <PtFigure />
  }
}
