//! 一条划分行：范围（含卫星标）+ 使用状态 + 备注 + 首次引用脚注原文。

use ham_web_core::bands::{BANDS, Remark};
use leptos::prelude::*;

use super::inline_notes::InlineNotes;
use super::remark_view::RemarkView;
use super::translated;
use super::usage_badge::UsageBadge;
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon};

#[component]
pub(super) fn AllocRow(
  band_index: usize,
  alloc_index: usize,
  active: RwSignal<Option<&'static str>>,
  jump: Callback<&'static str>,
) -> impl IntoView {
  let band = &BANDS[band_index];
  let allocation = &band.allocations[alloc_index];
  let satellite = allocation.is_satellite();
  let merged = allocation.remark == Remark::MergedAbove;
  let sat = satellite.then(|| {
    view! {
      <span class="md-bd-sat" title=move || t("knowledge.amateur-satellite-service")>
        <ModernIcon kind=MIcon::Satellite />
        {move || t("radio.satellite")}
      </span>
    }
  });

  view! {
    <li
      class="md-bd-alloc"
      data-usage=allocation.usage.slug()
      data-sat=if satellite { "1" } else { "0" }
      data-merged=merged.then_some("1")
    >
      <div class="md-bd-range">
        <b class="md-mono">{translated(allocation.range)}</b>
        {sat}
      </div>
      <UsageBadge usage=allocation.usage />
      <div class="md-bd-remark">
        <RemarkView
          band_index=band_index
          alloc_index=alloc_index
          active=active
          jump=jump
        />
      </div>
      <InlineNotes band_index=band_index alloc_index=alloc_index active=active />
    </li>
  }
}
