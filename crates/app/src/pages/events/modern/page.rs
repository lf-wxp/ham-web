//! 现代风活动日历页面根：页头（下一场闸门）→ 01 年度轨道 →（首帧后）02 活动账本
//! →（首帧后）03 流星窗口 →（首帧后）04 追踪入口。
//!
//! 页头与 01 在首屏同步挂载；02 / 03 / 04 在首屏以下，各自包一层 `Deferred` 让出首帧
//! （占位取下限，见 `docs/engineering/performance.md` §2）。页尾「相关主题」由路由外壳追加，
//! 页面本身不画。

use leptos::prelude::*;

use super::follow_panel::EvFollowPanel;
use super::head::EvHead;
use super::ledger_panel::EvLedgerPanel;
use super::meteor_panel::EvMeteorPanel;
use super::rail_panel::EvRailPanel;
use crate::components::common::Deferred;

/// 02 活动账本占位高度（rem）：低于三语 × 9 档（1440–320px）实测下限 1,255px（76rem = 1,216px）。
const LEDGER_PLACEHOLDER: &str = "76rem";
/// 03 流星窗口占位高度（rem）：低于三语 × 9 档实测下限 766px（47rem = 752px）。
const METEOR_PLACEHOLDER: &str = "47rem";
/// 04 追踪入口占位高度（rem）：低于三语 × 9 档实测下限 236px（14rem = 224px）。
const FOLLOW_PLACEHOLDER: &str = "14rem";

#[component]
pub(crate) fn ModernEventsPage() -> impl IntoView {
  // 本机 UTC 日期在挂载时读一次：页头计数、下一场闸门、年度轨道与流星窗口共用同一份快照。
  let now = js_sys::Date::new_0();
  let today = (
    now.get_utc_full_year() as i32,
    now.get_utc_month() + 1,
    now.get_utc_date(),
  );

  view! {
    <div class="md-root">
      <div class="md-page md-ev-page">
        <EvHead today=today />
        <EvRailPanel today=today />
        <Deferred min_height=LEDGER_PLACEHOLDER>
          <EvLedgerPanel today=today />
        </Deferred>
        <Deferred min_height=METEOR_PLACEHOLDER>
          <EvMeteorPanel today=today />
        </Deferred>
        <Deferred min_height=FOLLOW_PLACEHOLDER>
          <EvFollowPanel />
        </Deferred>
      </div>
    </div>
  }
}
