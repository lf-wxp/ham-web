//! 02 实践要点的小图：64×46 线框（正交双线 / 带通滤波链路 / 两行台账 / 接地符号）。
//!
//! 只画关系，不写频率、间距、驻波比或接地电阻，也不表示施工顺序；
//! 纯装饰 `aria-hidden`，读屏说明由外层 `.md-af-tip-glyph` 的 `role="img"` 承担。

use leptos::prelude::*;

fn glyph_markup(kind: &str) -> &'static str {
  match kind {
    "cross" => concat!(
      r#"<path d="M6 20h52M32 6v28"></path>"#,
      r#"<circle cx="32" cy="20" r="2.2"></circle>"#,
    ),
    "bpf" => concat!(
      r#"<path d="M6 20h14M52 20h6"></path>"#,
      r#"<rect x="20" y="12" width="16" height="16" rx="1"></rect>"#,
      r#"<path d="M24 20h8M28 16v8"></path>"#,
      r#"<path d="M58 20l4-4v8z"></path>"#,
    ),
    "ledger" => concat!(
      r#"<path d="M8 10h48M8 10v28M8 38h48"></path>"#,
      r#"<path d="M37 10v28"></path>"#,
      r#"<path d="M14 19h18M14 28h12"></path>"#,
      r#"<path d="M43 19h8M43 28h6"></path>"#,
    ),
    "ground" => concat!(
      r#"<path d="M32 6v18"></path>"#,
      r#"<path d="M26 12h12M23 18h18M20 24h24"></path>"#,
      r#"<path d="M32 24v8"></path>"#,
      r#"<path d="M18 32h28M22 37h20M27 42h10"></path>"#,
    ),
    _ => "",
  }
}

#[component]
pub(super) fn AfTipGlyph(kind: &'static str) -> impl IntoView {
  view! {
    <svg
      class="md-af-glyph-svg"
      viewBox="0 0 64 46"
      fill="none"
      aria-hidden="true"
      focusable="false"
      inner_html=glyph_markup(kind)
    ></svg>
  }
}
