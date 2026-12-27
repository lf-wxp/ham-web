//! 页头右栏：`50 Ω / 75 Ω` 领域标签 + 接头剖面 + 安装五步速览。

use leptos::prelude::*;

use super::CN_IMPEDANCE_TAG;
use super::steps_mini::CnStepsMini;
use super::xsection::CnXSection;
use crate::kit_modern::instrument_parts::ModernDomainTag;

#[component]
pub(super) fn CnHeadSide() -> impl IntoView {
  view! {
    <ModernDomainTag text=CN_IMPEDANCE_TAG />
    <CnXSection />
    <CnStepsMini />
  }
}
