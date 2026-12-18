//! 一个通联阶段：阶段栏（编号 / 短标签 / 标题 / 条数）+ 操作要点卡 + 缩语清单。
//! 第 N 个阶段配 `CW_TIPS` 第 N 条；缩语释义从 `CW_ABBREVIATIONS` 查，不复制数据。

use leptos::prelude::*;

use super::abbr::CwAbbr;
use super::{CwPhaseDef, abbr_count_text, items_aria_label, phase_heading_id, tip_label};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn CwPhase(phase: &'static CwPhaseDef, tip: &'static str) -> impl IntoView {
  let count = phase.codes.len();
  let heading_id = phase_heading_id(phase.id);
  let labelled_by = heading_id.clone();
  let aria_label = move || items_aria_label(&t(phase.title_key));
  let title = move || t(phase.title_key);
  let label = move || t(phase.label_key);
  let phase_no = phase.no;
  let codes = phase.codes;
  let items = count.to_string();

  view! {
    <section class="md-cw-phase" data-phase=phase.id aria-labelledby=labelled_by>
      <div class="md-cw-phase-head">
        <span class="md-cw-phase-no md-mono">{phase_no}</span>
        <span class="md-cw-phase-en md-mono">{label}</span>
        <h3 class="md-cw-phase-title" id=heading_id>{title}</h3>
        <span class="md-cw-phase-count md-mono">{move || abbr_count_text(count)}</span>
      </div>
      <div class="md-cw-tip">
        <span class="md-cw-tip-label md-mono">{move || tip_label(phase.no)}</span>
        <p>{move || kt_tracked(tip)}</p>
      </div>
      <div class="md-cw-items" data-items=items role="list" aria-label=aria_label>
        {codes
          .iter()
          .map(|&code| view! { <div role="listitem"><CwAbbr code=code /></div> })
          .collect_view()}
      </div>
    </section>
  }
}
