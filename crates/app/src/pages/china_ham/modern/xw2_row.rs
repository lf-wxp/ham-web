//! 转发器表的一行：序号 / 卫星名（主名 + 括号副名）/ 下行 ↓ / 上行 ↑ / CW 信标 • /
//! 信标偏移（`−15 kHz`，读屏 `信标比下行低 15 kHz`）。
//!
//! 名称与频率经 `kt_tracked` 走知识库词典；主副名与数值 / 单位拆分只用于排版，
//! `textContent` 拼起来仍是原文。偏移由 `ham_web_core::china_ham::beacon_offset_khz` 相减得出。

use ham_web_core::china_ham::{
  XW2_TRANSPONDERS, beacon_offset_khz, format_khz, split_satellite_name,
};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::labels::{delta_label, delta_sr_text};
use super::xw2_cell::ChmXw2Cell;
use crate::data::kt_tracked;

#[component]
pub(super) fn ChmXw2Row(index: usize) -> impl IntoView {
  let (name, down, up, beacon) = XW2_TRANSPONDERS[index];
  let no = format_ordinal(index);
  let offset_sr = move || {
    beacon_offset_khz(index)
      .map(|khz| delta_sr_text(&format_khz(khz)))
      .unwrap_or_default()
  };
  let offset_vis = move || {
    beacon_offset_khz(index)
      .map(|khz| delta_label(&format_khz(khz)))
      .unwrap_or_default()
  };

  view! {
    <li class="md-chm-xw2-row">
      <span class="md-chm-xw2-no md-mono" aria-hidden="true">{no}</span>
      <div class="md-chm-xw2-sat">
        {move || {
          let full = kt_tracked(name);
          let (main, sub) = split_satellite_name(&full);
          view! { <b>{main.to_owned()}</b><i>{sub.to_owned()}</i> }
        }}
      </div>
      <ChmXw2Cell
        dir="down"
        key_key="knowledge.china-ham-downlink"
        short_key="knowledge.chm-short-down"
        glyph="↓"
        raw=down
      />
      <ChmXw2Cell
        dir="up"
        key_key="knowledge.china-ham-uplink"
        short_key="knowledge.chm-short-up"
        glyph="↑"
        raw=up
      />
      <ChmXw2Cell
        dir="beacon"
        key_key="knowledge.china-ham-beacon"
        short_key="knowledge.china-ham-beacon"
        glyph="•"
        raw=beacon
      />
      <span class="md-chm-xw2-delta md-mono">
        <span class="sr-only">{offset_sr}</span>
        <span aria-hidden="true">{offset_vis}</span>
      </span>    </li>
  }
}
