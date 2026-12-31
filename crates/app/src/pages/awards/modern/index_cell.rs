//! 计数对象索引的一格：24px 对象字形 + 编号 + 对象名 + `简称 · 机构` + 门槛读数 + 口径。
//!
//! 一奖一对象；对象名与门槛只从 `AWARD_META` 摘词，格内只用文字与字形，不画可点击控件。

use ham_web_core::awards::{AWARDS, award_meta};
use leptos::prelude::*;

use super::glyph::AwGlyph;
use super::labels::{note_text, object_text, threshold_aria_text, unit_text, value_text};
use crate::data::kt_tracked;

#[component]
pub(super) fn AwIndexCell(
  /// `AWARDS` 源表下标（0–6）。
  index: usize,
) -> impl IntoView {
  let meta = award_meta(index);
  let (abbr, _, org, _) = AWARDS.get(index).copied().unwrap_or(AWARDS[0]);
  let title_id = format!("md-aw-obj-{}", meta.no);
  view! {
    <article class="md-aw-obj" data-tone=meta.tone aria-labelledby=title_id.clone()>
      <div class="md-aw-obj-top">
        <span class="md-aw-obj-glyphwrap">
          <AwGlyph kind=meta.glyph />
        </span>
        <span class="md-aw-obj-no md-mono" aria-hidden="true">
          {meta.no}
        </span>
      </div>
      <h3 class="md-aw-obj-name" id=title_id.clone()>
        {move || object_text(meta)}
      </h3>
      <p class="md-aw-obj-award md-mono">
        <b>{abbr}</b>
        " · "
        {move || kt_tracked(org)}
      </p>
      <div class="md-aw-obj-target" role="group" aria-label=move || threshold_aria_text(meta)>
        <b class="md-mono">{move || value_text(meta)}</b>
        {move || {
          let unit = unit_text(meta);
          (!unit.is_empty()).then(|| view! { <span>{unit}</span> })
        }}
      </div>
      <p class="md-aw-obj-note">{move || note_text(meta)}</p>
    </article>
  }
}
