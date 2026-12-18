//! 现代风 CW 操作页：页头 + 通联四拍。

use leptos::prelude::*;

use super::head::CwHead;
use super::sequence::CwSequence;

#[component]
pub(crate) fn ModernCwOpPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-cw-page">
        <CwHead />
        <CwSequence />
      </div>
    </div>
  }
}
