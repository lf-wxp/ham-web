//! 01 计划器 / PLANNER：频段键 + 参数表单 + 此刻读数。
//!
//! 频段键来自 `EME_BANDS_MHZ`（8 档，144 默认）；输入与此刻读数由
//! `ham_web_core::eme_plan::plan` 同步计算，缺网格不硬算。保持与旧版相同的输入与读数口径，
//! 只把频段从下拉改成全见的频段键，把散文状态拆成 6 格读数 + 三条读数句。

use ham_web_core::eme::EME_BANDS_MHZ;
use ham_web_core::eme_plan::{signed, utc_stamp};
use ham_web_core::grid::lat_lon_from_grid;
use ham_web_core::moon::path_loss_delta_db;
use leptos::prelude::*;

use super::super::PlannerState;
use super::planner_meta_text;
use crate::i18n::{t, tf};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::{Button, Chip, ChipGroup, Field, Input, InputType, Size, TextValue, Variant};
use crate::util::unique_id;

#[component]
pub(super) fn PlannerPanel(state: PlannerState) -> impl IntoView {
  let PlannerState {
    my_grid,
    dx_grid,
    band,
    min_el,
    el_invalid,
    now,
    plan,
  } = state;
  let my_id = unique_id("eme-my-grid");
  let dx_id = unique_id("eme-dx-grid");
  let el_id = unique_id("eme-min-el");

  let my_invalid = Signal::derive(move || {
    let value = my_grid.get();
    !value.trim().is_empty() && lat_lon_from_grid(&value).is_none()
  });
  let dx_invalid = Signal::derive(move || {
    let value = dx_grid.get();
    !value.trim().is_empty() && lat_lon_from_grid(&value).is_none()
  });
  let band_value = Signal::derive(move || band.get());

  view! {
    <ModernPanel
      class="md-eme-planner"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-eme-planner-title"
      aria_labelledby="md-eme-planner-title"
      title=TextValue::i18n("knowledge.eme-planner-title")
      meta=TextValue::from(Signal::derive(planner_meta_text))
    >
      <p class="md-eme-intro">{move || t("radio.eme-planner-intro")}</p>
      <div class="md-eme-band-strip">
        <span class="md-eme-band-label">{move || t("radio.eme-band")}</span>
        <ChipGroup
          value=band_value
          on_change=Callback::new(move |v: String| band.set(v))
          aria_label=TextValue::i18n("radio.eme-band")
          class="md-eme-band-chips"
        >
          {EME_BANDS_MHZ
            .iter()
            .map(|mhz| {
              let mhz = *mhz;
              view! { <Chip value=mhz.to_string()>{format!("{mhz} MHz")}</Chip> }
            })
            .collect_view()}
        </ChipGroup>
        <p class="md-eme-band-note">{move || t("knowledge.eme-band-note")}</p>
      </div>
      <div class="md-eme-planner-body">
        <div class="md-eme-form">
          <div class="md-eme-form-head">
            <span>{move || t("knowledge.eme-form-title")}</span>
          </div>
          <div class="md-eme-fields">
            <Field
              label=TextValue::i18n("log.station-grid")
              hint=TextValue::i18n("radio.eme-my-grid-hint")
              r#for=my_id.clone()
            >
              <Input
                id=my_id.clone()
                value=my_grid
                invalid=my_invalid
                on_change=Callback::new(move |v: String| my_grid.set(v))
              />
            </Field>
            <Field
              label=TextValue::i18n("radio.eme-dx-grid")
              hint=TextValue::i18n("radio.eme-dx-grid-hint")
              r#for=dx_id.clone()
            >
              <Input
                id=dx_id.clone()
                value=dx_grid
                invalid=dx_invalid
                on_change=Callback::new(move |v: String| dx_grid.set(v))
              />
            </Field>
            <Field label=TextValue::i18n("radio.eme-min-el") r#for=el_id.clone()>
              <Input
                id=el_id.clone()
                kind=InputType::Number
                value=min_el
                min="-90"
                max="90"
                step="any"
                invalid=el_invalid
                unit="°"
                on_change=Callback::new(move |v: String| min_el.set(v))
              />
            </Field>
          </div>
          <div class="md-eme-form-actions">
            <Button
              variant=Variant::Outline
              size=Size::Sm
              on_click=Callback::new(move |_| now.set(super::super::now_secs()))
            >
              {move || t("radio.eme-refresh")}
            </Button>
            <span class="md-eme-form-hint">{move || t("knowledge.eme-refresh-hint")}</span>
          </div>
        </div>
        <div
          class="md-eme-now"
          role="status"
          aria-label=move || t("knowledge.eme-now-aria")
        >
          {move || match plan.read().as_ref() {
            None => {
              view! { <p class="md-eme-need">{state.empty_reason()}</p> }.into_any()
            }
            Some(p) => {
              let band_mhz = band.get();
              let up = p.here.el_deg >= p.min_el;
              let trend = if p.phase.waxing {
                t("radio.eme-waxing")
              } else {
                t("radio.eme-waning")
              };
              let loss = path_loss_delta_db(p.here.range_km)
                .map_or_else(|| "—".to_owned(), |d| signed(d, 2));
              let loss_line = tf("radio.eme-now-loss", &[&loss]);
              let doppler = signed(p.doppler_hz, 0);
              let rate = signed(p.rate, 3);
              let doppler_line =
                tf("radio.eme-now-doppler", &[&band_mhz, &doppler, &rate]);
              let illum_pct = format!("{:.0}", p.phase.illumination_pct);
              let phase_line = tf("radio.eme-phase", &[&illum_pct, &trend]);
              let illum = tf("knowledge.eme-read-illum", &[&illum_pct]);
              let stamp = utc_stamp(p.now);
              view! {
                <div class="md-eme-now-head">
                  <span class="md-eme-now-stamp md-mono">
                    {tf("radio.eme-now", &[&stamp])}
                  </span>
                  <span class="md-eme-state" data-on=if up { "1" } else { "0" }>
                    <i></i>
                    {if up {
                      t("radio.eme-state-up")
                    } else {
                      t("radio.eme-state-down")
                    }}
                  </span>
                </div>
                <div class="md-eme-reads">
                  <div class="md-eme-read">
                    <span class="md-eme-read-k">{t("knowledge.eme-read-az")}</span>
                    <b class="md-mono">
                      {format!("{:.1}", p.here.az_deg)}
                      <i>"°"</i>
                    </b>
                  </div>
                  <div class="md-eme-read">
                    <span class="md-eme-read-k">{t("knowledge.elevation")}</span>
                    <b class="md-mono">
                      {format!("{:.1}", p.here.el_deg)}
                      <i>"°"</i>
                    </b>
                  </div>
                  <div class="md-eme-read">
                    <span class="md-eme-read-k">{t("knowledge.eme-read-range")}</span>
                    <b class="md-mono">
                      {format!("{:.0}", p.here.range_km)}
                      <i>"km"</i>
                    </b>
                  </div>
                  <div class="md-eme-read">
                    <span class="md-eme-read-k">{t("knowledge.eme-read-loss")}</span>
                    <b class="md-mono">
                      {loss.clone()}
                      <i>"dB"</i>
                    </b>
                  </div>
                  <div class="md-eme-read">
                    <span class="md-eme-read-k">{t("knowledge.eme-read-doppler")}</span>
                    <b class="md-mono">
                      {doppler.clone()}
                      <i>"Hz"</i>
                    </b>
                  </div>
                  <div class="md-eme-read">
                    <span class="md-eme-read-k">{t("knowledge.eme-read-phase")}</span>
                    <b class="md-mono">{illum.clone()}</b>
                    <span class="md-eme-read-note">{trend.clone()}</span>
                  </div>
                </div>
                <div class="md-eme-now-foot">
                  <span class="md-eme-now-foot-k md-mono">
                    {t("knowledge.eme-now-readout")}
                  </span>
                  <span class="md-eme-now-line">{loss_line}</span>
                  <span class="md-eme-now-line">{doppler_line}</span>
                  <span class="md-eme-now-line">{phase_line}</span>
                </div>
              }
              .into_any()
            }
          }}
        </div>
      </div>
    </ModernPanel>
  }
}
