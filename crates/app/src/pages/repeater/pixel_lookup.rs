//! 像素风的中继台数据库查询卡：按国家拉取 RepeaterBook 中继台，支持本地按呼号 / 城市
//! 筛选，并把当前筛选结果导出成 CHIRP 通用 CSV 用来给手台写频。
//!
//! 状态与动作在共享 `lookup.rs`；这里只保留旧版像素风视图（类名、表格与测试契约不变）。

use ham_web_core::repeater_horizon::has_coordinates;
use leptos::prelude::*;

use super::horizon::HorizonTarget;
use super::lookup::RepeaterLookupState;
use super::pixel_horizon::RepeaterHorizon;
use crate::components::common::EmptyState;
use crate::i18n::{t, tf, tp};
use crate::ui::{
  Button, Checkbox, Input, Label, Size, Table, TableBody, TableCell, TableHead, TableHeader,
  TableRow, Variant,
};
use crate::util::unique_id;

#[component]
pub(super) fn RepeaterLookup() -> impl IntoView {
  let state = RepeaterLookupState::new();
  let RepeaterLookupState {
    country,
    filter,
    payload,
    loading,
    failed,
    only_bands,
    skip_off_air,
    summary,
    horizon_target,
  } = state;

  let bands_id = unique_id("chirp-only-bands");
  let off_air_id = unique_id("chirp-skip-off-air");

  // 本地筛选后的结果。
  let filtered = move || state.filtered();

  view! {
    <section class=crate::kit::card_class()>
      <h2 class=crate::kit::card_title_class()>{move || t("radio.repeater-database-lookup")}</h2>
      <p class="px-4 pt-3 text-xs text-muted-foreground">
        {move || t("radio.fetch-repeaters-listed-in")}
      </p>
      <div class="flex flex-wrap items-center gap-3 p-4">
        <Input
          value=country
          on_change=Callback::new(move |v: String| country.set(v))
          placeholder=Signal::derive(move || t("radio.country-region-e-g"))
          aria_label=Signal::derive(move || t("radio.country"))
          class="max-w-xs"
        />
        <Button
          variant=Variant::Default
          size=Size::Default
          on_click=Callback::new(move |_| state.run())
        >
          {move || if loading.get() { t("log.looking-up") } else { t("log.look-up") }}
        </Button>
        {move || payload.get().is_some().then(|| view! {
          <Input
            value=filter
            on_change=Callback::new(move |v: String| filter.set(v))
            placeholder=Signal::derive(move || t("radio.filter-callsign-city"))
            aria_label=Signal::derive(move || t("radio.filter"))
            class="max-w-xs"
          />
        })}
      </div>

      {move || payload.get().is_some().then(|| view! {
        <div class="space-y-2 border-t px-4 py-3">
          <p class="text-xs text-muted-foreground">{move || t("radio.chirp-hint")}</p>
          <div class="flex flex-wrap items-center gap-x-6 gap-y-2">
            <div class="flex items-center gap-2">
              <Checkbox
                id=bands_id.clone()
                checked=only_bands
                on_change=Callback::new(move |v: bool| only_bands.set(v))
              />
              <Label r#for=bands_id.clone()>{move || t("radio.chirp-only-amateur-bands")}</Label>
            </div>
            <div class="flex items-center gap-2">
              <Checkbox
                id=off_air_id.clone()
                checked=skip_off_air
                on_change=Callback::new(move |v: bool| skip_off_air.set(v))
              />
              <Label r#for=off_air_id.clone()>{move || t("radio.chirp-skip-off-air")}</Label>
            </div>
            <Button
              variant=Variant::Outline
              size=Size::Sm
              on_click=Callback::new(move |_| state.export())
            >
              {move || t("radio.chirp-export")}
            </Button>
          </div>
          {move || summary.get().map(|s| view! {
            <ul class="space-y-0.5 text-xs text-muted-foreground" role="status">
              <li>{tp("radio.chirp-exported", s.exported as u32, &[&s.exported.to_string()])}</li>
              {(s.skipped.bad_frequency > 0).then(|| view! {
                <li>{tp(
                  "radio.chirp-skipped-bad-frequency",
                  s.skipped.bad_frequency as u32,
                  &[&s.skipped.bad_frequency.to_string()],
                )}</li>
              })}
              {(s.skipped.off_air > 0).then(|| view! {
                <li>{tp(
                  "radio.chirp-skipped-off-air",
                  s.skipped.off_air as u32,
                  &[&s.skipped.off_air.to_string()],
                )}</li>
              })}
              {(s.skipped.out_of_band > 0).then(|| view! {
                <li>{tp(
                  "radio.chirp-skipped-out-of-band",
                  s.skipped.out_of_band as u32,
                  &[&s.skipped.out_of_band.to_string()],
                )}</li>
              })}
              {(s.skipped.unsupported_tone > 0).then(|| view! {
                <li>{tp(
                  "radio.chirp-skipped-unsupported-tone",
                  s.skipped.unsupported_tone as u32,
                  &[&s.skipped.unsupported_tone.to_string()],
                )}</li>
              })}
            </ul>
          })}
        </div>
      })}

      <RepeaterHorizon selected=horizon_target />

      {move || {
        if failed.get() {
          return view! {
            <EmptyState title=Signal::derive(move || t("radio.lookup-failed-or-no")) />
          }
          .into_any();
        }
        filtered().map(|(c, list)| view! {
          <div class="border-t">
            <div class="px-4 py-2 text-xs text-muted-foreground">
              {tp(
                "radio.records",
                list.len() as u32,
                &[&(c).to_string(), &(list.len()).to_string()],
              )}
            </div>
            <Table
              aria_label=crate::ui::TextValue::i18n("radio.repeater-database-lookup")
              class="min-w-[720px]"
              density=crate::ui::TableDensity::Compact
            >
              <TableHead>
                <TableRow>
                  <TableHeader class=crate::kit::table_cell_class("")>{move || t("log.callsign")}</TableHeader>
                  <TableHeader class=crate::kit::table_cell_class("")>{move || t("contest.freq")}</TableHeader>
                  <TableHeader class=crate::kit::table_cell_class("")>{move || t("radio.offset")}</TableHeader>
                  <TableHeader class=crate::kit::table_cell_class("")>{move || t("radio.ctcss")}</TableHeader>
                  <TableHeader class=crate::kit::table_cell_class("")>{move || t("radio.city")}</TableHeader>
                  <TableHeader class=crate::kit::table_cell_class("")>{move || t("radio.use")}</TableHeader>
                  <TableHeader class=crate::kit::table_cell_class("")>{move || t("radio.status-column")}</TableHeader>
                  <TableHeader class=crate::kit::table_cell_class("")>{move || t("radio.horizon-column")}</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {list.into_iter().map(|r| {
                  let target = has_coordinates(r.lat, r.lon).then(|| HorizonTarget {
                    callsign: r.callsign.clone(),
                    frequency_mhz: r.frequency_mhz.clone(),
                    lat: r.lat,
                    lon: r.lon,
                  });
                  let horizon_cell = match target {
                    Some(target) => {
                      let aria = tf("radio.horizon-draw-aria", &[&r.callsign, &r.frequency_mhz]);
                      let mine = target.clone();
                      let is_selected = Signal::derive(move || {
                        horizon_target.with(|s| s.as_ref() == Some(&mine))
                      });
                      view! {
                        <Button
                          variant=Variant::Outline
                          size=Size::Sm
                          aria_label=aria
                          aria_current=is_selected
                          on_click=Callback::new(move |_| horizon_target.set(Some(target.clone())))
                        >
                          {move || if is_selected.get() { t("radio.horizon-drawn") } else { t("radio.horizon-draw") }}
                        </Button>
                      }
                      .into_any()
                    }
                    None => view! { <span>{move || t("radio.horizon-no-coords")}</span> }.into_any(),
                  };
                  view! {
                  <TableRow>
                    <TableCell class="border px-3 py-1.5 font-mono">{r.callsign}</TableCell>
                    <TableCell class="border px-3 py-1.5 tabular-nums text-muted-foreground">{r.frequency_mhz}</TableCell>
                    <TableCell class="border px-3 py-1.5 tabular-nums text-muted-foreground">{r.offset_mhz}</TableCell>
                    <TableCell class="border px-3 py-1.5 tabular-nums text-muted-foreground">{if r.pl.is_empty() { "—".to_owned() } else { r.pl }}</TableCell>
                    <TableCell class="border px-3 py-1.5 text-muted-foreground">{r.city}</TableCell>
                    <TableCell class="border px-3 py-1.5 text-muted-foreground">{r.r#use}</TableCell>
                    <TableCell class="border px-3 py-1.5 text-muted-foreground">{r.status}</TableCell>
                    <TableCell class="border px-3 py-1.5 text-muted-foreground">{horizon_cell}</TableCell>
                  </TableRow>
                  }
                }).collect_view()}
              </TableBody>
            </Table>
          </div>
        })
        .into_any()
      }}

      <p class="px-4 pb-4 text-xs text-muted-foreground">
        {move || t("radio.data-from-the-public")}
      </p>
    </section>
  }
}
