//! 波段权限矩阵的一行：波段名 + A/B/C 三个圆点 + 权限原文。
//! 圆点由 `band_permits` 从原文派生；原文列逐字显示 `perm`。

use ham_web_core::license_classes::band_permits;
use ham_web_core::reference::LICENSE_CLASSES;
use leptos::prelude::*;

use super::perm_cell::PermCell;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn BandRow(
  band: &'static str,
  perm: &'static str,
  group: &'static str,
) -> impl IntoView {
  view! {
    <div class="md-lc-band-row" role="row" data-group=group>
      <div class="md-lc-band-name" role="rowheader">
        {move || kt_tracked(band)}
      </div>
      <div class="md-lc-perms" role="presentation">
        {LICENSE_CLASSES
          .iter()
          .map(|row| view! {
            <PermCell code=row.class.label() allowed=band_permits(perm, row.class) />
          })
          .collect_view()}
      </div>
      <div
        class="md-lc-band-src"
        role="cell"
        data-label=move || t("knowledge.lc-band-src-label")
      >
        {move || kt_tracked(perm)}
      </div>
    </div>
  }
}
