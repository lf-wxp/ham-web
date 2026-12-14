//! S 表（信号强度表）读数：半圆刻度 + 指针 + 合格线。
//!
//! 与像素风的 `components/radio/signal_meter.rs` 是两份实现：那边画的是 13 格点阵，
//! 这边是现代风的模拟表盘（`docs/design/modern/s9` 首页 `F.meter` 的落地）。
//! 数据口径仍只有一份：`ham_web_core::rig_panel` 的 `s_units` / `s_reading`。
//!
//! 指针与刻度共用一套角度：11 根刻度把半圆（左水平 → 右水平）等分，S1–S11 各占一根，
//! 指针就落在对应刻度上，S9 正好指向橙色合格弧的起点。**这里刻意与设计板
//! （`docs/design/modern/s9/src/fragments/data-display/meter.js`）不同**：设计板的指针每格只转 9.6°、
//! S9 停在正上方，永远够不到右侧的合格弧，指针与刻度 / 合格线是两套互不相干的角度。

use ham_web_core::rig_panel::s_reading;
use leptos::prelude::*;

/// 刻度根数 = 指针可指的最大格数（S1–S11）。
const TICKS: u8 = 11;
/// 相邻刻度的夹角：半圆 180° 等分成 10 段。
const TICK_STEP: f64 = 18.0;

/// S 表表盘：`units` 是 `rig_panel::s_units` 的结果（0–13），`None` 表示没有读数。
#[component]
pub fn SMeter(
  #[prop(into)] units: Signal<Option<u8>>,
  /// 表盘的无障碍名称（如「备考信号」）。
  #[prop(into)]
  label: Signal<String>,
  /// 读数右侧的合格线说明（如「PASS LINE S9」）。
  #[prop(into)]
  pass_label: Signal<String>,
) -> impl IntoView {
  // 与刻度同一步长：S1 在 -90°（左水平），每格 18°，S9 = +54°，S11 = +90°。
  // 没有读数时停在 S1 并显示破折号；真实读数 S0（知识卡片的整组平均）在表盘上没有落针位，
  // 指针同样停在 S1（最低刻度），读数文字仍是 S0 —— 只有 S0 这一档文字与指针错开一档。
  let angle = move || {
    let v = units.get().map_or(1, |u| u.clamp(1, TICKS));
    -90.0 + f64::from(v - 1) * TICK_STEP
  };
  let reading = move || units.get().map_or_else(|| "—".to_owned(), s_reading);

  let ticks = (0..TICKS)
    .map(|i| {
      let a = (-180.0 + f64::from(i) * TICK_STEP).to_radians();
      let x1 = 100.0 + a.cos() * 82.0;
      let y1 = 96.0 + a.sin() * 82.0;
      let x2 = 100.0 + a.cos() * 90.0;
      let y2 = 96.0 + a.sin() * 90.0;
      view! {
        <line
          class="md-smeter-tick"
          x1=format!("{x1:.1}")
          y1=format!("{y1:.1}")
          x2=format!("{x2:.1}")
          y2=format!("{y2:.1}")
        ></line>
      }
    })
    .collect_view();

  view! {
    <div
      class="md-smeter"
      role="img"
      aria-label=move || format!("{} · {}", label.get(), reading())
    >
      <svg viewBox="0 0 200 112" aria-hidden="true">
        <path class="md-smeter-arc" d="M10 96 A 90 90 0 0 1 190 96"></path>
        <path class="md-smeter-pass" d="M171 47 A 90 90 0 0 1 181 66"></path>
        {ticks}
        <text class="md-smeter-label" x="16" y="108">"S1"</text>
        // S5 是第 5 根刻度（-108°）内侧：与指针落点同一个角度，不再画在正上方。
        <text class="md-smeter-label" x="78" y="30" text-anchor="middle">"S5"</text>
        <text class="md-smeter-label md-smeter-label-pass" x="168" y="108">"S9"</text>
        <g class="md-smeter-needle" style=move || format!("--smeter-deg: {:.1}deg", angle())>
          <line x1="100" y1="96" x2="100" y2="22" stroke-width="1.5"></line>
          <circle cx="100" cy="96" r="4"></circle>
        </g>
      </svg>
      <div class="md-smeter-readout">
        <span class="md-smeter-value">{reading}</span>
        <span class="md-label">{move || pass_label.get()}</span>
      </div>
    </div>
  }
}
