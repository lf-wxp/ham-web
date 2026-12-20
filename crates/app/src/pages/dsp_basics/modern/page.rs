//! 现代风数字信号处理基础页：页头（采样监看）→ 四个站 → 采样与量化 →
//! 窗函数 → 滤波器 → 典型 SDR 接收链 → 要点。

use leptos::prelude::*;

use super::chain_panel::ChainPanel;
use super::filters_panel::FiltersPanel;
use super::formulas_panel::FormulasPanel;
use super::head::DspHead;
use super::stations_panel::StationsPanel;
use super::tips_panel::TipsPanel;
use super::windows_panel::WindowsPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernDspPage() -> impl IntoView {
  // 四个站与页头在桌面首屏可见；其后的五块分别排任务，按三语实测下限占位，
  // 避免顶动页尾自测。
  view! {
    <div class="md-root">
      <div class="md-page md-dsp-page">
        <DspHead />
        <StationsPanel />
        <Deferred min_height="38rem">
          <FormulasPanel />
        </Deferred>
        <Deferred min_height="38rem">
          <WindowsPanel />
        </Deferred>
        <Deferred min_height="50rem">
          <FiltersPanel />
        </Deferred>
        <Deferred min_height="20rem">
          <ChainPanel />
        </Deferred>
        <Deferred min_height="16rem">
          <TipsPanel />
        </Deferred>
      </div>
    </div>
  }
}
