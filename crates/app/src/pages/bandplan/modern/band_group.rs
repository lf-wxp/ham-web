//! 正册里的一个阅读分组：组号 / 组名 / 波段提示 / 波段与子段计数 + 组内波段。

use ham_web_core::bandplan::BAND_GROUPS;
use leptos::prelude::*;

use super::band_row::BandRow;
use super::{GROUP_META, group_meta_text};
use crate::i18n::t;

#[component]
pub(super) fn BandGroup(index: usize) -> impl IntoView {
  // 组表来自 core、标题词条在 app；两处 `.get()` 兜底，越界时不渲染而不是 panic。
  let Some(spec) = BAND_GROUPS.get(index) else {
    return ().into_any();
  };
  let Some(&(title_key, wavelength)) = GROUP_META.get(index) else {
    return ().into_any();
  };
  let note = move || wavelength.map_or_else(|| t("knowledge.bp-group-low-note"), str::to_owned);
  let no = format!("0{}", index + 1);
  let title_id = format!("md-bp-group-{index}-title");
  let label_id = title_id.clone();
  let bands = spec
    .bands
    .iter()
    .map(|band| view! { <BandRow band=*band /> })
    .collect_view();

  view! {
    <section class="md-bp-group" aria-labelledby=label_id>
      <div class="md-bp-group-head">
        <span class="md-bp-group-no md-mono">{no}</span>
        <h3 id=title_id class="md-bp-group-title">{move || t(title_key)}</h3>
        <span class="md-bp-group-en md-mono">{note}</span>
        <span class="md-bp-group-meta md-mono">{move || group_meta_text(index)}</span>
      </div>
      {bands}
    </section>
  }
  .into_any()
}
