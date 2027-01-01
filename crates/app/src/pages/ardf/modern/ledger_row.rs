//! 方位账本的一行：行号 + 4 格输入 + 状态点。
//!
//! 一行填完（纬度 / 经度 / 方位角都非空）时状态点实心绿、输入实线；未填完的行用虚线
//! 与空心点标出。逐字段非法态由 `df_fix::row_issue` 判定并落到对应格子的 `aria-invalid`，
//! 未填完的行整体忽略（不算错误）。

use ham_web_core::df_fix::{row_complete, row_issue};
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::labels::DfField;
use super::ledger_cell::DfCell;

#[component]
pub(super) fn DfRow(
  /// 行号（从 0 开始，界面显示 `01`–`04`）。
  index: usize,
  lat: RwSignal<String>,
  lon: RwSignal<String>,
  azimuth: RwSignal<String>,
  sigma: RwSignal<String>,
) -> impl IntoView {
  let issue = Memo::new(move |_| row_issue(&lat.get(), &lon.get(), &azimuth.get(), &sigma.get()));
  let filled = Memo::new(move |_| row_complete(&lat.get(), &lon.get(), &azimuth.get()));
  let no = format_ordinal(index);
  view! {
    <div
      class="md-ardf-line"
      data-empty=move || {
        if filled.get() { "0" } else { "1" }
      }
    >
      <span class="md-ardf-line-no md-mono" aria-hidden="true">
        {no}
      </span>
      <DfCell
        index=index
        field=DfField::Lat
        value=Signal::derive(move || lat.get())
        on_change=Callback::new(move |value: String| lat.set(value))
        invalid=Signal::derive(move || issue.get().lat)
      />
      <DfCell
        index=index
        field=DfField::Lon
        value=Signal::derive(move || lon.get())
        on_change=Callback::new(move |value: String| lon.set(value))
        invalid=Signal::derive(move || issue.get().lon)
      />
      <DfCell
        index=index
        field=DfField::Azimuth
        value=Signal::derive(move || azimuth.get())
        on_change=Callback::new(move |value: String| azimuth.set(value))
        invalid=Signal::derive(move || issue.get().azimuth)
      />
      <DfCell
        index=index
        field=DfField::Sigma
        value=Signal::derive(move || sigma.get())
        on_change=Callback::new(move |value: String| sigma.set(value))
        invalid=Signal::derive(move || issue.get().sigma)
      />
      <i class="md-ardf-mark" aria-hidden="true"></i>
    </div>
  }
}
