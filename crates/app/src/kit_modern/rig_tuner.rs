//! 练习仪器面板的「调谐」台：设计板 `F.knob` + `F.slider` 的器械外形 + 题序的真实数据。
//!
//! 外形、刻度、指针、RX 芯与滑块结构照 `docs/design/modern/s9/src/fragments/data-display/{knob,slider}.js`
//! 复刻；调谐量接的是练习里真正可调的量 —— **题序**：旋钮与滑块都指向当前题，
//! 拖动 / 滚轮 / ←→ 即跳题。滑块用共享 `ui::Slider`
//! （现代风渲染即设计板 `s9-slider`：均分刻度 + 橙填充 + 六角滑块 + 数值气泡）。

use ham_web_core::text::format_ordinal;
use leptos::prelude::*;
use wasm_bindgen::JsCast;

use crate::i18n::{t, tf};
use crate::ui::Slider;

use super::ModernReadout;

/// 旋钮行程（度）：设计板 `-135°..135°`。
const SWEEP: f64 = 270.0;

/// PageUp / PageDown 一次跨的题数。
const PAGE_STEP: usize = 10;

/// 「Q 07」式题序读数：`Q` 走词条（与像素风读数屏同一条），题号补到 2 位。
fn q_tag(n: usize) -> String {
  format!("{} {n:02}", t("learning.rig-q"))
}

#[component]
pub fn ModernRigTuner(
  /// 当前题序（0 起）。
  #[prop(into)]
  index: Signal<usize>,
  #[prop(into)] total: Signal<usize>,
  /// 跳到第 `pos` 题（0 起）。
  on_jump: Callback<usize>,
) -> impl IntoView {
  // 0..1 的调谐比例（题序）。
  let pct = move || {
    let total = total.get();
    if total <= 1 {
      0.0
    } else {
      (index.get().min(total - 1) as f64) / ((total - 1) as f64)
    }
  };
  let deg = move || -SWEEP / 2.0 + pct() * SWEEP;
  let on_tick = move || (pct() * 23.0).round() as usize;
  let slider_value = Signal::derive(move || (index.get() + 1) as f64);
  let on_slide = Callback::new(move |v: f64| {
    on_jump.run(
      (v.round() as usize)
        .saturating_sub(1)
        .min(total.get().saturating_sub(1)),
    );
  });
  // 旋钮拖动：按下后横向位移每 12px 走一题。
  let knob_drag = StoredValue::new(None::<(f64, usize)>);

  view! {
    <div class="md-rig-tuner">
      <div class="md-rig-tuner-row">
        // 旋钮：设计板 `.s9-knob`（88px 圆盘、24 根刻度、指针、RX 芯），调的是题序。
        <button
          type="button"
          class="md-knob"
          role="slider"
          aria-label=move || t("learning.rig-tune-label")
          aria-valuemin="1"
          aria-valuemax=move || total.get().to_string()
          aria-valuenow=move || (index.get() + 1).to_string()
          aria-valuetext=move || {
            tf(
              "exam.q-counter",
              &[&format_ordinal(index.get()), &format!("{:03}", total.get())],
            )
          }
          on:pointerdown=move |ev: web_sys::PointerEvent| {
            knob_drag.set_value(Some((ev.client_x() as f64, index.get_untracked())));
            if let Some(el) = ev
              .current_target()
              .and_then(|t| t.dyn_into::<web_sys::HtmlElement>().ok())
            {
              // pointerdown 上的 `prevent_default` 会吞掉后续的 mousedown，按钮不会自己拿到焦点：
              // 手动聚焦，键盘与滚轮才接得上。指针捕获在 pointerup / cancel 时由浏览器自动释放。
              let _ = el.focus();
              let _ = el.set_pointer_capture(ev.pointer_id());
            }
            ev.prevent_default();
          }
          on:pointermove=move |ev: web_sys::PointerEvent| {
            if ev.buttons() != 1 {
              return;
            }
            if let Some((x0, i0)) = knob_drag.get_value() {
              let steps = ((ev.client_x() as f64 - x0) / 12.0).round() as isize;
              let target = (i0 as isize + steps).clamp(0, total.get().saturating_sub(1) as isize);
              on_jump.run(target as usize);
            }
          }
          on:pointerup=move |_| knob_drag.set_value(None)
          on:pointercancel=move |_| knob_drag.set_value(None)
          on:wheel=move |ev: web_sys::WheelEvent| {
            // 只有旋钮拿着焦点（点过它）才接管滚轮：指针路过旋钮时页面照常滚动。
            let focused = ev
              .current_target()
              .and_then(|t| t.dyn_into::<web_sys::Node>().ok())
              .zip(document().active_element())
              .is_some_and(|(node, active)| node.is_same_node(Some(active.unchecked_ref())));
            if !focused {
              return;
            }
            ev.prevent_default();
            // 向上滚翻上一题、向下滚翻下一题；增量恰好为 0（触控板静止抖动）时不动。
            let delta = (ev.delta_y().signum()) as isize;
            let target = (index.get() as isize + delta)
              .clamp(0, total.get().saturating_sub(1) as isize);
            on_jump.run(target as usize);
          }
          on:keydown=move |ev: web_sys::KeyboardEvent| {
            let last = total.get().saturating_sub(1);
            let cur = index.get();
            // `role="slider"` 的键位约定：方向键 ±1，PageUp / PageDown ±10，Home / End 首尾。
            let target = match ev.key().as_str() {
              "ArrowLeft" | "ArrowDown" => cur.saturating_sub(1),
              "ArrowRight" | "ArrowUp" => (cur + 1).min(last),
              "PageDown" => cur.saturating_sub(PAGE_STEP),
              "PageUp" => (cur + PAGE_STEP).min(last),
              "Home" => 0,
              "End" => last,
              _ => return,
            };
            ev.prevent_default();
            on_jump.run(target);
          }
        >
          <span class="md-knob-ticks" aria-hidden="true">
            {(0..24)
              .map(|i| {
                view! {
                  <i
                    style=format!("transform: rotate({}deg)", i as i32 * 15 - 180)
                    data-on=move || (i == on_tick()).then_some("1")
                  ></i>
                }
              })
              .collect_view()}
          </span>
          <span
            class="md-knob-pointer"
            style=move || format!("transform: rotate({:.1}deg)", deg())
            aria-hidden="true"
          ></span>
          <span class="md-knob-core" aria-hidden="true">
            <span>{move || t("learning.rig-rx")}</span>
          </span>
        </button>

        <div class="md-rig-tuner-meta">
          <span class="md-label">{move || t("learning.rig-tune")}</span>
          <ModernReadout text=Signal::derive(move || q_tag(index.get() + 1)) />
          <span class="md-practice-rig-note">{move || t("learning.rig-tune-hint")}</span>
        </div>
      </div>

      // 题序滑块：共享 `ui::Slider`（现代风即设计板 `s9-slider`：均分刻度 + 橙填充 + 六角滑块 + 气泡）。
      // 外面包一层闭包：`max` / 刻度是挂载期的值，题量变了（换筛选 / 变体）就重建滑块，不靠「整页会重挂」。
      {move || {
        let max_total = total.get().max(1);
        // 设计板的刻度行是 `space-between` 均分；标签取首、1/4、1/2、3/4、末五题（真实题序）。
        let marks = (0..5)
          .map(|i| {
            let pos = ((f64::from(i) / 4.0) * (max_total.saturating_sub(1)) as f64).round() as usize;
            ((pos + 1) as f64, q_tag(pos + 1))
          })
          .collect::<Vec<_>>();
        view! {
          <Slider
            value=slider_value
            on_change=on_slide
            min=1.0
            max=max_total as f64
            step=1.0
            marks=marks
            bubble=true
            aria_label=Signal::derive(move || t("learning.rig-slider-label"))
            aria_valuetext=Signal::derive(move || {
              tf(
                "exam.q-counter",
                &[&format_ordinal(index.get()), &format!("{:03}", total.get())],
              )
            })
            class="md-rig-slider"
          />
        }
      }}
    </div>
  }
}
