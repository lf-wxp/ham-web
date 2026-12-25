//! 页头右栏：`50 Ω / 75 Ω` 领域标签 + 驻波表 + 窄屏五段速览。

use leptos::prelude::*;

use super::FL_IMPEDANCE_TAG;
use super::gauge::FlGauge;
use super::gauge_lite::FlGaugeLite;
use crate::kit_modern::instrument_parts::ModernDomainTag;

#[component]
pub(super) fn FlHeadSide() -> impl IntoView {
  view! {
    <ModernDomainTag text=FL_IMPEDANCE_TAG />
    <FlGauge />
    <FlGaugeLite />
  }
}
