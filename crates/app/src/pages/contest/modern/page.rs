//! 现代风竞赛发令台页面根：页头（赛历结构牌）→ 01 下一个竞赛 + 最近开赛日 →
//! 02 赛季轨道 →（首帧后）03 发令表 →（首帧后）04 全年竞赛 →（首帧后）05 参赛要点。
//!
//! 页头、01 与 02 在首屏同步挂载；03 / 04 / 05 各包一层 `Deferred` 让出首帧
//! （占位取三语 × 多档宽度实测高度的下限，见 `docs/engineering/performance.md` §2）。
//! 页尾「自测 3 题」与「相关主题 3 条」由路由外壳追加，页面本身不画。

use std::time::Duration;

use leptos::prelude::*;

use super::head::CtHead;
use super::next_panel::CtNextPanel;
use super::notes_panel::CtNotesPanel;
use super::rail_panel::CtRailPanel;
use super::roster_panel::CtRosterPanel;
use super::start_list_panel::CtStartListPanel;
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernContestPage() -> impl IntoView {
  // 倒计时与 UTC 时钟每分钟刷新一次；本机月份与 UTC 年份在挂载时读一次。
  let now = RwSignal::new(crate::util::now_ms());
  if let Ok(handle) = set_interval_with_handle(
    move || now.set(crate::util::now_ms()),
    Duration::from_secs(60),
  ) {
    on_cleanup(move || handle.clear());
  }
  let date = js_sys::Date::new_0();
  let current_month = date.get_month() + 1;
  let year = i64::from(date.get_utc_full_year());

  view! {
    <div class="md-root">
      <div class="md-page md-ct-page">
        <CtHead />
        <CtNextPanel now=now year=year current_month=current_month />
        <CtRailPanel current_month=current_month />
        <Deferred min_height="40rem">
          <CtStartListPanel now=now year=year />
        </Deferred>
        <Deferred min_height="24rem">
          <CtRosterPanel current_month=current_month />
        </Deferred>
        <Deferred min_height="15rem">
          <CtNotesPanel />
        </Deferred>
      </div>
    </div>
  }
}
