//! 现代风 FT8 / FT4 页：页头（60 秒盘）→ 主时基 → QSO 序列台 → 双模式盘 →
//! 频段尺 / 开台四检。

use leptos::prelude::*;

use super::bands_panel::BandsPanel;
use super::checks_panel::ChecksPanel;
use super::head::Ft8Head;
use super::mode_plates::ModePlates;
use super::practice_bench::PracticeBench;
use super::time_base::TimeBase;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernFt8Page() -> impl IntoView {
  // 页头、主时基与 QSO 序列台在桌面首屏可见；双模式盘、频段尺与开台四检各自排任务，
  // 按三语实测下限占位，避免挂载时顶动页尾自测。
  view! {
    <div class="md-root">
      <div class="md-page md-ft8-page">
        <Ft8Head />
        <TimeBase />
        <PracticeBench />
        <Deferred min_height="29rem">
          <ModePlates />
        </Deferred>
        <div class="md-ft8-deck">
          <Deferred min_height="23rem">
            <BandsPanel />
          </Deferred>
          <Deferred min_height="20rem">
            <ChecksPanel />
          </Deferred>
        </div>
      </div>
    </div>
  }
}
