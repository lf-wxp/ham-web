//! 像素风 SOTA / POTA 编号查询卡（旧版呈现，状态机与现代风共用）。

use leptos::prelude::*;

use super::lookup::{LookupResult, PortableLookupState, coord_text};
use crate::i18n::t;
use crate::ui::{Button, Chip, ChipGroup, Input, Size, Variant};

#[component]
pub(super) fn PixelPortableLookup() -> impl IntoView {
  let state = PortableLookupState::new();
  let pota = state.pota;
  let code = state.code;
  let result = state.result;
  let loading = state.loading;
  let failed = state.failed;

  view! {
    <section class=crate::kit::card_class()>
      <h2 class=crate::kit::card_title_class()>{move || t("radio.sota-pota-reference-lookup")}</h2>
      <p class="px-4 pt-3 text-xs text-muted-foreground">
        {move || t("radio.enter-a-sota-summit")}
      </p>
      <div class="flex flex-wrap items-center gap-3 p-4">
        <ChipGroup
          value=Signal::derive(move || if pota.get() { "pota" } else { "sota" }.to_owned())
          on_change=Callback::new(move |v: String| pota.set(v == "pota"))
          aria_label=Signal::derive(move || t("radio.sota-pota-reference-lookup"))
        >
          <Chip value="sota".to_owned()>
            {view! { {move || t("radio.sota-summits")} }.into_any()}
          </Chip>
          <Chip value="pota".to_owned()>
            {view! { {move || t("radio.pota-parks")} }.into_any()}
          </Chip>
        </ChipGroup>
        <Input
          value=code
          on_change=Callback::new(move |v: String| code.set(v))
          placeholder=Signal::derive(move || {
            if pota.get() { t("radio.e-g-k-0001") } else { t("radio.e-g-g-sp") }
          })
          aria_label=Signal::derive(move || t("radio.reference-label"))
          class="max-w-xs font-mono uppercase"
        />
        <Button
          variant=Variant::Default
          size=Size::Default
          disabled=Signal::derive(move || loading.get())
          on_click=Callback::new(move |_| state.run())
        >
          {move || if loading.get() { t("log.looking-up") } else { t("log.look-up") }}
        </Button>
      </div>

      {move || {
        if failed.get() {
          return view! {
            <p class="px-4 pb-4 text-sm text-muted-foreground">
              {move || t("radio.lookup-failed-the-reference")}
            </p>
          }
          .into_any();
        }
        result.get().map(|r| {
          match r {
            LookupResult::Summit(s) => view! {
              <div class="space-y-1 border-t px-4 py-4 text-sm">
                <div class="flex flex-wrap items-baseline gap-x-2">
                  <span class="font-mono">{s.reference.clone()}</span>
                  <span>{s.name}</span>
                  <span class="text-xs text-muted-foreground">{s.region}</span>
                </div>
                <div class="flex flex-wrap gap-x-5 text-xs text-muted-foreground">
                  <span>{t("radio.altitude")} <b class="tabular-nums text-foreground">{s.altitude_m} " m"</b></span>
                  <span>{t("radio.points")} <b class="tabular-nums text-foreground">{s.points}</b></span>
                  <span class="tabular-nums">{coord_text(s.latitude, s.longitude)}</span>
                </div>
                <div class="pt-1 text-xs text-muted-foreground">
                  {t("radio.logged-locally")} <b class="tabular-nums text-foreground">{state.local_count(&s.reference)}</b> {t("radio.times")}
                </div>
              </div>
            }.into_any(),
            LookupResult::Park(p) => view! {
              <div class="space-y-1 border-t px-4 py-4 text-sm">
                <div class="flex flex-wrap items-baseline gap-x-2">
                  <span class="font-mono">{p.reference.clone()}</span>
                  <span>{p.name}</span>
                  <span class="text-xs text-muted-foreground">{p.entity}</span>
                </div>
                <div class="flex flex-wrap gap-x-5 text-xs text-muted-foreground">
                  <span>{t("radio.grid")} <b class="font-mono text-foreground">{p.grid}</b></span>
                  <span class="tabular-nums">{coord_text(p.latitude, p.longitude)}</span>
                </div>
                <div class="pt-1 text-xs text-muted-foreground">
                  {t("radio.logged-locally")} <b class="tabular-nums text-foreground">{state.local_count(&p.reference)}</b> {t("radio.times")}
                </div>
              </div>
            }.into_any(),
          }
        })
        .into_any()
      }}

      <p class="px-4 pb-4 text-xs text-muted-foreground">
        {move || t("radio.data-from-sota-pota")}
      </p>
    </section>
  }
}
