//! 04 三张测量卡：替代法（比较法）/ 三天线法 / 远场与误差（带 5 个误差来源胶囊）。

use leptos::prelude::*;

use super::labels::METHOD_TAG_KEYS;
use super::method_card::AtpMethodCard;

#[component]
pub(super) fn AtpMethods() -> impl IntoView {
  let cards = (0..METHOD_TAG_KEYS.len())
    .map(|index| view! { <AtpMethodCard index=index /> })
    .collect_view();
  view! { <div class="md-atp-methods">{cards}</div> }
}
