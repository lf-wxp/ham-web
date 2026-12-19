//! 编码块示意：9 个小格只表达「数据 + 校验 / 纠错 / 重排」的抽象关系，
//! 不表示真实码长或码率；整块装饰（`aria-hidden`），语义由族名与族注承担。

use ham_web_core::digital_comms::CodingFamily;
use leptos::prelude::*;

#[component]
pub(super) fn CodeGlyph(kind: CodingFamily) -> impl IntoView {
  let cells = (0..9).map(|_| view! { <i></i> }).collect_view();
  view! {
    <span class="md-dcm-code-glyph" data-kind=kind.as_str() aria-hidden="true">
      {cells}
    </span>
  }
}
