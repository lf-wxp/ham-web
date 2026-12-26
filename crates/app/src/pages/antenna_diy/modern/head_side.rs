//! 页头右栏：`143/f ↔ 71.5/f` 领域标签 + 长度关系图。

use ham_web_core::antenna_diy::DIY_RATIO_TAG;
use leptos::prelude::*;

use super::figure::AdFigure;
use crate::kit_modern::instrument_parts::ModernDomainTag;

#[component]
pub(super) fn AdHeadSide() -> impl IntoView {
  view! {
    <ModernDomainTag text=DIY_RATIO_TAG />
    <AdFigure />
  }
}
