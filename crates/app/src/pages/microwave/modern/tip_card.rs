//! 一张操作要点卡：编号 / 英文微标 / 字形 / 摘词标题 / 整句说明 / 摘词。
//!
//! 整句经 `kt_tracked` 走知识库词典；色相、字形、摘词标题与摘词来自 `MW_TIP_META`
//! 并映射到三语词条。卡片上方 2px 色条区分三条边界，不补推荐口径、功率上限或作用距离。

use ham_web_core::microwave::{MICROWAVE_TIPS, MW_TIP_META};
use leptos::prelude::*;

use super::labels::{tip_key_key, tip_title_key};
use super::tip_glyph::MwTipGlyph;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn MwTipCard(index: usize) -> impl IntoView {
  let meta = MW_TIP_META[index];
  let text = MICROWAVE_TIPS[index];
  let no = meta.no;
  let tone = meta.tone;
  let glyph = meta.glyph;
  let en = meta.en;
  let title_key = tip_title_key(meta.title);
  let keys = meta
    .keys
    .iter()
    .map(|key| {
      let key = tip_key_key(key);
      view! { <span class="md-mw-ch">{move || t(key)}</span> }
    })
    .collect_view();

  view! {
    <article class="md-mw-tip" data-tone=tone data-no=no>
      <div class="md-mw-tip-top">
        <span class="md-mw-tip-no md-mono" aria-hidden="true">{no}</span>
        <span class="md-mw-tip-en md-mono">{en}</span>
        <span class="md-mw-tip-glyph-wrap"><MwTipGlyph kind=glyph /></span>
      </div>
      <b class="md-mw-tip-title">{move || t(title_key)}</b>
      <p class="md-mw-tip-desc">{move || kt_tracked(text)}</p>
      <div class="md-mw-tip-keys">{keys}</div>
    </article>
  }
}
