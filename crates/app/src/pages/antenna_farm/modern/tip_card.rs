//! 02 实践要点的一张卡：T1–T4 编号 + 右上 58×40 小图 → 标题 → 原文整句 →
//! 底部「对应要素」胶囊（F 编号 + 术语）。
//!
//! 要点原文逐字取自 `FARM_TIPS`（经 `kt_tracked` 挂词典）；标题、小图与对应要素
//! 只服务扫读，不替代原文，也不写频率、间距、驻波比或接地电阻数值。

use ham_web_core::antenna_farm::{FARM_TIP_META, FARM_TIPS};
use leptos::prelude::*;

use super::labels::{factor_term_for_link, tip_aria_text, tip_links_label, tip_title_text};
use super::tip_glyph::AfTipGlyph;
use crate::data::kt_tracked;

#[component]
pub(super) fn AfTipCard(index: usize) -> impl IntoView {
  let meta = &FARM_TIP_META[index];
  let text = FARM_TIPS[index];
  let links = meta
    .links
    .iter()
    .map(|&no| {
      let term = factor_term_for_link(no);
      view! {
        <span class="md-af-link-chip">
          <b class="md-mono">{no}</b>
          {move || kt_tracked(term)}
        </span>
      }
    })
    .collect_view();

  view! {
    <article class="md-af-tip" id=format!("md-af-tip-{}", meta.key) data-tone=meta.tone>
      <header class="md-af-tip-head">
        <span class="md-af-tip-no md-mono">{meta.no}</span>
        <span
          class="md-af-tip-glyph"
          role="img"
          aria-label=move || tip_aria_text(meta.key)
        >
          <AfTipGlyph kind=meta.glyph />
        </span>
      </header>
      <h3>{move || tip_title_text(meta.key)}</h3>
      <p class="md-af-tip-text">{move || kt_tracked(text)}</p>
      <div class="md-af-tip-links">
        <span class="md-af-tip-links-label">{move || tip_links_label()}</span>
        {links}
      </div>
    </article>
  }
}
