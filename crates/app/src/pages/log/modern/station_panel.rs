//! 本台信息面板（设计板「本台信息 / STATION」）：台站档案切换、六个 ADIF `MY_*` 字段
//! 与保存。
//!
//! 编辑的永远是**当前台站**：要改别的台站，先在上面切过去（与像素实现同一语义）。
//! 面板直接改 store 里**内存中**的档案册（同一份信号，别的页面立刻读得到），点「保存台站档案」
//! 才写入 `localStorage`；新增 / 删除 / 切换台站也是同样 —— 没点保存就刷新页面，这些改动不会留下。

use leptos::prelude::*;

use crate::i18n::{t, tp};
use crate::ui::{Button, Chip, ChipGroup, Field, Input, Size, Variant};

use super::super::log_helpers::station_title;
use super::super::station_shared::{station_field_editor, use_station_actions};
use super::super::{Logbook, StationBook};
use crate::util::unique_id;

#[component]
pub(super) fn ModernStationPanel(
  book: RwSignal<StationBook>,
  logbook: RwSignal<Logbook>,
  on_save: Callback<()>,
) -> impl IntoView {
  // 编辑的永远是**当前台站**：要改别的台站，先在列表里切过去。
  let active = Memo::new(move |_| book.get().active().clone());
  // 台站列表与当前选中项各自成 memo：在字段里打字不会把整排台站按钮重建。
  let rows = Memo::new(move |_| {
    book
      .get()
      .profiles
      .iter()
      .map(|p| (p.id, station_title(p)))
      .collect::<Vec<_>>()
  });
  // 计数、增删与字段写入与像素风共用（见 `station_shared`）。
  let (count, add, remove) = use_station_actions(book, logbook);
  let edit = station_field_editor(book);

  // `Field` 的标签与控件是兄弟节点，`r#for` / `id` 必须配对才能点击标签聚焦输入框。
  let label_id = unique_id("station-label");
  let callsign_id = unique_id("station-callsign");
  let operator_id = unique_id("station-operator");
  let grid_id = unique_id("station-grid");
  let rig_id = unique_id("station-rig");
  let antenna_id = unique_id("station-antenna");

  view! {
    <section class="md-panel md-panel-flush">
      <div class="md-section-title">
        <h2 class="min-w-0">{move || t("log.station-panel-title")}</h2>
        <span class="md-card-meta md-label">{move || t("log.station-panel-meta")}</span>
      </div>
      <div class="flex flex-col gap-3 p-3.5">
        <div class="flex flex-wrap items-center gap-2">
          <ChipGroup
            value=Signal::derive(move || book.with(|b| b.active_id).to_string())
            on_change=Callback::new(move |v: String| {
              if let Ok(id) = v.parse::<u64>() {
                book.update(|b| {
                  b.set_active(id);
                });
              }
            })
            aria_label=Signal::derive(move || t("log.station-active"))
          >
            {move || {
              rows
                .get()
                .into_iter()
                .map(|(id, title)| view! { <Chip value=id.to_string()>{title}</Chip> })
                .collect_view()
            }}
          </ChipGroup>
          <span class="ms-auto flex items-center gap-1">
            <Button variant=Variant::Secondary size=Size::Xs on_click=add>
              {move || t("log.station-add")}
            </Button>
            <Button
              variant=Variant::Secondary
              size=Size::Xs
              class="md-danger-text"
              disabled=Signal::derive(move || book.with(|b| b.profiles.len() <= 1))
              on_click=remove
            >
              {move || t("log.station-remove")}
            </Button>
          </span>
        </div>

        <div class="grid gap-2.5 sm:grid-cols-2">
          <Field label=Signal::derive(move || t("log.station-name")) r#for=label_id.clone()>
            <Input
              id=label_id
              value=Signal::derive(move || active.get().label)
              on_change=edit(|p, v| p.label = v)
              placeholder=Signal::derive(move || t("log.station-name-placeholder"))
            />
          </Field>
          <Field label=Signal::derive(move || t("log.station-callsign")) r#for=callsign_id.clone()>
            <Input
              id=callsign_id
              value=Signal::derive(move || active.get().callsign)
              on_change=edit(|p, v| p.callsign = v.to_uppercase())
              placeholder="BG4XXX"
              class="uppercase"
            />
          </Field>
          <Field label=Signal::derive(move || t("log.operator")) r#for=operator_id.clone()>
            <Input
              id=operator_id
              value=Signal::derive(move || active.get().operator)
              on_change=edit(|p, v| p.operator = v)
              placeholder=Signal::derive(move || t("log.same-as-callsign"))
            />
          </Field>
          <Field label=Signal::derive(move || t("log.station-grid")) r#for=grid_id.clone()>
            <Input
              id=grid_id
              value=Signal::derive(move || active.get().gridsquare)
              on_change=edit(|p, v| p.gridsquare = v.to_uppercase())
              placeholder="OM89EW"
              class="uppercase"
            />
          </Field>
          <Field label=Signal::derive(move || t("log.rig")) r#for=rig_id.clone()>
            <Input
              id=rig_id
              value=Signal::derive(move || active.get().rig)
              on_change=edit(|p, v| p.rig = v)
              placeholder="FT-710"
            />
          </Field>
          <Field label=Signal::derive(move || t("log.antenna")) r#for=antenna_id.clone()>
            <Input
              id=antenna_id
              value=Signal::derive(move || active.get().antenna)
              on_change=edit(|p, v| p.antenna = v)
              placeholder="DP 20m"
            />
          </Field>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="md-label tabular-nums">
            {move || tp("log.station-entry-count", count.get(), &[&count.get().to_string()])}
          </span>
          <Button
            variant=Variant::Default
            size=Size::Sm
            on_click=Callback::new(move |_| on_save.run(()))
          >
            {move || t("log.save-station-info")}
          </Button>
        </div>

        <p class="md-muted md-sm">{move || t("log.station-write-note")}</p>
      </div>
    </section>
  }
}
