//! 04 活动日历出口：本页唯一的操作，44px 高的站内跳转到 `/events`。
//!
//! 时刻表说明与像素风共用；出口左侧 3px 行动色竖轨与正文面板区分。
//! 不新增第二个入口，也不画「立即查看」之类的假 CTA。

use leptos::prelude::*;

use super::super::timetable_text;
use super::exit_note_text;
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon, ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn ExitPanel() -> impl IntoView {
  view! {
    <ModernPanel
      class="md-ms-exit"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-ms-exit-title"
      aria_labelledby="md-ms-exit-title"
      title=TextValue::i18n("knowledge.ms-exit-title")
      meta=TextValue::i18n("knowledge.event-calendar")
    >
      <div class="md-ms-exit-body">
        <div class="md-ms-exit-ico" aria-hidden="true">
          <ModernIcon kind=MIcon::Calendar />
        </div>
        <div class="md-ms-exit-main">
          <p class="md-ms-exit-text">{timetable_text}</p>
          <p class="md-ms-exit-note">{exit_note_text}</p>
          <a class="md-ms-exit-link" href="/events">
            {move || t("knowledge.open-the-event-calendar")}
          </a>
        </div>
        <div class="md-ms-exit-route md-mono">
          <b>"/events"</b>
          <span>{move || t("knowledge.event-calendar")}</span>
        </div>
      </div>
    </ModernPanel>
  }
}
