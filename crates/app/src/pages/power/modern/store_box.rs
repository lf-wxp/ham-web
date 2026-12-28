//! 长期存放：三枚词条（适当电量 / 定期补电 / 避免深度放电）+ 要点第 6 条整句。
//!
//! 要点下标与编号都取 core 的 `POWER_STORAGE_TIP` / `format_ordinal`，不在页面里写死 `5` / `06`。

use ham_web_core::power::{POWER_STORAGE, POWER_STORAGE_TIP, POWER_TIPS};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::labels::storage_term_key;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn PwStoreBox() -> impl IntoView {
  let tip = POWER_TIPS[POWER_STORAGE_TIP];
  let no = format_ordinal(POWER_STORAGE_TIP);
  let chips = POWER_STORAGE
    .iter()
    .map(|item| {
      let term_key = storage_term_key(item.key);
      view! { <span>{move || t(term_key)}</span> }
    })
    .collect_view();

  view! {
    <div class="md-pw-store" data-tone="gold">
      <div class="md-pw-kit-head">
        <span class="md-pw-kit-no md-mono">{no}</span>
        <b>{move || t("knowledge.pw-store-title")}</b>
        <span class="md-pw-kit-flag md-mono">
          {move || t("knowledge.pw-store-flag")}
        </span>
      </div>
      <div class="md-pw-store-chips">{chips}</div>
      <p class="md-pw-kit-origin md-mono">
        <span>{move || t("knowledge.el-origin-label")}</span>
        {move || kt_tracked(tip)}
      </p>
    </div>
  }
}
