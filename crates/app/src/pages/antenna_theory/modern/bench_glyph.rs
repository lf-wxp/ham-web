//! 理论台每行 40 × 24 的微字形：只表达关系
//! （轴 + 两条边界 / 一条峰线 / 温标 + 叠条 / 两根天线 + 间距）。

use leptos::prelude::*;

fn glyph_markup(kind: &str) -> &'static str {
  match kind {
    "range" => concat!(
      r#"<path class="md-ath-bench-axis" d="M4 16h32"></path>"#,
      r#"<path class="md-ath-bench-mark" d="M14 7v12M26 7v12"></path>"#,
    ),
    "q" => concat!(
      r#"<path class="md-ath-bench-line" d="M4 19h32"></path>"#,
      r#"<path class="md-ath-bench-peak" d="M8 19L18 7l4 12L30 19"></path>"#,
    ),
    "noise" => concat!(
      r#"<path class="md-ath-bench-axis" d="M8 4v16"></path>"#,
      r#"<path class="md-ath-bench-mark" d="M5 8h6M5 16h6"></path>"#,
      r#"<path class="md-ath-bench-peak" d="M18 19h18"></path>"#,
      r#"<path class="md-ath-bench-line" d="M18 13h12"></path>"#,
    ),
    _ => concat!(
      r#"<path class="md-ath-bench-mark" d="M12 5v14M28 5v14"></path>"#,
      r#"<path class="md-ath-bench-axis" d="M12 19h16"></path>"#,
      r#"<path class="md-ath-bench-line" d="M8 12h8M24 12h8"></path>"#,
    ),
  }
}

#[component]
pub(super) fn AthBenchGlyph(kind: &'static str) -> impl IntoView {
  view! {
    <svg
      class="md-ath-bench-svg"
      viewBox="0 0 40 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      inner_html=glyph_markup(kind)
    ></svg>
  }
}
