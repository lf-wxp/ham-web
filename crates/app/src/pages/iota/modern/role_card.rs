//! 一张通联角色卡（激活者 / 追逐者）：编号 / 线稿 / 标题 / 原文 / 摘词标签。
//!
//! 术语与说明逐字取自 `IOTA_CONCEPTS[2..4]`（经 `kt_tracked`），色相与标签只从原文摘词；
//! 线稿只画「岛上天线」与「守听记录」两种姿态，不表示功率、距离或成绩。

use ham_web_core::iota::{IOTA_CONCEPTS, IOTA_ROLE_META};
use leptos::prelude::*;

use super::labels::{concept_no_text, role_tag_text};
use super::role_glyph::IotaRoleGlyph;
use crate::data::kt_tracked;

#[component]
pub(super) fn IotaRoleCard(index: usize) -> impl IntoView {
  let meta = IOTA_ROLE_META
    .get(index)
    .copied()
    .unwrap_or(IOTA_ROLE_META[0]);
  let concept_index = index + 2;
  let (term, desc) = IOTA_CONCEPTS
    .get(concept_index)
    .copied()
    .unwrap_or(IOTA_CONCEPTS[2]);
  let tone = meta.tone;
  let glyph = if index == 0 { "activator" } else { "chaser" };
  let tag_tone = (tone == "blue").then_some("blue");

  view! {
    <article class="md-iota-role" data-tone=tone>
      <div class="md-iota-role-head">
        <span class="md-iota-concept-no md-mono">{concept_no_text(concept_index)}</span>
        <IotaRoleGlyph kind=glyph />
      </div>
      <h3 class="md-iota-role-title">{move || kt_tracked(term)}</h3>
      <p class="md-iota-role-desc">{move || kt_tracked(desc)}</p>
      <div class="md-iota-role-tags">
        {meta
          .tags
          .into_iter()
          .map(|tag| {
            view! {
              <span class="md-iota-tag" data-tone=tag_tone>
                {move || role_tag_text(tag)}
              </span>
            }
          })
          .collect_view()}
      </div>
    </article>
  }
}
