//! 现代风 QRP 页面根：页头（低功率值机台 + 功率读数）→ 01 功率与姿态 →
//! （首帧后）02 传播与频率 →（首帧后）03 装台四件 →（首帧后）04 上台四条。
//!
//! 页头与 01 在首屏同步挂载；02 / 03 / 04 在首屏以下，各自包一层 `Deferred` 让出首帧
//! （占位取下限，见 `docs/engineering/performance.md` §2）。页尾「自测 3 题」与
//! 「相关主题 3 条」由路由外壳追加，页面本身不画。

use leptos::prelude::*;

use super::head::QrpHead;
use super::kit_panel::QrpKitPanel;
use super::power_panel::QrpPowerPanel;
use super::prop_panel::QrpPropPanel;
use super::tips_panel::QrpTipsPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernQrpPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-qrp-page">
        <QrpHead />
        <QrpPowerPanel />
        <Deferred min_height="21rem">
          <QrpPropPanel />
        </Deferred>
        <Deferred min_height="20rem">
          <QrpKitPanel />
        </Deferred>
        <Deferred min_height="20rem">
          <QrpTipsPanel />
        </Deferred>
      </div>
    </div>
  }
}
