//! 一条 60 秒带：模式名 + 奇偶 + N 格轨道（当前格按进度填充）+ 剩余 / 起点读数。

use ham_web_core::slot_clock::{self, SlotSpec};
use leptos::prelude::*;

use crate::i18n::{t, tf};
use crate::kit_modern::{flag_attr, width_style};

#[component]
pub(super) fn ClockLane(spec: SlotSpec, now: RwSignal<f64>) -> impl IntoView {
  // 同一条带只取一次位置。跨时隙才切换格子，格内每拍只更新填充宽度和读数。
  let position = Memo::new(move |_| slot_clock::position(&spec, now.get()));
  let current = Memo::new(move |_| {
    position
      .get()
      .and_then(|p| slot_clock::minute_cell(&spec, &p))
  });
  let width = move || {
    position
      .get()
      .map_or_else(String::new, |p| width_style(p.progress() * 100.0))
  };
  let name_key = if spec.key == "ft8" {
    "tools.slot-clock-ft8"
  } else {
    "tools.slot-clock-ft4"
  };

  let cells = (0..slot_clock::minute_cells(&spec))
    .map(|index| {
      let active = move || current.get() == Some(index);
      view! {
        <span class="md-ft8-cell" data-on=move || flag_attr(active())>
          {move || active().then(|| view! { <i style=width></i> })}
        </span>
      }
    })
    .collect_view();

  let parity = move || {
    position.get().map(|p| {
      t(if p.is_even() {
        "tools.slot-clock-even"
      } else {
        "tools.slot-clock-odd"
      })
    })
  };
  let remain = move || {
    position
      .get()
      .map(|p| slot_clock::tenths_text(p.remaining_tenths()))
  };
  let start = move || {
    position.get().map(|p| {
      tf(
        "tools.slot-clock-slot-start",
        &[&slot_clock::slot_start_text(p.start_clock())],
      )
    })
  };

  view! {
    <div
      class="md-ft8-lane"
      data-mode=spec.key
      data-slot=format!("slot-{}", spec.key)
    >
      <div class="md-ft8-lane-id">
        <span class="md-ft8-lane-name">{move || t(name_key)}</span>
        <span class="md-ft8-parity">{parity}</span>
      </div>
      <div class="md-ft8-track" aria-hidden="true">{cells}</div>
      <div class="md-ft8-lane-read">
        <span class="md-ft8-remain" role="timer">
          <b>{remain}</b>
          <i>{move || t("knowledge.ft8-seconds-unit")}</i>
        </span>
        <span class="md-ft8-remain-label">{move || t("knowledge.ft8-remain-label")}</span>
        <span class="md-ft8-start md-mono">{start}</span>
      </div>
    </div>
  }
}
