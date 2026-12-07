//! 三格信号条：通联结果 1–3 格的可视读数（设计板关卡带里的 `▮▮▯`）。
//!
//! 与像素风的 `components::radio::SignalBars` 是两套 DOM：那边的竖条按像素格画在点阵屏里，
//! 这里是三根 4px 的圆角竖条，颜色只取 `--md-green`（已达成）/ `--md-border-strong`（未达成）。
//! 条本身是装饰（`aria-hidden`），格数由旁边的 `label` 文本承担 —— 读屏不念方块字符。
//!
//! 复用场景：通联路线的关卡带与信号格规则表；任何「1–3 格信号」的读数（图鉴、日志）都用它。

use leptos::prelude::*;

use crate::ui::TextValue;

/// 三格信号条。`lit` 是点亮的格数（超过 3 按 3 截断）。
#[component]
pub fn ModernSignalBars(
  #[prop(into)] lit: Signal<u8>,
  /// 读屏用的完整说法（「3 / 3 格信号」）。不传时三根条只作装饰，不产生额外文本。
  #[prop(optional, into)]
  label: Option<TextValue>,
) -> impl IntoView {
  let lit = Signal::derive(move || lit.get().min(3));
  view! {
    <span class="md-sigbars">
      {(0..3u8)
        .map(|i| {
          view! {
            <i
              class="md-sigbar"
              aria-hidden="true"
              data-lit=move || (i < lit.get()).then_some("")
            ></i>
          }
        })
        .collect_view()}
      {label
        .map(|l| view! { <span class="sr-only">{move || l.get()}</span> })}
    </span>
  }
}
