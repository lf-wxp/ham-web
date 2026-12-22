//! 01 当前时隙的 18 刻度轮转盘：一圈 = 180 秒，当前刻度加长、行动色并带指针；
//! 盘中央是 `02 / 18` 与 `剩余 7 s`，下方是 `180 秒 · 18 时隙`。
//!
//! 盘只表达「第几台」，不表示频率、方向或信号强度；几何在 `ham_web_core::beacons`
//! （有单测），SVG 对读屏 `aria-hidden`，同样的信息由盘中央文字与进度条承载。

use ham_web_core::beacons::{BEACONS, dial_hand, dial_tick};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::{dial_foot_text, dial_left_text};

fn one_decimal(value: f64) -> String {
  format!("{value:.1}")
}

#[component]
pub(super) fn BcDial(
  #[prop(into)] index: Signal<usize>,
  #[prop(into)] into: Signal<i64>,
) -> impl IntoView {
  let ticks = (0..BEACONS.len())
    .map(|i| {
      let active = Signal::derive(move || index.get() == i);
      let normal = dial_tick(i, false);
      let long = dial_tick(i, true);
      view! {
        <line
          class=move || if active.get() { "md-bc-tick md-bc-tick--on" } else { "md-bc-tick" }
          x1=move || one_decimal(if active.get() { long.x1 } else { normal.x1 })
          y1=move || one_decimal(if active.get() { long.y1 } else { normal.y1 })
          x2=move || one_decimal(if active.get() { long.x2 } else { normal.x2 })
          y2=move || one_decimal(if active.get() { long.y2 } else { normal.y2 })
        ></line>
      }
    })
    .collect_view();
  let hand = Memo::new(move |_| dial_hand(index.get()));

  view! {
    <div class="md-bc-dial" data-slot="beacon-dial">
      <svg class="md-bc-dial-svg" viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="86" class="md-bc-dial-ring"></circle>
        <circle cx="100" cy="100" r="54" class="md-bc-dial-inner"></circle>
        {ticks}
        <line
          x1="100"
          y1="100"
          x2=move || one_decimal(hand.get().0)
          y2=move || one_decimal(hand.get().1)
          class="md-bc-dial-hand"
        ></line>
        <circle cx="100" cy="100" r="3.2" class="md-bc-dial-hub"></circle>
      </svg>
      <div class="md-bc-dial-core">
        <span class="md-bc-dial-no md-mono">
          {move || format_ordinal(index.get())}
          <i>{move || format!("/ {}", BEACONS.len())}</i>
        </span>
        <span class="md-bc-dial-left">{move || dial_left_text(into.get())}</span>
      </div>
      <span class="md-bc-dial-foot md-mono">{move || dial_foot_text()}</span>
    </div>
  }
}
