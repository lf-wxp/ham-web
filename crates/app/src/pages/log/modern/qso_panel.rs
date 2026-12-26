//! QSO 记录面板（设计板「QSO LOG / 通联记录」）：关键字 / 波段 / 模式 / QSL 筛选、
//! 8 列紧凑表与分页。
//!
//! 筛选与排序只产出**下标**（指向 `logbook.entries`），渲染时只取当前这一页；
//! 状态与派生结果和像素风共用（见 `pages/log/qso_filter.rs`）。

use ham_web_core::qsl_status::{QslStatus, QslTone};
use leptos::prelude::*;

use crate::components::common::{EmptyState, SectionCard};
use crate::i18n::{t, tf, tp};
use crate::icons::{Icon, IconKind};
use crate::kit_modern::ModernPanelBody;
use crate::ui::{
  Button, Input, InputType, Pagination, SelectOption, SimpleSelect, Size, Table, TableBody,
  TableCell, TableHead, TableHeader, TableRow, TextValue, Tooltip, Variant,
};

use super::super::card_image_mark::CardImageMark;
use super::super::log_helpers::{PAGE_SIZE, station_title};
use super::super::qsl_badge::tone_label;
use super::super::qso_filter::use_qso_filter;
use super::super::{LogEntry, Logbook, use_log_store};
use super::qsl_tag::ModernQslTag;

#[component]
pub(super) fn ModernQsoPanel(
  logbook: RwSignal<Logbook>,
  on_edit: Callback<LogEntry>,
  on_remove: Callback<u64>,
  on_clear: Callback<()>,
  /// 初始搜索词（如从 DXCC 地图点击实体后带过来的实体名）。
  #[prop(optional, into)]
  initial_query: String,
) -> impl IntoView {
  let store = use_log_store();
  // 筛选 / 排序 / 分页状态与像素风共用（见 `pages/log/qso_filter.rs`）。
  let f = use_qso_filter(store, initial_query);

  view! {
    <SectionCard
      title=TextValue::i18n("log.qso-log-panel")
      meta=ViewFn::from(move || view! {
        <span class="flex items-center gap-2">
          {move || {
            tf(
              "log.qso-log-kicker",
              &[&(f.page_now.get() + 1).to_string(), &f.page_count.get().to_string()],
            )
          }}
          // 清空的是**整本日志**，不是当前筛选：放在标题栏、用危险语气，别夹在筛选控件之间
          // 被当成「清除筛选」。点下去仍走上层的二次确认。
          <Show when=move || logbook.with(|l| !l.entries.is_empty())>
            <Button
              variant=Variant::Ghost
              size=Size::Xs
              class="md-danger-text"
              on_click=Callback::new(move |_| on_clear.run(()))
            >
              {move || t("learning.clear")}
            </Button>
          </Show>
        </span>
      })
    >
      <ModernPanelBody stack=true>
        {move || {
          if logbook.with(|l| l.entries.is_empty()) {
            return view! {
              <EmptyState
                plain=true
                title=Signal::derive(move || t("log.no-records-yet-add"))
              />
            }
              .into_any();
          }
          // 去重与排序在 core（`distinct_bands_and_modes`）：这里只拼下拉项。
          let (bands, modes) =
            logbook.with(|l| ham_web_core::log_stats::distinct_bands_and_modes(&l.entries));
          let band_options: Vec<SelectOption> = bands
            .iter()
            .map(|b| SelectOption::new(b.as_str(), b.as_str()))
            .collect();
          let mode_options: Vec<SelectOption> = modes
            .iter()
            .map(|m| SelectOption::new(m.as_str(), m.as_str()))
            .collect();
          let tone_options: Vec<SelectOption> = QslTone::ALL
            .into_iter()
            .map(|tone| SelectOption::new(tone.key(), Signal::derive(move || tone_label(tone))))
            .collect();
          view! {
            <div class="flex flex-wrap items-center gap-2">
              <Input
                value=f.query
                on_change=Callback::new(move |v: String| f.query.set(v))
                kind=InputType::Search
                placeholder=Signal::derive(move || t("log.search-callsign-name-qth"))
                aria_label=Signal::derive(move || t("log.search-callsign-name-qth"))
                prefix=move || view! { <Icon kind=IconKind::Search /> }
                clearable=true
                wrapper_class="min-w-48 flex-1"
              />
              <SimpleSelect
                value=f.band
                on_change=Callback::new(move |v: String| f.band.set(v))
                options=band_options
                placeholder=Signal::derive(move || t("log.all-bands"))
                aria_label=Signal::derive(move || t("log.band-filter"))
                class="w-28"
              />
              <SimpleSelect
                value=f.mode
                on_change=Callback::new(move |v: String| f.mode.set(v))
                options=mode_options
                placeholder=Signal::derive(move || t("log.all-modes"))
                aria_label=Signal::derive(move || t("log.mode-filter"))
                class="w-28"
              />
              <SimpleSelect
                value=f.qsl
                on_change=Callback::new(move |v: String| f.qsl.set(v))
                options=tone_options
                placeholder=Signal::derive(move || t("log.all-qsl"))
                aria_label=Signal::derive(move || t("log.qsl-filter"))
                class="w-32"
              />
              <span class="md-label ms-auto tabular-nums">
                {move || {
                  // 计数在自己的闭包里算：外层闭包一旦读了 `f.filtered`，每次筛选结果变化
                  // 都会把搜索框一并重建（丢焦点、打断输入法）。
                  let (shown, total) =
                    (f.filtered.with(|v| v.len()), logbook.with(|l| l.entries.len()));
                  if shown == total {
                    tp("log.records", total, &[&total.to_string()])
                  } else {
                    tp(
                      "log.records-filtered",
                      total as u32,
                      &[&shown.to_string(), &total.to_string()],
                    )
                  }
                }}
              </span>
            </div>

            <Table
              wrapper_class="md-table-edge"
              class="md-table-middle min-w-[860px]"
              density=crate::ui::TableDensity::Compact
              aria_label=TextValue::i18n("log.qso-log-panel")
            >
              <TableHead>
                <TableRow>
                  <TableHeader class="w-[104px] whitespace-nowrap">"UTC"</TableHeader>
                  <TableHeader class="w-[130px] whitespace-nowrap">{move || t("log.callsign")}</TableHeader>
                  <TableHeader class="w-[96px] whitespace-nowrap">{move || t("contest.freq")}</TableHeader>
                  <TableHeader class="w-[64px] whitespace-nowrap">{move || t("log.mode")}</TableHeader>
                  <TableHeader class="w-[84px] whitespace-nowrap">"RST"</TableHeader>
                  <TableHeader class="whitespace-nowrap">{move || t("log.notes")}</TableHeader>
                  <TableHeader class="w-[132px] whitespace-nowrap">"QSL"</TableHeader>
                  <TableHeader class="w-[112px] whitespace-nowrap">{move || t("log.actions")}</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {move || {
                  let start = f.page_now.get() * PAGE_SIZE;
                  let rows: Vec<LogEntry> = f.filtered.with(|idx| {
                    logbook.with(|lb| {
                      idx
                        .iter()
                        .skip(start)
                        .take(PAGE_SIZE)
                        .filter_map(|&i| lb.entries.get(i).cloned())
                        .collect()
                    })
                  });
                  rows
                    .into_iter()
                    .map(|e| {
                      let id = e.id;
                      let station_id = e.station_id;
                      let entry = e.clone();
                      let status = QslStatus::of(&e);
                      let rst = if e.rst_sent.is_empty() && e.rst_rcvd.is_empty() {
                        "—".to_owned()
                      } else {
                        format!("{} / {}", e.rst_sent, e.rst_rcvd)
                      };
                      let band = e.band_label();
                      // 与设计板一致：UTC 列上下两行（月-日 / 时:分），年份靠日期筛选区分。
                      let utc_date = e.date.get(5..).map_or_else(|| e.date.clone(), str::to_owned);
                      let utc_time = e.time.clone();
                      let tags: Vec<String> = [
                        (!e.sat_name.is_empty()).then(|| format!("SAT {}", e.sat_name)),
                        (e.sat_name.is_empty() && !e.prop_mode.is_empty()).then(|| e.prop_mode.clone()),
                        (!e.my_sota_ref.is_empty()).then(|| format!("SOTA {}", e.my_sota_ref)),
                        (!e.my_pota_ref.is_empty()).then(|| format!("POTA {}", e.my_pota_ref)),
                        (!e.contact_sota_ref.is_empty())
                          .then(|| format!("S2S {}", e.contact_sota_ref)),
                        (!e.contact_pota_ref.is_empty())
                          .then(|| format!("P2P {}", e.contact_pota_ref)),
                        (!e.tx_pwr.is_empty()).then(|| format!("{} W", e.tx_pwr)),
                      ]
                      .into_iter()
                      .flatten()
                      .collect();
                      view! {
                        <TableRow>
                          <TableCell class="whitespace-nowrap font-mono tabular-nums">
                            <span class="flex flex-col leading-tight">
                              <span>{utc_date}</span>
                              <span>{utc_time}</span>
                            </span>
                          </TableCell>
                          <TableCell class="whitespace-nowrap">
                            <span class="font-mono">{e.callsign.clone()}</span>
                            {(!e.gridsquare.is_empty())
                              .then(|| {
                                view! {
                                  <span class="ms-1.5 font-mono text-xs text-muted-foreground">
                                    {e.gridsquare.clone()}
                                  </span>
                                }
                              })}
                            // 多台站时标出这条通联的归属：只有一个台站（绝大多数人）时不显示。
                            {move || {
                              store
                                .station
                                .with(|b| {
                                  (b.profiles.len() > 1)
                                    .then(|| station_title(b.resolve(station_id)))
                                })
                                .map(|title| {
                                  view! {
                                    <Tooltip label=Signal::derive(move || t("log.qso-station"))>
                                      <span class="ms-1.5 text-xs font-normal text-muted-foreground">
                                        {title}
                                      </span>
                                    </Tooltip>
                                  }
                                })
                            }}
                          </TableCell>
                          <TableCell class="whitespace-nowrap font-mono tabular-nums">
                            {if e.freq.is_empty() { "—".to_owned() } else { e.freq.clone() }}
                            <span class="ms-1.5 text-xs text-muted-foreground">{band}</span>
                          </TableCell>
                          <TableCell class="whitespace-nowrap">{e.mode.clone()}</TableCell>
                          <TableCell class="whitespace-nowrap font-mono tabular-nums">{rst}</TableCell>
                          <TableCell class="text-muted-foreground">
                            {e.remark.clone()}
                            {tags
                              .into_iter()
                              .map(|tag| {
                                view! { <span class="ms-1 text-xs text-muted-foreground">"·" {tag}</span> }
                              })
                              .collect_view()}
                          </TableCell>
                          // `data-slot="qsl-cell"` 是 e2e 的定位契约（`TableCell` 不透传 `data-slot`），
                          // 所以这一格保留原生 `<td>`，类名走与像素版同一个 `table_cell_class`。
                          <td data-slot="qsl-cell" class=crate::kit::table_cell_class("whitespace-nowrap")>
                            <div class="flex items-center gap-1">
                              <ModernQslTag status=status />
                              <CardImageMark entry_id=id />
                            </div>
                          </td>
                          <TableCell class="whitespace-nowrap">
                            <div class="flex items-center gap-1">
                              <Button
                                variant=Variant::Ghost
                                size=Size::Xs
                                on_click=Callback::new(move |_| on_edit.run(entry.clone()))
                              >
                                {move || t("log.edit")}
                              </Button>
                              <Button
                                variant=Variant::Ghost
                                size=Size::Xs
                                class="md-danger-text"
                                on_click=Callback::new(move |_| on_remove.run(id))
                              >
                                {move || t("log.delete")}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      }
                    })
                    .collect_view()
                }}
              </TableBody>
            </Table>

            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="md-label tabular-nums">
                {move || {
                  tf(
                    "log.records-page",
                    &[
                      &f.filtered.with(|v| v.len()).to_string(),
                      &(f.page_now.get() + 1).to_string(),
                      &f.page_count.get().to_string(),
                      &PAGE_SIZE.to_string(),
                    ],
                  )
                }}
              </span>
              <Pagination
                page=Signal::derive(move || f.page_now.get() as u32 + 1)
                total_pages=Signal::derive(move || f.page_count.get() as u32)
                on_change=Callback::new(move |p| f.page.set((p - 1) as usize))
              />
            </div>
          }
          .into_any()
        }}
      </ModernPanelBody>
    </SectionCard>
  }
}
