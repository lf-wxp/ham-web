//! 地面模型与导线材质：直接决定求解器里的 `Ground` 与电导率。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::ModernPanel;
use crate::ui::{Chip, ChipGroup};

use super::modern::ParamField;
use super::names::ground_label;
use super::num_field::NumField;
use super::{EPS_R_RANGE, MATERIALS, NOTE, SIGMA_RANGE};

/// 地面与材质选择。有耗地面会多出 εr / σ 两个输入框（其余模型用不到）。
#[component]
pub(super) fn GroundMaterialSection(
  ground_kind: RwSignal<usize>,
  eps_r: RwSignal<String>,
  sigma_ground: RwSignal<String>,
  material: RwSignal<usize>,
) -> impl IntoView {
  if crate::kit::is_modern_at_mount() {
    let eps_id = crate::util::unique_id("nec-eps");
    let sigma_id = crate::util::unique_id("nec-sigma");
    return view! {
      <ModernPanel
        title=Signal::derive(move || t("tools.nec-ground-material"))
        meta=Signal::derive(move || t("tools.nec-ground-material-meta"))
      >
        <div class="flex flex-col gap-3">
          <div class="flex flex-col gap-1.5">
            <span class="md-label">{move || t("tools.nec-ground")}</span>
            <ChipGroup
              value=Signal::derive(move || ground_kind.get().to_string())
              on_change=Callback::new(move |v: String| {
                if let Ok(n) = v.parse::<usize>() {
                  ground_kind.set(n);
                }
              })
              aria_label=Signal::derive(move || t("tools.nec-ground"))
            >
              {(0..3usize)
                .map(|k| view! { <Chip value=k.to_string()>{move || ground_label(k)}</Chip> })
                .collect_view()}
            </ChipGroup>
          </div>

          {move || {
            let eps_id = eps_id.clone();
            let sigma_id = sigma_id.clone();
            (ground_kind.get() == 2)
              .then(|| {
                view! {
                  <div class="grid grid-cols-2 gap-3">
                    <ParamField
                      label=|| t("tools.nec-field-eps")
                      id=eps_id
                      value=eps_r
                      on_change=Callback::new(move |v: String| eps_r.set(v))
                      range=EPS_R_RANGE
                    />
                    <ParamField
                      label=|| t("tools.nec-field-sigma")
                      id=sigma_id
                      value=sigma_ground
                      unit="S/m"
                      on_change=Callback::new(move |v: String| sigma_ground.set(v))
                      range=SIGMA_RANGE
                    />
                  </div>
                }
              })
          }}

          <div class="flex flex-col gap-1.5">
            <span class="md-label">{move || t("tools.nec-material")}</span>
            <ChipGroup
              value=Signal::derive(move || material.get().to_string())
              on_change=Callback::new(move |v: String| {
                if let Ok(n) = v.parse::<usize>() {
                  material.set(n);
                }
              })
              aria_label=Signal::derive(move || t("tools.nec-material"))
            >
              {MATERIALS
                .iter()
                .enumerate()
                .map(|(k, (label, _))| {
                  view! { <Chip value=k.to_string()>{move || label()}</Chip> }
                })
                .collect_view()}
            </ChipGroup>
          </div>

          <p class="md-muted text-xs">{move || t("tools.nec-loss-note")}</p>
        </div>
      </ModernPanel>
    }
    .into_any();
  }

  view! {
    <div class=crate::kit::card_class_with("space-y-2 p-4")>
      <div class="flex flex-wrap items-center gap-2">
        <span class=NOTE>{move || t("tools.nec-ground")}</span>
        <ChipGroup
          value=Signal::derive(move || ground_kind.get().to_string())
          on_change=Callback::new(move |v: String| {
            if let Ok(n) = v.parse::<usize>() {
              ground_kind.set(n);
            }
          })
          aria_label=Signal::derive(move || t("tools.nec-ground"))
        >
          {(0..3usize)
            .map(|k| view! { <Chip value=k.to_string()>{move || ground_label(k)}</Chip> })
            .collect_view()}
        </ChipGroup>
      </div>
      {move || {
        if ground_kind.get() != 2 {
          ().into_any()
        } else {
          view! {
            <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <NumField label=Signal::derive(move || t("tools.nec-eps-r"))
                value=eps_r step=1.0 min=1.0 max=100.0 />
              <NumField label=Signal::derive(move || t("tools.nec-sigma-ground"))
                value=sigma_ground step=0.001 min=0.000_001 max=10.0 />
            </div>
          }
          .into_any()
        }
      }}
      <div class="flex flex-wrap items-center gap-2">
        <span class=NOTE>{move || t("tools.nec-material")}</span>
        <ChipGroup
          value=Signal::derive(move || material.get().to_string())
          on_change=Callback::new(move |v: String| {
            if let Ok(n) = v.parse::<usize>() {
              material.set(n);
            }
          })
          aria_label=Signal::derive(move || t("tools.nec-material"))
        >
          {MATERIALS
            .iter()
            .enumerate()
            .map(|(k, (label, _))| view! { <Chip value=k.to_string()>{move || label()}</Chip> })
            .collect_view()}
        </ChipGroup>
      </div>
      <p class=NOTE>{move || t("tools.nec-loss-note")}</p>
    </div>
  }
  .into_any()
}
