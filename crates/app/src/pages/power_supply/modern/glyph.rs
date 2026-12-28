//! 三种电源符号（`viewBox` 56×40）：线性 = 平滑正弦、开关 = 方波、电池 = 电芯。
//!
//! 只表达「连续 / 开关 / 化学」的印象，不标型号、电压或波形参数；符号按 `viewBox`
//! 比例锁盒居中，不随容器横向拉伸。图标是纯装饰（`aria-hidden`），名称由旁边的文字给出。

use leptos::prelude::*;

/// 一种符号的内部标记（颜色走 `currentColor`，由 `data-tone` 的 `--pws-ink` 决定）。
fn glyph_markup(kind: &str) -> &'static str {
  match kind {
    "linear" => {
      r#"<path class="md-pws-glyph-line" d="M2 22c7-16 14-16 21 0s14 16 21 0 14-16 16 0"></path>"#
    }
    "switch" => r#"<path class="md-pws-glyph-line" d="M2 22h8V8h12v28h12V8h12v28h10"></path>"#,
    "battery" => concat!(
      r#"<rect class="md-pws-glyph-box" x="4" y="10" width="42" height="24" rx="3"></rect>"#,
      r#"<path class="md-pws-glyph-line" d="M46 18h6v8h-6M12 10V5h8M14 17v10M22 17v10M30 17v10M38 17v10"></path>"#,
    ),
    _ => "",
  }
}

#[component]
pub(super) fn PwsGlyph(kind: &'static str) -> impl IntoView {
  let markup = glyph_markup(kind);
  view! {
    <svg
      class="md-pws-glyph"
      viewBox="0 0 56 40"
      fill="none"
      aria-hidden="true"
      focusable="false"
      inner_html=markup
    ></svg>
  }
}
