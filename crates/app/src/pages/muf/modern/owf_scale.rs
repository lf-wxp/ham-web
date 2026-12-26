use leptos::prelude::*;

/// 只标出 OWF 与 MUF 的近似比例，不是当前路径的实测值。
#[component]
pub(super) fn OwfScale() -> impl IntoView {
  view! {
    <div class="md-muf-owf" aria-hidden="true">
      <span class="md-muf-owf-rail">
        <i></i>
      </span>
      <span class="md-muf-owf-axis md-mono">
        <i>"MUF 100%"</i>
        <i>"OWF 85%"</i>
      </span>
    </div>
  }
}
