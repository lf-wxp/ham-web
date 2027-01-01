//! 现代风 Winlink 页面根：页头（邮件分发单）→ 01 系统与网关 →（首帧后）02 调制方式
//! →（首帧后）03 可靠性与速率 →（首帧后）04 应急用法与要点。
//!
//! 页头与 01 在首屏同步挂载；02 / 03 / 04 在首屏以下，各自包一层 `Deferred` 让出首帧
//! （占位取下限，见 `docs/engineering/performance.md` §2）。

use leptos::prelude::*;

use super::head::WinlinkHead;
use super::modes_panel::WinlinkModesPanel;
use super::notes_panel::WinlinkNotesPanel;
use super::reliability_panel::WinlinkReliabilityPanel;
use super::system_panel::WinlinkSystemPanel;
use crate::components::common::Deferred;

/// 02 调制方式占位高度（rem）：低于三语 × 多档实测下限（最低 1,079px，中文 900px）。
const MODES_PLACEHOLDER: &str = "64rem";
/// 03 可靠性与速率占位高度（rem）：低于三语 × 多档实测下限（最低 456px，中文 1024 / 1440px）。
const RELIABILITY_PLACEHOLDER: &str = "27rem";
/// 04 应急用法与要点占位高度（rem）：低于三语 × 多档实测下限（最低 370px，中文 1024 / 1440px）。
const NOTES_PLACEHOLDER: &str = "22rem";

#[component]
pub(crate) fn ModernWinlinkPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-wlk-page">
        <WinlinkHead />
        <WinlinkSystemPanel />
        <Deferred min_height=MODES_PLACEHOLDER>
          <WinlinkModesPanel />
        </Deferred>
        <Deferred min_height=RELIABILITY_PLACEHOLDER>
          <WinlinkReliabilityPanel />
        </Deferred>
        <Deferred min_height=NOTES_PLACEHOLDER>
          <WinlinkNotesPanel />
        </Deferred>
      </div>
    </div>
  }
}
