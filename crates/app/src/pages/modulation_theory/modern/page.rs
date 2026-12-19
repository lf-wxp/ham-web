//! 现代风调制理论页：页头（载波监看）→ 调制链 → 调制方式 → 带宽与频谱 →
//! FM 四效应 → 检波 → 要点。

use leptos::prelude::*;

use super::bandwidth_panel::BandwidthPanel;
use super::chain_panel::ChainPanel;
use super::demod_panel::DemodPanel;
use super::fm_panel::FmPanel;
use super::head::MdtHead;
use super::schemes_panel::SchemesPanel;
use super::tips_panel::TipsPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernModulationTheoryPage() -> impl IntoView {
  // 调制链和方式在桌面首屏可见；其余面板分别排任务，按三语实测下限占位，避免顶动页尾自测。
  view! {
    <div class="md-root">
      <div class="md-page md-mdt-page">
        <MdtHead />
        <ChainPanel />
        <SchemesPanel />
        <Deferred min_height="27rem">
          <BandwidthPanel />
        </Deferred>
        <Deferred min_height="34rem">
          <FmPanel />
        </Deferred>
        <Deferred min_height="22rem">
          <DemodPanel />
        </Deferred>
        <Deferred min_height="15rem">
          <TipsPanel />
        </Deferred>
      </div>
    </div>
  }
}
