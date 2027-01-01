//! 03 流星窗口：流星雨时刻表（只列正在活动或 30 天内到峰值的场次）。
//!
//! 面板走 `flush=true`：导语、夜窗、列头 / 行与脚注各自带 14px 内距；列头在 `<900` 收起
//! （行自身改用区域重排）。空窗口显示固定空句（`no-meteor-showers-in-window`），
//! 不伪造行；脚注保留 IMO 署名与窗口 / ZHR 条口径。

use ham_web_core::meteor_showers::{WINDOW_DAYS, timetable, zhr_max};
use leptos::prelude::*;

use super::labels::{meteor_foot_window_text, meteor_intro_text, meteor_meta_text, zhr_col_text};
use super::meteor_row::EvMeteorRow;
use super::sky_window::EvSkyWindow;
use crate::i18n::{t, tf};
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn EvMeteorPanel(today: (i32, u32, u32)) -> impl IntoView {
  let rows = timetable(today, WINDOW_DAYS);
  let max = zhr_max(&rows);

  let body = if rows.is_empty() {
    view! {
      <p class="md-ev-meteor-empty">
        {move || {
          tf("knowledge.no-meteor-showers-in-window", &[&WINDOW_DAYS.to_string()])
        }}
      </p>
    }
    .into_any()
  } else {
    let meteor_rows = rows
      .iter()
      .enumerate()
      .map(|(index, entry)| {
        view! { <EvMeteorRow entry=*entry index=index max=max /> }
      })
      .collect_view();
    view! {
      <EvSkyWindow rows=rows.clone() today=today />
      <div class="md-ev-meteor-cols" aria-hidden="true">
        <span>"#"</span>
        <span>{move || t("knowledge.ev-col-shower")}</span>
        <span>{move || t("knowledge.ev-col-peak")}</span>
        <span>{move || zhr_col_text(max)}</span>
      </div>
      <ol class="md-ev-meteor-list">{meteor_rows}</ol>
    }
    .into_any()
  };

  view! {
    <ModernPanel
      class="md-ev-meteor-panel"
      flush=true
      title_tag=PanelTitleTag::H2
      title_id="md-ev-meteor-title"
      aria_labelledby="md-ev-meteor-title"
      id="md-ev-meteor"
      title=TextValue::i18n("knowledge.ev-meteor-title")
      meta=TextValue::from(Signal::derive(move || meteor_meta_text(today)))
    >
      <div class="md-ev-meteor-head">
        <p class="md-ev-meteor-kicker">{move || t("knowledge.meteor-showers-title")}</p>
        <p class="md-ev-meteor-intro">{move || meteor_intro_text()}</p>
      </div>
      {body}
      <div class="md-ev-meteor-foot">
        <ModernPanelFoot>
          {move || t("knowledge.peak-dates-are-accurate-only")}
        </ModernPanelFoot>
        <ModernPanelFoot>{move || meteor_foot_window_text(max)}</ModernPanelFoot>
      </div>
    </ModernPanel>
  }
}
