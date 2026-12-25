//! 页头右栏：`RHCP / LHCP` 领域标签 + 波前平面仪 + 窄屏四形态速览。

use leptos::prelude::*;

use super::POL_RHCP;
use super::wave_lite::PolWaveLite;
use super::wavefront::PolWavefront;
use crate::kit_modern::instrument_parts::ModernDomainTag;

#[component]
pub(super) fn PolHeadSide() -> impl IntoView {
  view! {
    <ModernDomainTag text=POL_RHCP />
    <PolWavefront />
    <PolWaveLite />
  }
}
