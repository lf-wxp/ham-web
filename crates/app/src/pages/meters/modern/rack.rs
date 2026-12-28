//! 页头右栏的仪表台：三族九槽（A 电与场 2 · B 功率与匹配 4 · C 波形与频谱 3）。
//!
//! 槽位只有小字形与短名，底注说明只画排布、不标型号 / 量程 / 读数。整块是只读
//! 分组（`role="group"`），没有 hover 或焦点。

use ham_web_core::meters::METER_FAMILIES;
use leptos::prelude::*;

use super::labels::rack_meta_text;
use super::rack_bay::MtrRackBay;
use crate::i18n::t;

#[component]
pub(super) fn MtrRack() -> impl IntoView {
  let bays = (0..METER_FAMILIES.len())
    .map(|index| view! { <MtrRackBay family_index=index /> })
    .collect_view();

  view! {
    <div class="md-mtr-rack" role="group" aria-label=move || t("knowledge.mtr-rack-aria")>
      <div class="md-mtr-rack-head">
        <span>{move || t("knowledge.mtr-rack-title")}</span>
        <span class="md-mono">{move || rack_meta_text()}</span>
      </div>
      <div class="md-mtr-rack-body">{bays}</div>
      <p class="md-mtr-rack-note">{move || t("knowledge.mtr-rack-note")}</p>
    </div>
  }
}
