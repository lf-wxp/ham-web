//! 03 陷阱手册的一行：编号 + 分类词 + 读数症状 + 机理原文。
//!
//! 说明里的 `**匹配**` 是 core 原文的强调标记：用 `emphasis_parts` 拆成普通 / 粗体片段
//! 渲染成 `<strong>`，数据层不改。分类词映射到界面词条；颜色只分区（`data-tone`），
//! 不表示严重程度。

use ham_web_core::feedline::emphasis_parts;
use ham_web_core::meters::{SWR_PITFALL_META, SWR_PITFALLS};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::labels::pitfall_tag_key;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn MlabTrapRow(index: usize) -> impl IntoView {
  let (title, desc) = SWR_PITFALLS[index];
  let meta = SWR_PITFALL_META[index];
  let no = format_ordinal(index);
  let tone = meta.tone;
  let tag_key = pitfall_tag_key(meta.tag);

  view! {
    <li class="md-mlab-trap" data-tone=tone>
      <span class="md-mlab-trap-no md-mono" aria-hidden="true">{no}</span>
      <div class="md-mlab-trap-id">
        <span class="md-mlab-trap-tag">{move || t(tag_key)}</span>
        <h3 class="md-mlab-trap-title">{move || kt_tracked(title)}</h3>
      </div>
      <p class="md-mlab-trap-desc">
        {move || {
          emphasis_parts(&kt_tracked(desc))
            .into_iter()
            .map(|(part, strong)| {
              if strong {
                view! { <strong>{part.to_owned()}</strong> }.into_any()
              } else {
                view! { <span>{part.to_owned()}</span> }.into_any()
              }
            })
            .collect_view()
        }}
      </p>
    </li>
  }
}
