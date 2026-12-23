//! 页头右栏「余迹剖面 / TRAIL」：90–105 km 余迹区 + 两端波束相交 + 15 格 burst 条。
//!
//! 桌面与平板显示完整剖面；`<720` 收起为高度随译文变化的三段尺（90–105 km 余迹 / 15 秒周期 /
//! burst 一次交换），不另画小图，避免首屏被仪器占满。图示只表达形态，不是链路预算。

use leptos::prelude::*;

use super::trace::MsTrace;
use crate::i18n::t;

/// 一次 15 秒周期里的 15 个格子：前 2 格点亮代表一次 burst。
const BURST_CELLS: usize = 15;
const BURST_ON: usize = 2;

#[component]
pub(super) fn MsSection() -> impl IntoView {
  let cells = (0..BURST_CELLS)
    .map(|i| {
      let on = if i < BURST_ON { "1" } else { "0" };
      view! { <i data-on=on></i> }
    })
    .collect_view();

  view! {
    <div class="md-ms-inst">
      <div class="md-ms-inst-head">
        <span>{move || t("knowledge.ms-inst-title")}</span>
        <span class="md-mono">"90–105 km"</span>
      </div>
      <div class="md-ms-inst-full" aria-hidden="true">
        <MsTrace />
        <div class="md-ms-burst">
          <div class="md-ms-burst-head">
            <span class="md-mono">{move || t("knowledge.ms-burst-head")}</span>
            <span class="md-ms-burst-key">{move || t("knowledge.ms-burst-key")}</span>
          </div>
          <div class="md-ms-burst-track" aria-hidden="true">
            {cells}
          </div>
          <div class="md-ms-burst-foot">
            <span class="md-mono">"0 s"</span>
            <span class="md-mono">"15 s"</span>
          </div>
        </div>
      </div>
      <div class="md-ms-inst-lite" aria-hidden="true">
        <span>
          <b class="md-mono">"90–105"</b>
          <i>{move || t("knowledge.ms-lite-trail")}</i>
        </span>
        <span>
          <b class="md-mono">"15"</b>
          <i>{move || t("knowledge.ms-lite-cycle")}</i>
        </span>
        <span>
          <b class="md-mono">"burst"</b>
          <i>{move || t("knowledge.ms-lite-burst")}</i>
        </span>
      </div>
      <p class="md-ms-inst-note">{move || t("knowledge.ms-inst-note")}</p>
    </div>
  }
}
