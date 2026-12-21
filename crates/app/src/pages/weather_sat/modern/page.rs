//! 现代风气象卫星接收页：页头（过境窗 + 两频段索引）→ APT 解码台 →
//! 过境序列 → 卫星架 → 术语 / 接收条件。

use leptos::prelude::*;

use super::conditions_panel::ConditionsPanel;
use super::dock::AptDock;
use super::head::WeatherHead;
use super::rack_panel::RackPanel;
use super::sequence_panel::SequencePanel;
use super::terms_panel::TermsPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernWeatherSatPage() -> impl IntoView {
  // 页头、解码台与过境序列在首屏可见；卫星架、术语与接收条件各自排任务，
  // 按三语实测下限占位，避免顶动页尾自测。
  view! {
    <div class="md-root">
      <div class="md-page md-ws-page">
        <WeatherHead />
        <AptDock />
        <SequencePanel />
        <Deferred min_height="35rem">
          <RackPanel />
        </Deferred>
        <div class="md-ws-deck">
          <Deferred min_height="14rem">
            <TermsPanel />
          </Deferred>
          <Deferred min_height="20rem">
            <ConditionsPanel />
          </Deferred>
        </div>
      </div>
    </div>
  }
}
