//! 页头右侧的校样章：虚线描边、轻微旋转的印前印章（`aria-hidden` 装饰）。
//!
//! 底行 `04 + 04` 由 core 的必备 / 建议条数两位补零派生；读数同时写在标题行计数里，
//! 读屏不依赖印章。

use leptos::prelude::*;

use super::labels::stamp_pair_text;

#[component]
pub(super) fn QslcStamp() -> impl IntoView {
  view! {
    <div class="md-qslc-stamp" aria-hidden="true">
      <span class="md-qslc-stamp-top md-mono">"QSL"</span>
      <span class="md-qslc-stamp-mid">"CARD" <br /> "BRIEF"</span>
      <span class="md-qslc-stamp-bottom md-mono">{move || stamp_pair_text()}</span>
    </div>
  }
}
