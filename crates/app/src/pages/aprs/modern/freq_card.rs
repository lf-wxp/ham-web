//! 一张频点卡：22px 等宽频点 + `MHz` + 右上区域数（共用卡多一段「共用」），下方按区域成行。
//!
//! 频点值与每条区域原文取自 `APRS_FREQS`（经知识库词典）；同频分组、区域名与补充标签
//! 来自 `APR_FREQ_GROUPS[index]`（呈现派生）。原文整句逐行保留，不合并中国与日本两条文案。

use ham_web_core::aprs::{APR_FREQ_GROUPS, APRS_FREQS, freq_value};
use leptos::prelude::*;

use super::{region_count_text, translated};
use crate::i18n::t;

#[component]
pub(super) fn FreqCard(index: usize) -> impl IntoView {
  let group = &APR_FREQ_GROUPS[index];
  let freq = freq_value(APRS_FREQS[group.source].0);
  let count_text = move || {
    let base = region_count_text(group.regions.len());
    if group.shared() {
      format!("{base} · {}", t("knowledge.apr-freq-shared"))
    } else {
      base
    }
  };
  let label_id = format!("md-apr-freq-{}", index + 1);
  let labelled_by = label_id.clone();
  let rows = group
    .regions
    .iter()
    .map(|region| {
      let tag = region.tag;
      let text = APRS_FREQS[region.source].1;
      view! {
        <div class="md-apr-freq-row">
          <div class="md-apr-freq-region">
            <span>{translated(region.name)}</span>
            {tag.map(|tag| view! { <i class="md-mono">{tag}</i> })}
          </div>
          <p class="md-apr-freq-text">{translated(text)}</p>
        </div>
      }
    })
    .collect_view();

  view! {
    <article
      class="md-apr-freq"
      data-tone=group.tone.as_str()
      aria-labelledby=labelled_by
    >
      <header class="md-apr-freq-head">
        <h3 class="md-apr-freq-value md-mono" id=label_id>{freq}</h3>
        <span class="md-apr-freq-unit md-mono">"MHz"</span>
        <span class="md-apr-freq-count">{count_text}</span>
      </header>
      <div class="md-apr-freq-rows">{rows}</div>
    </article>
  }
}
