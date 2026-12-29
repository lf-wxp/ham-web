//! 一张使用要点边界卡：编号 / 短名 / 边界名 / 关键行 / 摘词 / 完整整句。
//!
//! 整句经 `kt_tracked` 走知识库词典；短名、边界名、关键行与摘词来自 `PA_TIP_META`
//! 并映射到三语词条。卡片上方 2px 色条区分四条边界，不补型号、功率档或散热方案。

use ham_web_core::amplifier::{PA_TIP_META, PA_TIPS};
use leptos::prelude::*;

use super::labels::{chip_key, guard_key, short_key, tip_key_key};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn AmpTipCard(index: usize) -> impl IntoView {
  let meta = PA_TIP_META[index];
  let text = PA_TIPS[index];
  let no = meta.no;
  let tone = meta.tone;
  let short = short_key(meta.short);
  let guard = guard_key(meta.guard);
  let key = tip_key_key(meta.key);
  let chips = meta
    .chips
    .iter()
    .map(|chip| {
      let chip = chip_key(chip);
      view! { <span>{move || t(chip)}</span> }
    })
    .collect_view();

  view! {
    <article class="md-amp-tip" data-tone=tone data-no=no>
      <div class="md-amp-tip-head">
        <span class="md-amp-tip-no md-mono" aria-hidden="true">{no}</span>
        <span class="md-amp-tip-short">{move || t(short)}</span>
        <span class="md-amp-tip-guard md-mono">{move || t(guard)}</span>
      </div>
      <p class="md-amp-tip-key">{move || t(key)}</p>
      <div class="md-amp-tip-chips">{chips}</div>
      <p class="md-amp-tip-text">{move || kt_tracked(text)}</p>
    </article>
  }
}
