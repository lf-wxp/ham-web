//! 02 维护四则的卡片小图：56×56 线框（三格表 / 记录页 / 雷电与地 / 文件与校验章）。
//!
//! 只表示物件形态，不做读数或进度；纯装饰 `aria-hidden`，读屏由卡片标签与正文承担。

use leptos::prelude::*;

fn maint_markup(kind: &str) -> &'static str {
  match kind {
    "test" => concat!(
      r#"<path d="M8 42h40"></path>"#,
      r#"<path d="M14 42V26M28 42V16M42 42V32"></path>"#,
      r#"<path d="M28 8v5"></path>"#,
      r#"<path d="M10 48h36" stroke-opacity=".45"></path>"#,
    ),
    "log" => concat!(
      r#"<rect x="12" y="8" width="32" height="40" rx="2"></rect>"#,
      r#"<path d="M18 18h20M18 26h20M18 34h12"></path>"#,
      r#"<path d="M8 12h4v26" stroke-opacity=".45"></path>"#,
    ),
    "ground" => concat!(
      r#"<path d="M32 7L22 26h7l-4 12 14-18h-8l6-13z"></path>"#,
      r#"<path d="M18 43h28M22 48h20M27 53h10"></path>"#,
    ),
    _ => concat!(
      r#"<path d="M14 8h24l8 8v32H14z"></path>"#,
      r#"<path d="M38 8v8h8"></path>"#,
      r#"<path d="M20 24h18M20 30h18M20 36h9"></path>"#,
      r#"<circle cx="38" cy="42" r="7"></circle>"#,
      r#"<path d="M34 42l3 3 5-6"></path>"#,
    ),
  }
}

#[component]
pub(super) fn MaintGlyph(kind: &'static str) -> impl IntoView {
  view! {
    <svg
      class="md-rpb-maint-svg"
      viewBox="0 0 56 56"
      fill="none"
      stroke="currentColor"
      stroke-width="1.7"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
      inner_html=maint_markup(kind)
    ></svg>
  }
}
