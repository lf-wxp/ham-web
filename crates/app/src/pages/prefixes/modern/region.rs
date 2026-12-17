//! 单个大洲组：组号 / 大洲名 / 条数 + 前缀-实体两列行（`<dl>`）。
//!
//! 组号与锚点由 `enumerate()` 派生；行不点击、不展开，实体沿用知识库词典译文。

use ham_web_core::prefixes::PrefixGroup;
use leptos::prelude::*;

use super::{items_text, region_id, region_no, region_title_id};
use crate::data::kt_tracked;

#[component]
pub(super) fn PrefixRegion(index: usize, group: PrefixGroup) -> impl IntoView {
  let id = region_id(index);
  let title_id = region_title_id(index);
  let title_for_section = title_id.clone();
  let title_for_list = title_id.clone();
  let no = region_no(index);
  let region = group.region;
  let count = group.prefixes.len();
  let prefixes = group.prefixes;

  view! {
    <section
      class="md-pfx-region"
      id=id
      aria-labelledby=title_for_section
      tabindex="-1"
    >
      <div class="md-pfx-region-head">
        <span class="md-pfx-region-no md-mono" aria-hidden="true">{no}</span>
        <h2 class="md-pfx-region-title" id=title_id>
          {move || kt_tracked(region)}
        </h2>
        <span class="md-pfx-region-count md-mono">
          {move || items_text(count)}
        </span>
      </div>
      <dl class="md-pfx-rows" aria-labelledby=title_for_list>
        {prefixes
          .iter()
          .map(|entry| {
            let entity = entry.entity;
            view! {
              <div class="md-pfx-row">
                <dt class="md-pfx-prefix md-mono">{entry.prefix}</dt>
                <dd class="md-pfx-entity">{move || kt_tracked(entity)}</dd>
              </div>
            }
          })
          .collect_view()}
      </dl>
    </section>
  }
}
