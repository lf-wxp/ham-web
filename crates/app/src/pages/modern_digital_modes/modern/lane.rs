//! 一条用途泳道：泳道头（图标 / 标题 / 英文仪表后缀 / 模式数与序号区间 /
//! 双用途脚注）+ 该路的模式卡。
//!
//! 泳道只是呈现分组：行顺序沿用模式表原顺序，编号在两条泳道间连续
//! （数据路 01–03，语音路 04–05）；`<section aria-label>` 与模式名 h3 是语义来源。

use ham_web_core::modern_digital_modes::{ModeGroup, lane_offset, lane_rows, mixed_mode_names};
use leptos::prelude::*;

use super::mode_row::ModeRow;
use super::{lane_def, lane_meta_text};
use crate::data::kt_tracked;
use crate::i18n::{t, tf};
use crate::kit_modern::ModernIcon;

#[component]
pub(super) fn ModeLane(group: ModeGroup) -> impl IntoView {
  let lane = lane_def(group);
  let id = lane.id;
  let title_key = lane.title_key;
  let en = lane.en;
  let icon = lane.icon;
  let offset = lane_offset(group);
  let rows: Vec<_> = lane_rows(group).collect();
  let len = rows.len();
  let mixed = mixed_mode_names(group);
  let has_note = !mixed.is_empty();
  let voice_note = has_note.then(move || {
    view! {
      <span class="md-mdm-lane-note">
        {move || {
          let names: Vec<String> = mixed
            .iter()
            .map(|name| kt_tracked(name))
            .collect();
          tf("knowledge.mdm-lane-voice-note", &[&names.join(" / ")])
        }}
      </span>
    }
  });

  view! {
    <section
      class="md-mdm-lane"
      data-lane=id
      aria-label=Signal::derive(move || t(title_key))
    >
      <header class="md-mdm-lane-head">
        <ModernIcon kind=icon class="md-mdm-lane-ico" />
        <span class="md-mdm-lane-title">{move || t(title_key)}</span>
        <span class="md-mdm-lane-en md-mono">{en}</span>
        <span class="md-mdm-lane-count md-mono">
          {move || lane_meta_text(len, offset)}
        </span>
        {voice_note}
      </header>
      {rows
        .into_iter()
        .enumerate()
        .map(|(local, row_index)| {
          view! { <ModeRow index=offset + local row_index=row_index lane=id /> }
        })
        .collect_view()}
    </section>
  }
}
