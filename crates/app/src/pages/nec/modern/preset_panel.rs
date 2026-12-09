//! 建模 · 几何的第一块：预设结构与四个主参数（设计 A1）。
//!
//! 预设只是把导线表填好（`on_preset` → 页面 `apply_preset`），四个参数改动后
//! 按预设重建几何（`on_rebuild`）；频率只改激励，不重建几何 —— 与像素页完全同一套行为。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::ModernPanel;
use crate::ui::{Chip, ChipGroup};
use crate::util::unique_id;

use super::super::names::preset_label;
use super::super::nec_page::NecWorkbench;
use super::super::{
  FREQ_MHZ_RANGE, HEIGHT_M_RANGE, MAIN_SIZE_M_RANGE, PRESETS, RADIUS_MM_RANGE, SPACING_M_RANGE,
};
use super::param_field::ParamField;

#[component]
pub(super) fn PresetPanel(wb: NecWorkbench) -> impl IntoView {
  // 单元间距只在两 / 三单元八木时出现；其余预设显示架设高度。
  let needs_spacing = move || wb.preset.get().needs_spacing();

  let freq_id = unique_id("nec-freq");
  let len_id = unique_id("nec-len");
  let spacing_id = unique_id("nec-spacing");
  let height_id = unique_id("nec-height");
  let radius_id = unique_id("nec-radius");

  let set_freq = Callback::new(move |v: String| wb.freq_mhz.set(v));
  let set_len = Callback::new(move |v: String| {
    wb.len_m.set(v);
    wb.on_rebuild.run(());
  });
  let set_spacing = Callback::new(move |v: String| {
    wb.spacing_m.set(v);
    wb.on_rebuild.run(());
  });
  let set_height = Callback::new(move |v: String| {
    wb.height_m.set(v);
    wb.on_rebuild.run(());
  });
  let set_radius = Callback::new(move |v: String| {
    wb.radius_mm.set(v);
    wb.on_rebuild.run(());
  });

  view! {
    <ModernPanel
      title=Signal::derive(move || t("tools.nec-preset-panel"))
      meta=Signal::derive(move || t("tools.nec-preset-meta"))
    >
      <div class="flex flex-col gap-3">
        <ChipGroup
          value=Signal::derive(move || wb.preset.get().key().to_owned())
          on_change=Callback::new(move |v: String| {
            if let Some(p) = PRESETS.into_iter().find(|p| p.key() == v) {
              wb.on_preset.run(p);
            }
          })
          aria_label=Signal::derive(move || t("tools.nec-preset-panel"))
        >
          {PRESETS
            .iter()
            .map(|&p| {
              view! { <Chip value=p.key().to_owned()>{move || preset_label(p)}</Chip> }
            })
            .collect_view()}
        </ChipGroup>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <ParamField
            label=|| t("tools.nec-field-frequency")
            id=freq_id
            value=wb.freq_mhz
            unit="MHz"
            on_change=set_freq
            range=FREQ_MHZ_RANGE
          />
          <ParamField
            label=|| t("tools.nec-field-main-size")
            id=len_id
            value=wb.len_m
            unit="m"
            on_change=set_len
            range=MAIN_SIZE_M_RANGE
          />
          {move || {
            if needs_spacing() {
              view! {
                <ParamField
                  label=|| t("tools.nec-field-spacing")
                  id=spacing_id.clone()
                  value=wb.spacing_m
                  unit="m"
                  on_change=set_spacing
                  range=SPACING_M_RANGE
                />
              }
                .into_any()
            } else {
              view! {
                <ParamField
                  label=|| t("tools.nec-field-height")
                  id=height_id.clone()
                  value=wb.height_m
                  unit="m"
                  on_change=set_height
                  range=HEIGHT_M_RANGE
                />
              }
                .into_any()
            }
          }}
          <ParamField
            label=|| t("tools.nec-field-radius")
            id=radius_id
            value=wb.radius_mm
            unit="mm"
            on_change=set_radius
            range=RADIUS_MM_RANGE
          />
        </div>

        <p class="md-muted text-xs">{move || t("tools.nec-preset-note")}</p>
      </div>
    </ModernPanel>
  }
}
