//! 现代风电子 QSL 页面根：页头（四枚计数标签）→ 四格读数 → 01 服务分诊 →
//! （首帧后）02 六拍链路 →（首帧后）03 Station 填单 + 04 边界账本（7:5 双栏）。
//!
//! 页头、四格读数与 01 服务分诊在首屏同步挂载；02 六拍链路、03 Station 填单与
//! 04 边界账本在首屏以下，各自包一层 `Deferred` 让出首帧（占位取下限，见
//! `docs/engineering/performance.md` §2）。页尾「自测 3 题」与「相关主题 3 条」由
//! 路由外壳追加，页面本身不画。

use leptos::prelude::*;

use super::head::EqslHead;
use super::ledger_panel::EqslLedgerPanel;
use super::readout::EqslReadout;
use super::services_panel::EqslServicesPanel;
use super::station_panel::EqslStationPanel;
use super::steps_panel::EqslStepsPanel;
use crate::components::common::Deferred;

/// 三块延迟面板的占位高度（rem）：低于三语 × 多档宽度实测高度的下限。
///
/// 03 Station 在台站未填全时只有空态一句提示（实测最低 119px），占位按空态下限取 `7rem`。
pub(super) const STEPS_PLACEHOLDER: &str = "31rem";
pub(super) const STATION_PLACEHOLDER: &str = "7rem";
pub(super) const LEDGER_PLACEHOLDER: &str = "26.5rem";

#[component]
pub(crate) fn ModernEqslPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-eqsl-page">
        <EqslHead />
        <EqslReadout />
        <EqslServicesPanel />
        <Deferred min_height=STEPS_PLACEHOLDER>
          <EqslStepsPanel />
        </Deferred>
        <div class="md-eqsl-mid">
          <Deferred min_height=STATION_PLACEHOLDER>
            <EqslStationPanel />
          </Deferred>
          <Deferred min_height=LEDGER_PLACEHOLDER>
            <EqslLedgerPanel />
          </Deferred>
        </div>
      </div>
    </div>
  }
}
