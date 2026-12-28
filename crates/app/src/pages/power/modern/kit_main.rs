//! 应急电源组合：四个槽位（汽车电瓶 / 太阳能板 / 充电控制器 / 熔断保护）+ 极性与
//! 熔断提示 + 要点第 5 条整句。
//!
//! 要点下标与编号都取 core 的 `POWER_KIT_TIP` / `format_ordinal`，不在页面里写死 `4` / `05`。

use ham_web_core::power::{POWER_KIT, POWER_KIT_TIP, POWER_TIPS};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::labels::kit_term_key;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn PwKitMain() -> impl IntoView {
  let tip = POWER_TIPS[POWER_KIT_TIP];
  let no = format_ordinal(POWER_KIT_TIP);
  let slots = POWER_KIT
    .iter()
    .enumerate()
    .map(|(index, item)| {
      let key = item.key;
      let term_key = kit_term_key(key);
      let idx = format_ordinal(index);
      view! {
        <li class="md-pw-kit-slot">
          <span class="md-pw-kit-idx md-mono">{idx}</span>
          <b>{move || t(term_key)}</b>
        </li>
      }
    })
    .collect_view();

  view! {
    <div class="md-pw-kit-main" data-tone="green">
      <div class="md-pw-kit-head">
        <span class="md-pw-kit-no md-mono">{no}</span>
        <b>{move || t("knowledge.pw-kit-main-title")}</b>
        <span class="md-pw-kit-flag md-mono">
          {move || t("knowledge.pw-kit-main-flag")}
        </span>
      </div>
      <ol class="md-pw-kit-slots">{slots}</ol>
      <p class="md-pw-kit-note">{move || t("knowledge.pw-kit-main-note")}</p>
      <p class="md-pw-kit-origin md-mono">
        <span>{move || t("knowledge.el-origin-label")}</span>
        {move || kt_tracked(tip)}
      </p>
    </div>
  }
}
