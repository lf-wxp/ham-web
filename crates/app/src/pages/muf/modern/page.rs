//! 现代风传播预测页：页头（频率闸门）→ 01 开窗矩阵 → 02 点对点 → 03 概念 → 04 建议。
//!
//! 页头与 01 在首屏即可用（含参数、矩阵与侧栏读数），同步挂载；02–04 在首屏以下，
//! 各自包 `Deferred` 让出首帧，占位高度取三语实测下限（见
//! `docs/engineering/performance.md` §2）。

use leptos::prelude::*;

use super::HeatState;
use super::advice_panel::AdvicePanel;
use super::concepts_panel::ConceptsPanel;
use super::head::MufHead;
use super::matrix_panel::MatrixPanel;
use super::p2p_panel::P2pPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernMufPage() -> impl IntoView {
  let state = HeatState::new();

  view! {
    <div class="md-root">
      <div class="md-page md-muf-page">
        <MufHead />
        <MatrixPanel state=state />
        <Deferred min_height="13rem">
          <P2pPanel />
        </Deferred>
        <Deferred min_height="21rem">
          <ConceptsPanel />
        </Deferred>
        <Deferred min_height="19rem">
          <AdvicePanel />
        </Deferred>
      </div>
    </div>
  }
}
