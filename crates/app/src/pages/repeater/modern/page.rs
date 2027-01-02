//! 现代风 `/repeater` 页面根：页头 → 四格读数带 → 01 中继原理 →
//! （首帧后）02 数字中继与网关 →（首帧后）03 查询台 →（首帧后）04 互联网语音网关。
//!
//! 页头、读数与 01 在首屏同步挂载；02 / 03 / 04 各自包一层 `Deferred` 让出首帧，
//! 占位取下限（见 `docs/engineering/performance.md` §2）。页尾「自测 3 题」与
//! 「相关主题」由路由外壳追加，页面本身不画。

use leptos::prelude::*;

use super::basics_panel::RptBasicsPanel;
use super::head::RptHead;
use super::lookup_panel::RptLookupPanel;
use super::net_panel::RptNetPanel;
use super::readouts::RptReadouts;
use super::voip_panel::RptVoipPanel;
use crate::components::common::Deferred;

/// 02 数字中继与网关占位高度（rem）：低于三语 × 多档实测下限。
const NET_PLACEHOLDER: &str = "24rem";
/// 03 查询台占位高度（rem）：初始（未查询）状态的高度下限。
const DESK_PLACEHOLDER: &str = "16rem";
/// 04 互联网语音网关占位高度（rem）。
const VOIP_PLACEHOLDER: &str = "12rem";

#[component]
pub(crate) fn ModernRepeaterPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-rpt-page">
        <RptHead />
        <RptReadouts />
        <RptBasicsPanel />
        <Deferred min_height=NET_PLACEHOLDER>
          <RptNetPanel />
        </Deferred>
        <Deferred min_height=DESK_PLACEHOLDER>
          <RptLookupPanel />
        </Deferred>
        <Deferred min_height=VOIP_PLACEHOLDER>
          <RptVoipPanel />
        </Deferred>
      </div>
    </div>
  }
}
