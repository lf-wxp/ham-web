//! 02 架设要点的位置小图：56×56 线框（高度箭头 / 拉线绝缘子 / 馈线 + 接地 / 电力线 + 雷雨）。
//!
//! 只表示要点涉及的位置，不表示尺寸、安全距离、接地电阻或绝缘子数量；
//! 纯装饰 `aria-hidden`，读屏由关名与原文承担。

use leptos::prelude::*;

fn gate_markup(kind: &str) -> &'static str {
  match kind {
    "height" => concat!(
      r#"<path d="M16 46V14"></path>"#,
      r#"<path d="M10 20l6-6 6 6"></path>"#,
      r#"<path d="M38 46V28"></path>"#,
      r#"<path d="M32 34l6-6 6 6"></path>"#,
      r#"<path d="M8 46H44"></path>"#,
    ),
    "guy" => concat!(
      r#"<path d="M28 48V10"></path>"#,
      r#"<path d="M28 13L19 27M16 32L8 46"></path>"#,
      r#"<path d="M28 13L37 27M40 32L48 46"></path>"#,
      r#"<circle cx="17.5" cy="29.5" r="2.2" fill="currentColor" stroke="none"></circle>"#,
      r#"<circle cx="38.5" cy="29.5" r="2.2" fill="currentColor" stroke="none"></circle>"#,
    ),
    "feedline" => concat!(
      r#"<path d="M8 16H28l8 10"></path>"#,
      r#"<circle cx="36" cy="26" r="3"></circle>"#,
      r#"<path d="M36 29V38"></path>"#,
      r#"<path d="M26 43H46M30 47H42M34 51H38"></path>"#,
    ),
    _ => concat!(
      r#"<path d="M30 6L15 32h10l-4 18 17-27h-10l5-17z" fill="currentColor" stroke="none" opacity=".9"></path>"#,
      r#"<path d="M8 48L40 8" opacity=".3"></path>"#,
    ),
  }
}

#[component]
pub(super) fn AiGateFigure(kind: &'static str) -> impl IntoView {
  view! {
    <svg
      class="md-ai-gmini"
      viewBox="0 0 56 56"
      fill="none"
      stroke="currentColor"
      stroke-width="1.7"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
      inner_html=gate_markup(kind)
    ></svg>
  }
}
