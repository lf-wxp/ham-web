//! 现代风 VNA 矢量网络分析仪页：页头（双端口测试台 + 四步读法索引）→ 4 项读数 →
//! 01 参数屏 → 02 校准门 → 03 测量四法 → 04 对象册。
//!
//! 页头、读数与 01 参数屏在首屏同步挂载；02、03、04 在首屏以下，各自包 `Deferred`
//! 让出首帧，占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。
//! 路由外壳不追加自测与相关主题，页面也不画 05 页尾的缺席说明（设计期口径不进产品页）。
//! 本页不是 `KnowledgePage`，`crates/core` 原文的词典在派发前由 `mod.rs` 挂一次。

use leptos::prelude::*;

use super::cal_panel::VnaCalPanel;
use super::duts_panel::VnaDutsPanel;
use super::head::VnaHead;
use super::param_panel::VnaParamPanel;
use super::proc_panel::VnaProcPanel;
use super::readouts::VnaReadouts;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernVnaPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-vna-page">
        <VnaHead />
        <VnaReadouts />
        <VnaParamPanel />
        <Deferred min_height="22rem">
          <VnaCalPanel />
        </Deferred>
        <Deferred min_height="28rem">
          <VnaProcPanel />
        </Deferred>
        <Deferred min_height="27rem">
          <VnaDutsPanel />
        </Deferred>
      </div>
    </div>
  }
}
