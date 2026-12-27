//! 现代风电子电路基础页：页头（十枚通用符号墙 + 四档读法索引）→ 4 项读数 →
//! 01 元件册 → 02 识别台 → 03 电路册 → 04 公式台。
//!
//! 页头、读数与 01 元件册在首屏同步挂载；02、03、04 在首屏以下，各自包 `Deferred`
//! 让出首帧，占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。
//! 页尾「自测 3 题」与「相关主题」由路由外壳追加，页面本身不画。本页不是
//! `KnowledgePage`，`crates/core` 原文的词典在派发前由 `mod.rs` 挂一次。

use leptos::prelude::*;

use super::circuits_panel::ElCircuitsPanel;
use super::formulas_panel::ElFormulasPanel;
use super::head::ElHead;
use super::parts_panel::ElPartsPanel;
use super::quiz_panel::ElQuizPanel;
use super::readouts::ElReadouts;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernElectronicsPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-el-page">
        <ElHead />
        <ElReadouts />
        <ElPartsPanel />
        <Deferred min_height="36rem">
          <ElQuizPanel />
        </Deferred>
        <Deferred min_height="33rem">
          <ElCircuitsPanel />
        </Deferred>
        <Deferred min_height="37rem">
          <ElFormulasPanel />
        </Deferred>
      </div>
    </div>
  }
}
