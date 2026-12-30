//! 样板纸面的一个区段格（左栏）：编号 + 中文名 + 英文微标；BT 行只有英文微标。
//!
//! `no` 为空即 BT 分隔行（`data-mark="1"`），不编号、用金色区分。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn RgZone(
  #[prop(optional)] no: Option<&'static str>,
  #[prop(optional)] name_key: Option<&'static str>,
  en: &'static str,
) -> impl IntoView {
  let mark = no.is_none();
  view! {
    <div class="md-rg-zone" data-mark=mark.then_some("1")>
      {no.map(|no| view! { <span class="md-rg-zone-no md-mono" aria-hidden="true">{no}</span> })}
      {name_key.map(|key| view! { <span class="md-rg-zone-name">{move || t(key)}</span> })}
      <span class="md-rg-zone-en md-mono">{en}</span>
    </div>
  }
}
