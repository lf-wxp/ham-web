//! 现代风天线理论页：页头（理论台）→ 01–04 四节「仪器 + 公式行」。
//!
//! 页头与 01 在首屏同步挂载；02、03、04 在首屏以下，各自包 `Deferred` 让出首帧，
//! 占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。
//! 页尾「相关主题 4 条」由路由外壳追加；本路由不在 `topic_quiz::TOPIC_TOPS`，没有自测块。
//! 本页不是 `KnowledgePage`，`crates/core` 原文的词典在组件体里用 `data::use_knowledge_i18n()` 挂一次。

use leptos::prelude::*;

use super::head::AthHead;
use super::section_panel::AthSectionPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernAntennaTheoryPage() -> impl IntoView {
  crate::data::use_knowledge_i18n();
  view! {
    <div class="md-root">
      <div class="md-page md-ath-page">
        <AthHead />
        <AthSectionPanel index=0 />
        <Deferred min_height="29rem">
          <AthSectionPanel index=1 />
        </Deferred>
        <Deferred min_height="23rem">
          <AthSectionPanel index=2 />
        </Deferred>
        <Deferred min_height="20rem">
          <AthSectionPanel index=3 />
        </Deferred>
      </div>
    </div>
  }
}
