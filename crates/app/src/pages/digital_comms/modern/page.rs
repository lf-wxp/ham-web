//! 现代风数字通信原理页：页头（星座监看）→ 概念对读 → 调制阶梯 → 公式尺 →
//! 编码谱系 → 弱信号协议 → 数字链路 → 要点。

use leptos::prelude::*;

use super::chain_panel::ChainPanel;
use super::coding_panel::CodingPanel;
use super::formulas_panel::FormulasPanel;
use super::head::DcmHead;
use super::ladder_panel::LadderPanel;
use super::pairs_panel::PairsPanel;
use super::tips_panel::TipsPanel;
use super::weak_panel::WeakPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernDigitalCommsPage() -> impl IntoView {
  // 概念对读与调制阶梯在桌面首屏可见；其余面板分别排任务，按三语实测下限占位，
  // 避免顶动页尾自测。
  view! {
    <div class="md-root">
      <div class="md-page md-dcm-page">
        <DcmHead />
        <PairsPanel />
        <LadderPanel />
        <Deferred min_height="40rem">
          <FormulasPanel />
        </Deferred>
        <Deferred min_height="41rem">
          <CodingPanel />
        </Deferred>
        <Deferred min_height="26rem">
          <WeakPanel />
        </Deferred>
        <Deferred min_height="20rem">
          <ChainPanel />
        </Deferred>
        <Deferred min_height="18rem">
          <TipsPanel />
        </Deferred>
      </div>
    </div>
  }
}
