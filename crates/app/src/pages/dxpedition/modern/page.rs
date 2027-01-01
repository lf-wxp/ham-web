//! 现代风 DX 远征页面根：页头（远征条）→ 4 项读数 → 01 远征任务书 →
//! （首帧后）02 追台规程。
//!
//! 页头、4 项读数与 01 远征任务书在首屏同步挂载；02 追台规程在首屏以下，包一层
//! `Deferred` 让出首帧（占位取三语 × 多档宽度实测高度的下限，见
//! `docs/engineering/performance.md` §2）。页尾「自测 3 题」与「相关主题 3 条」由路由
//! 外壳追加，页面本身不画。

use leptos::prelude::*;

use super::dossier_panel::DxpDossierPanel;
use super::head::DxpHead;
use super::protocol_panel::DxpProtocolPanel;
use super::readout::DxpReadout;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernDxpeditionPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-dxp-page">
        <DxpHead />
        <DxpReadout />
        <DxpDossierPanel />
        <Deferred min_height="34rem">
          <DxpProtocolPanel />
        </Deferred>
      </div>
    </div>
  }
}
