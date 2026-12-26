//! 通联记录列表：关键字 / 波段 / 模式 / QSL 筛选，分页表格与编辑 / 删除 / 清空操作。

use ham_web_core::qsl_status::{QslStatus, QslTone};
use leptos::prelude::*;

use crate::components::common::EmptyState;
use crate::icons::{Icon, IconKind};
use crate::ui::{
  Button, Input, InputType, Pagination, SelectOption, SimpleSelect, Size, Table, TableBody,
  TableCell, TableHead, TableHeader, TableRow, Tooltip, Variant, card_title_class,
};

use super::card_image_mark::CardImageMark;
use super::grid_cell::GridCell;
use super::log_helpers::{PAGE_SIZE, station_title};
use super::qsl_badge::{QslBadge, tone_label};
use super::qso_filter::use_qso_filter;
use super::{LogEntry, Logbook, use_log_store};
use crate::i18n::{t, tf, tp};

#[component]
pub(super) fn EntryList(
  logbook: RwSignal<Logbook>,
  on_edit: Callback<LogEntry>,
  on_remove: Callback<u64>,
  on_clear: Callback<()>,
  /// 初始搜索词（如从 DXCC 地图点击实体后带过来的实体名）。
  #[prop(optional, into)]
  initial_query: String,
) -> impl IntoView {
  // 台站档案册（多台站时每行标出归属）。
  let store = use_log_store();
  // 筛选 / 排序 / 分页状态与两套皮肤共用（见 `super::qso_filter`）。
  let f = use_qso_filter(store, initial_query);

  view! {
    // 日志列表
    <section class=crate::kit::card_class()>
      <div class="flex items-center justify-between border-b px-4 py-3">
        <h2 class=card_title_class("")>
          {move || t("log.records-heading")}
          <span class="ml-2 text-xs font-normal text-muted-foreground">
            {move || {
              let (n, total) = (f.filtered.with(|v| v.len()), logbook.with(|l| l.entries.len()));
              if n == total {
                tp("log.records", total, &[&total.to_string()])
              } else {
                tp("log.records-filtered", total as u32, &[&n.to_string(), &total.to_string()])
              }
            }}
          </span>
        </h2>
        <Button
          variant=Variant::Ghost
          size=Size::Sm
          class="text-muted-foreground"
          on_click=Callback::new(move |_| on_clear.run(()))
        >
          {move || t("learning.clear")}
        </Button>
      </div>

      {move || {
        if logbook.with(|l| l.entries.is_empty()) {
          return view! {
            <EmptyState
              plain=true
              title=Signal::derive(move || t("log.no-records-yet-add"))
              icon=IconKind::ClipboardList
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
        // QSL 四色档位的筛选项：颜色即「走到哪一步」。选项在 `view!` 之外先算好 ——
        // 宏里 `collect::<Vec<_>>()` 的 `>` 会被当成标签结束符，宏直接解析失败。
        let tone_options: Vec<SelectOption> = QslTone::ALL
          .into_iter()
          .map(|tone| SelectOption::new(tone.key(), Signal::derive(move || tone_label(tone))))
          .collect();
        view! {
          <div class="flex flex-wrap gap-2 border-b px-4 py-3">
            <Input
              value=f.query
              on_change=Callback::new(move |v: String| f.query.set(v))
              kind=InputType::Search
              placeholder=Signal::derive(move || t("log.search-callsign-name-qth"))
              // 工具栏上的筛选器都没有可见标签：无障碍名是读屏与 e2e 的定位契约。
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
          </div>
          <Table
            aria_label=crate::ui::TextValue::i18n("log.records-heading")
            class="min-w-[880px]"
            density=crate::ui::TableDensity::Compact
          >
            <TableHead>
              <TableRow>
                <TableHeader class=crate::kit::table_cell_class("align-top")>{move || t("log.date")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("align-top")>{move || t("log.time")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("align-top")>{move || t("log.freq-band")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("align-top")>{move || t("log.mode")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("align-top")>{move || t("log.callsign")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("align-top")>{move || t("log.rst-sent-rcvd")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("align-top")>{move || t("log.grid")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("align-top")>{move || t("log.notes")}</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("align-top")>"QSL"</TableHeader>
                <TableHeader class=crate::kit::table_cell_class("align-top")>{move || t("log.actions")}</TableHeader>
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
                  .iter()
                  .map(|e| {
                    let entry = e.clone();
                    let id = e.id;
                    // 归属在闭包外取出：行内那个 `move ||` 只该捕获这个 Copy 值，
                    // 捕获 `e` 会借住上面的临时迭代器。
                    let station_id = e.station_id;
                    let rst = if e.rst_sent.is_empty() && e.rst_rcvd.is_empty() {
                      "—".to_owned()
                    } else {
                      format!("{} / {}", e.rst_sent, e.rst_rcvd)
                    };
                    let band = e.band_label();
                    let tags: Vec<String> = [
                      (!e.sat_name.is_empty()).then(|| format!("SAT {}", e.sat_name)),
                      (e.sat_name.is_empty() && !e.prop_mode.is_empty()).then(|| e.prop_mode.clone()),
                      (!e.my_sota_ref.is_empty()).then(|| format!("SOTA {}", e.my_sota_ref)),
                      (!e.my_pota_ref.is_empty()).then(|| format!("POTA {}", e.my_pota_ref)),
                      (!e.contact_sota_ref.is_empty()).then(|| format!("S2S {}", e.contact_sota_ref)),
                      (!e.contact_pota_ref.is_empty()).then(|| format!("P2P {}", e.contact_pota_ref)),
                      (!e.tx_pwr.is_empty()).then(|| format!("{} W", e.tx_pwr)),
                    ]
                    .into_iter()
                    .flatten()
                    .collect();
                    let date = e.date.clone();
                    let time = e.time.clone();
                    let freq = e.freq.clone();
                    let mode = e.mode.clone();
                    let callsign = e.callsign.clone();
                    let gridsquare = e.gridsquare.clone();
                    let remark = e.remark.clone();
                    let qsl = QslStatus::of(e);
                    view! {
                      <TableRow>
                        <TableCell class=crate::kit::table_cell_class("whitespace-nowrap tabular-nums")>{date}</TableCell>
                        <TableCell class=crate::kit::table_cell_class("whitespace-nowrap tabular-nums")>{time}</TableCell>
                        <TableCell class=crate::kit::table_cell_class("whitespace-nowrap font-mono tabular-nums")>
                          {if freq.is_empty() { "—".to_owned() } else { freq }}
                          <span class="ml-1.5 text-xs text-muted-foreground">{band}</span>
                        </TableCell>
                        <TableCell class=crate::kit::table_cell_class("whitespace-nowrap")>{mode}</TableCell>
                        <TableCell class=crate::kit::table_cell_class("whitespace-nowrap")>
                          <span class="font-mono">{callsign}</span>
                          // 多台站时标出这条通联的归属：只有一个台站（绝大多数人）时不显示，
                          // 免得每行都挂一个没信息量的标签。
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
                                    <span class="ml-1 text-xs font-normal text-muted-foreground">
                                      {title}
                                    </span>
                                  </Tooltip>
                                }
                              })
                          }}
                        </TableCell>
                        <TableCell class=crate::kit::table_cell_class("whitespace-nowrap tabular-nums")>{rst}</TableCell>
                        <TableCell class=crate::kit::table_cell_class("whitespace-nowrap")>
                          {if gridsquare.is_empty() {
                            view! { <span class="text-muted-foreground">"—"</span> }.into_any()
                          } else {
                            view! { <GridCell grid=gridsquare /> }.into_any()
                          }}
                        </TableCell>
                        <TableCell class=crate::kit::table_cell_class("text-muted-foreground")>
                          {remark}
                          {tags
                            .into_iter()
                            .map(|t| view! { <span class="ml-1 inline-block border px-1 text-xs">{t}</span> })
                            .collect_view()}
                        </TableCell>
                        <td data-slot="qsl-cell" class=crate::kit::table_cell_class("whitespace-nowrap")>
                          <div class="flex items-center gap-1">
                            <QslBadge status=qsl />
                            <CardImageMark entry_id=id />
                          </div>
                        </td>
                        <TableCell class=crate::kit::table_cell_class("whitespace-nowrap")>
                          <div class="flex items-center gap-2">
                            <Button
                              variant=Variant::Text
                              size=Size::Xs
                              on_click=Callback::new(move |_| on_edit.run(entry.clone()))
                            >
                              {move || t("log.edit")}
                            </Button>
                            <Button
                              variant=Variant::Text
                              size=Size::Xs
                              class="hover:text-hp-text"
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
          {move || {
            view! {
              <div class="flex flex-wrap items-center justify-end gap-2 px-4 py-3">
                <span class="text-xs tabular-nums text-muted-foreground">
                  {move || tf("log.page", &[&(f.page_now.get() + 1).to_string(), &f.page_count.get().to_string()])}
                </span>
                <Pagination
                  page=Signal::derive(move || f.page_now.get() as u32 + 1)
                  total_pages=Signal::derive(move || f.page_count.get() as u32)
                  on_change=Callback::new(move |p| f.page.set((p - 1) as usize))
                />
              </div>
            }
          }}
        }
        .into_any()
      }}
    </section>
  }
}
