//! 一张软件卡：序号 + 名称 + 种类标签 + 平台标签 chips + 原文说明。
//!
//! 序号是全局软件编号（数字模式卡片沿用第 05 号），平台标签只摘原文用词；
//! 序号 `aria-hidden`，名称挂 `aria-labelledby` 作为 `article` 的无障碍名。

use ham_web_core::sdr::{SDR_SOFTWARE, SDR_SOFTWARE_META};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::{chip_label, group_meta};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn SoftwareCard(index: usize) -> impl IntoView {
  let (name, desc) = SDR_SOFTWARE[index];
  let meta = &SDR_SOFTWARE_META[index];
  let group = meta.group;
  let kind_key = group_meta(group).kind_key;
  let no = format_ordinal(index);
  let label_id = format!("md-sdr-soft-{}", index + 1);
  let chips = meta
    .chips
    .iter()
    .map(|&chip| {
      let text = move || chip_label(chip);
      view! { <span>{text}</span> }
    })
    .collect_view();

  view! {
    <article
      class="md-sdr-soft"
      data-group=group.as_str()
      aria-labelledby=label_id.clone()
    >
      <header class="md-sdr-soft-head">
        <span class="md-sdr-soft-no md-mono" aria-hidden="true">
          {no}
        </span>
        <h3 class="md-sdr-soft-name" id=label_id.clone()>
          {move || kt_tracked(name)}
        </h3>
        <span class="md-sdr-soft-kind">{move || t(kind_key)}</span>
      </header>
      <div class="md-sdr-soft-chips">{chips}</div>
      <p class="md-sdr-soft-text">{move || kt_tracked(desc)}</p>
    </article>
  }
}
