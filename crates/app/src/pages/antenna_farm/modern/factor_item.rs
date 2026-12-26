//! 01 规划要素的一条：42px 编号槽（F1–F6 + 描边锚点 A1–A6）+ 术语 / 英文小标 +
//! 原文整句 + 原文摘录胶囊。
//!
//! 术语与说明逐字取自 `FARM_FACTORS`（经 `kt_tracked` 挂词典）；编号、锚点与
//! 摘录只服务扫读，不替代原文。

use ham_web_core::antenna_farm::{FARM_FACTOR_META, FARM_FACTORS};
use leptos::prelude::*;

use super::labels::{factor_chip_keys, factor_en_text};
use crate::data::kt_tracked;
use crate::i18n::{t, tf};

#[component]
pub(super) fn AfFactorItem(index: usize) -> impl IntoView {
  let meta = &FARM_FACTOR_META[index];
  let (term, text) = FARM_FACTORS[index];
  let chips = factor_chip_keys(meta.key)
    .iter()
    .map(|&key| view! { <span>{move || t(key)}</span> })
    .collect_view();

  view! {
    <li class="md-af-item" id=format!("md-af-{}", meta.key) data-tone=meta.tone>
      <div class="md-af-item-no">
        <b class="md-mono">{meta.no}</b>
        <span
          class="md-af-anchor md-mono"
          role="img"
          aria-label=move || tf("knowledge.af-anchor-aria", &[meta.anchor])
        >
          {meta.anchor}
        </span>
      </div>
      <div class="md-af-item-main">
        <div class="md-af-item-head">
          <h3>{move || kt_tracked(term)}</h3>
          <span class="md-af-item-en md-mono">{move || factor_en_text(meta.key)}</span>
        </div>
        <p class="md-af-item-text">{move || kt_tracked(text)}</p>
        <div class="md-af-chips">{chips}</div>
      </div>
    </li>
  }
}
