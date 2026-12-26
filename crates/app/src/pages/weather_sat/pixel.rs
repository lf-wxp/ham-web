//! 气象卫星接收（像素风）：保留旧版「页头 + APT 解码横幅 + 5 步清单 +
//! 6 行卫星表 + 4 概念网格 + 4 条要点」。
//!
//! 现代风按设计板 `pg_weather_sat` 落成 S9「过境台」（`modern/`），两套视图共用
//! `ham_web_core::weather_sat::{WEATHER_SATS, WEATHER_CONCEPTS, WEATHER_TIPS, APT_GUIDE}`
//! 的静态常量与派生元数据。

use ham_web_core::weather_sat::{APT_GUIDE, WEATHER_CONCEPTS, WEATHER_SATS, WEATHER_TIPS};
use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader};
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::ui::{Table, TableBody, TableCell, TableHead, TableHeader, TableRow};

#[component]
pub(super) fn PixelWeatherSatPage() -> impl IntoView {
  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.weather-satellites")
        subtitle=move || t("radio.noaa-apt-meteor-lrpt")
      />

      <PageContainer>
        <section class="border bg-primary/5 p-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div class="text-sm">{move || t("radio.got-an-apt-recording")}</div>
              <div class="mt-0.5 text-xs text-muted-foreground">
                {move || t("radio.upload-a-wav-to")}
              </div>
            </div>
            <a
              href="/apt-decoder"
              class="bg-primary px-3 py-1.5 text-xs text-primary-foreground"
            >
              {move || t("radio.open-the-apt-decoder")}
            </a>
          </div>
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("radio.getting-started-5-steps")}</h2>
          <ol class="space-y-3 p-4">
            {APT_GUIDE
              .iter()
              .map(|(title, desc, link)| {
                view! {
                  <li>
                    <div class="text-sm">{move || kt_tracked(title)}</div>
                    <div class="mt-0.5 text-sm text-muted-foreground">{move || kt_tracked(desc)}</div>
                    {link.map(|href| {
                      view! {
                        <a href=href class=format!("{} {}", crate::kit::link_class(), "mt-1 inline-block text-xs")>
                          {move || t("radio.go")}
                        </a>
                      }
                    })}
                  </li>
                }
              })
              .collect_view()}
          </ol>
        </section>

        <Table
          aria_label=crate::ui::TextValue::i18n("radio.satellite-frequency-table")
          class="min-w-[640px] text-sm"
          wrapper_class=crate::kit::card_class()
        >
          <TableHead>
            <TableRow>
              <TableHeader class=crate::kit::table_cell_class("")>{move || t("radio.satellite")}</TableHeader>
              <TableHeader class=crate::kit::table_cell_class("")>{move || t("radio.signal")}</TableHeader>
              <TableHeader class=crate::kit::table_cell_class("")>{move || t("contest.freq")}</TableHeader>
              <TableHeader class=crate::kit::table_cell_class("")>{move || t("radio.notes")}</TableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            {WEATHER_SATS
              .iter()
              .map(|s| {
                view! {
                  <TableRow>
                    <TableCell class=crate::kit::table_cell_class("whitespace-nowrap")>{move || kt_tracked(s.name)}</TableCell>
                    <TableCell class=crate::kit::table_cell_class("whitespace-nowrap text-muted-foreground")>{move || kt_tracked(s.signal)}</TableCell>
                    <TableCell class=crate::kit::table_cell_class("whitespace-nowrap font-mono tabular-nums")>{move || kt_tracked(s.freq)}</TableCell>
                    <TableCell class=crate::kit::table_cell_class("text-muted-foreground")>{move || kt_tracked(s.note)}</TableCell>
                  </TableRow>
                }
              })
              .collect_view()}
          </TableBody>
        </Table>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("radio.key-concepts-heading")}</h2>
          <div class="grid gap-1 p-4 sm:grid-cols-2">
            {WEATHER_CONCEPTS
              .iter()
              .map(|&(t, d)| {
                view! {
                  <div class="flex flex-col gap-1 px-3 py-2">
                    <span class="text-sm">{move || kt_tracked(t)}</span>
                    <span class="text-sm text-muted-foreground">{move || kt_tracked(d)}</span>
                  </div>
                }
              })
              .collect_view()}
          </div>
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("radio.receiving-tips")}</h2>
          <ul class="space-y-2 p-4">
            {WEATHER_TIPS
              .iter()
              .map(|tip| {
                view! {
                  <li class="flex gap-2 text-sm text-muted-foreground">
                    <span class="mt-0.5 shrink-0 text-primary">"•"</span>
                    <span>{move || kt_tracked(tip)}</span>
                  </li>
                }
              })
              .collect_view()}
          </ul>
        </section>
      </PageContainer>
    </div>
  }
}
