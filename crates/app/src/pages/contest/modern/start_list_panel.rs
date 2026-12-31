//! 03 发令表：10 个 UTC 开赛日按日期顺序排成表（序号 / 日期 / 赛事 / 倒计时 / 标记）。
//!
//! 最近开赛日（首条且未开赛）带橙色左边与淡橙底；「最近」小标签在窄屏显示在日期后。
//! 底部保留日期口径说明（2026 赛季常见规则推算，以主办方公告为准）。

use ham_web_core::contest_almanac::UPCOMING;
use leptos::prelude::*;

use super::labels::list_meta_text;
use super::start_row::CtStartRow;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn CtStartListPanel(
  /// 当前时刻（毫秒，每分钟刷新一次）。
  now: RwSignal<i64>,
  /// 当前 UTC 年份（`UPCOMING` 按当年推算）。
  year: i64,
) -> impl IntoView {
  let rows = UPCOMING
    .iter()
    .enumerate()
    .map(|(index, entry)| {
      view! {
        <CtStartRow
          index=index
          name=entry.name
          month=entry.month
          day=entry.day
          desc=entry.desc
          now=now
          year=year
        />
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ct-list-panel"
      flush=true
      title_tag=PanelTitleTag::H2
      title_id="md-ct-list-title"
      aria_labelledby="md-ct-list-title"
      id="md-ct-list"
      title=TextValue::i18n("knowledge.ct-list-title")
      meta=TextValue::from(Signal::derive(list_meta_text))
    >
      <div class="md-ct-list-head" aria-hidden="true">
        <span>"#"</span>
        <span>{move || t("knowledge.ct-col-date")}</span>
        <span>{move || t("knowledge.ct-col-event")}</span>
        <span>{move || t("knowledge.ct-col-read")}</span>
        <span></span>
      </div>
      <ol class="md-ct-start-list">{rows}</ol>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || t("contest.dates-are-estimated-from")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
