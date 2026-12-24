//! 现代风频谱波段划分表页：页头（十进制谱）→ 4 项读数 → 01 划分正册 → 02 空带 →
//! 03 脚注索引 → 04 换算台 → 溯源。
//!
//! 页头、读数与 01 正册在首屏可见，同步挂载；02 / 03 / 04 与溯源在首屏以下，
//! 各自包 `Deferred` 让出首帧，占位按三语多宽度实测下限（见 `docs/engineering/performance.md` §2）。

use leptos::prelude::*;

use super::drill_panel::DrillPanel;
use super::empty_panel::EmptyPanel;
use super::fn_index_panel::FnIndexPanel;
use super::footnote_anchor;
use super::head::BdHead;
use super::readouts::BdReadouts;
use super::register_panel::RegisterPanel;
use crate::components::common::Deferred;
use crate::kit_modern::ModernProvenance;
use crate::util::{HighlightTimer, document, focus_and_scroll_below_sticky};

#[component]
pub(crate) fn ModernBandsPage() -> impl IntoView {
  let active = RwSignal::new(None::<&'static str>);
  let timer = HighlightTimer::new(1600, move || {
    let _ = active.try_set(None);
  });
  let jump = Callback::new(move |code: &'static str| {
    let Some(element) = document().get_element_by_id(&footnote_anchor(code)) else {
      return;
    };
    focus_and_scroll_below_sticky(&element, None);
    active.set(Some(code));
    timer.arm();
  });

  view! {
    <div class="md-root">
      <div class="md-page md-bd-page">
        <BdHead />
        <BdReadouts />
        <RegisterPanel active=active jump=jump />
        <Deferred min_height="21rem">
          <EmptyPanel />
        </Deferred>
        <Deferred min_height="30rem">
          <FnIndexPanel active=active jump=jump />
        </Deferred>
        <Deferred min_height="18rem">
          <DrillPanel />
          <ModernProvenance domain="bands" />
        </Deferred>
      </div>
    </div>
  }
}
