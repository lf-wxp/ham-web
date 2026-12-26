//! N1 链路：端馈阻抗 → unun → 同轴线，三个节点按原文量级排列。
//!
//! 读数取自 `PRACTICAL_EFHW_CHAIN`；中间 `unun` 节点用 tone 边框强调，
//! 节点间箭头只做视觉连接，整组是一个 `role="img"`。

use ham_web_core::practical_antennas::PRACTICAL_EFHW_CHAIN;
use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn PtChain() -> impl IntoView {
  let mut items: Vec<AnyView> = Vec::new();
  for (index, &value) in PRACTICAL_EFHW_CHAIN.iter().enumerate() {
    if index > 0 {
      items
        .push(view! { <span class="md-pt-chain-arrow" aria-hidden="true">"→"</span> }.into_any());
    }
    let label = match index {
      0 => view! { <i>{move || t("knowledge.pt-chain-feed")}</i> }.into_any(),
      1 => view! { <i>"unun"</i> }.into_any(),
      _ => view! { <i>{move || t("knowledge.pt-chain-coax")}</i> }.into_any(),
    };
    let emphasis = (index == 1).then_some("1");
    items.push(
      view! {
        <span class="md-pt-chain-node" data-emphasis=emphasis>
          {label}
          <b class="md-mono">{value}</b>
        </span>
      }
      .into_any(),
    );
  }

  view! {
    <div class="md-pt-chain" role="img" aria-label=move || t("knowledge.pt-chain-aria")>
      {items}
    </div>
  }
}
