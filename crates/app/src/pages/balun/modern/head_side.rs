//! 页头右栏：`1.8–30 MHz` 领域标签 + 转换示意卡片。

use leptos::prelude::*;

use super::figure::BnFigure;
use crate::kit_modern::instrument_parts::ModernDomainTag;

#[component]
pub(super) fn BnHeadSide() -> impl IntoView {
  view! {
    <ModernDomainTag text="1.8–30 MHz" />
    <BnFigure />
  }
}
