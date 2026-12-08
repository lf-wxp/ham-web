//! 通联录入面板（设计板「QSO ENTRY / 添加通联记录」）：CAT 读取、四列字段、
//! 呼号提示、六个 QSL 旗标、影像 / 录音挂载与更多字段折叠。
//!
//! 与像素实现共用 [`LogFormState`] 与 `LogStore` 的保存路径，只有 DOM 与密度不同：
//! 设计板把日期 / 时间 / 频率 / 模式排成一行四列，呼号提示单独占一条。

use std::time::Duration;

use leptos::prelude::*;

use ham_web_core::logbook::MODES;
use ham_web_core::qsl_status::QslVia;

use crate::components::cat_control::{CatControl, CatReading};
use crate::i18n::t;
use crate::kit_modern::ModernTile;
use crate::ui::{
  Badge, BadgeTone, Button, Checkbox, DatePicker, Field, Input, NumberField, SelectOption,
  SimpleSelect, Size, TimePicker, Variant,
};

use super::super::callsign_lookup::use_callsign_lookup;
use super::super::form_state::LogFormState;
use super::super::log_helpers::PROP_MODES;
use super::super::qsl_image::QslImage;
use super::super::qso_audio::QsoAudio;
use super::super::{Logbook, StationBook};
use super::callsign_hint::ModernCallsignHint;
use crate::util::unique_id;

#[component]
pub(super) fn ModernEntryPanel(
  form: LogFormState,
  logbook: RwSignal<Logbook>,
  book: RwSignal<StationBook>,
  editing: RwSignal<Option<u64>>,
  on_save: Callback<()>,
) -> impl IntoView {
  // 在线呼号查询：自动补全姓名 / 网格 / QTH（与像素风共用，含过期响应丢弃）。
  let lookup = use_callsign_lookup(form);

  // 标签取 `Signal<String>`：静态串在切语言后不会更新。
  let text_input = move |label: Signal<String>,
                         placeholder: &'static str,
                         sig: RwSignal<String>,
                         extra: &'static str| {
    let id = unique_id("log-text");
    let label_for = id.clone();
    view! {
      <Field label=label r#for=label_for>
        <Input
          id=id
          value=sig
          on_change=Callback::new(move |v: String| sig.set(v))
          placeholder=placeholder
          class=extra
        />
      </Field>
    }
  };

  // 固定控件的 id：`Field` 的标签与控件是兄弟节点，`r#for` / `id` 必须配对。
  let date_id = unique_id("log-date");
  let time_id = unique_id("log-time");
  let mode_id = unique_id("log-mode");
  let callsign_id = unique_id("log-callsign");
  let rst_sent_id = unique_id("log-rst-sent");
  let rst_rcvd_id = unique_id("log-rst-rcvd");
  let notes_id = unique_id("log-notes");
  let qsl_via_id = unique_id("log-qsl-via");

  // 编辑一条记录时把面板滚进视口并闪一下（与工具页「从目录跳到计算器」同一手法）：
  // 表单在列表下面，用户点「编辑」后如果什么都没发生，会以为点击没生效。
  let section = NodeRef::<leptos::html::Section>::new();
  Effect::new(move |_| {
    if editing.get().is_none() {
      return;
    }
    let Some(el) = section.try_get_untracked().flatten() else {
      return;
    };
    crate::util::scroll_to_element(&el);
    let _ = el.set_attribute("data-flash", "true");
    set_timeout(
      move || {
        let _ = el.remove_attribute("data-flash");
      },
      Duration::from_millis(950),
    );
  });

  // 归属台站：只有一个台站时不占地方（绝大多数用户只有一个）。
  let station_options = Memo::new(move |_| {
    let profiles: Vec<(u64, String)> = book
      .get()
      .profiles
      .iter()
      .map(|p| {
        let label = if p.label.trim().is_empty() {
          p.title()
        } else {
          format!("{} · {}", p.label, p.callsign.trim())
        };
        (p.id, label)
      })
      .collect();
    profiles
  });

  view! {
    <section class="md-panel md-panel-flush" node_ref=section>
      <div class="md-section-title">
        <h2 class="min-w-0">
          {move || if editing.get().is_some() { t("log.edit-qso") } else { t("log.add-qso") }}
        </h2>
        <span class="md-card-meta md-label">{move || t("log.entry-panel-meta")}</span>
      </div>
      <div class="flex flex-col gap-3 p-3.5">
        {move || {
          editing
            .get()
            .map(|_| {
              // 横幅写的是「载入了哪一条」：进入编辑时取一次，之后用户改呼号框不该让横幅
              // 跟着重建 / 变字（`edit` 先 `form.load` 再 `editing.set`，这里读到的就是被载入的那条）。
              let call = form.callsign.get_untracked();
              view! {
                <div class="md-tile flex flex-wrap items-center gap-2">
                  <Badge tone=BadgeTone::Accent>{call}</Badge>
                  <span class="md-muted md-sm min-w-0 flex-1">
                    {move || t("log.editing-banner")}
                  </span>
                </div>
              }
            })
        }}
        <div class="md-tile">
          <CatControl roomy=true on_reading=move |r: CatReading| {
            if let Some(f) = r.freq {
              form.freq.set(f);
            }
            if let Some(m) = r.mode {
              form.mode.set(m.to_owned());
            }
          } />
        </div>

        <div class="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <Field label=Signal::derive(move || t("log.date-utc")) r#for=date_id.clone()>
            <DatePicker
              id=date_id
              value=form.date
              on_change=Callback::new(move |v: String| form.date.set(v))
              aria_label=Signal::derive(move || t("log.date-utc"))
            />
          </Field>
          <Field label=Signal::derive(move || t("log.time-utc")) r#for=time_id.clone()>
            <TimePicker
              id=time_id
              value=form.time
              on_change=Callback::new(move |v: String| form.time.set(v))
              aria_label=Signal::derive(move || t("log.time-utc"))
            />
          </Field>
          {text_input(Signal::derive(move || t("log.frequency-mhz")), "14.074", form.freq, "")}
          <Field label=Signal::derive(move || t("log.mode")) r#for=mode_id.clone()>
            <SimpleSelect
              id=mode_id
              value=form.mode
              on_change=Callback::new(move |v: String| form.mode.set(v))
              // 编辑一条导入的记录时，它的模式可能不在 `MODES` 里，要把它补进列表。
              options=Signal::derive(move || {
                let current = form.mode.get();
                let mut list: Vec<SelectOption> = MODES
                  .iter()
                  .map(|m| SelectOption::new(*m, *m))
                  .collect();
                if !current.is_empty() && !MODES.contains(&current.as_str()) {
                  list.push(SelectOption::new(current.clone(), current));
                }
                list
              })
              placeholder=Signal::derive(move || t("log.mode"))
              clearable=false
              aria_label=Signal::derive(move || t("log.mode"))
              title=Signal::derive(move || t("log.mode"))
            />
          </Field>
          <Field
            label=Signal::derive(move || t("contest.their-callsign"))
            r#for=callsign_id.clone()
            required=true
            head_extra=Signal::derive(move || t("common.required"))
          >
            <div class="flex gap-2">
              <Input
                id=callsign_id
                value=form.callsign
                on_change=Callback::new(move |v: String| form.callsign.set(v))
                placeholder="BG4XXX"
                class="flex-1 uppercase"
              />
              <Button
                variant=Variant::Outline
                size=Size::Sm
                class="shrink-0"
                // 请求在途时禁用：双击会连发两次查询，后到的结果还会盖掉先到的提示。
                disabled=Signal::derive(move || lookup.loading.get())
                on_click=lookup.run
              >
                {move || if lookup.loading.get() { t("log.looking-up") } else { t("log.look-up") }}
              </Button>
            </div>
            {move || lookup.message.get().map(|m| view! { <span class="md-label">{m}</span> })}
          </Field>
          <Field
            label=Signal::derive(move || t("log.field-rst-sent"))
            r#for=rst_sent_id.clone()
            head_extra="RST_SENT"
          >
            <Input
              id=rst_sent_id
              value=form.rst_sent
              on_change=Callback::new(move |v: String| form.rst_sent.set(v))
              placeholder="59 / 599"
            />
          </Field>
          <Field
            label=Signal::derive(move || t("log.field-rst-rcvd"))
            r#for=rst_rcvd_id.clone()
            head_extra="RST_RCVD"
          >
            <Input
              id=rst_rcvd_id
              value=form.rst_rcvd
              on_change=Callback::new(move |v: String| form.rst_rcvd.set(v))
              placeholder="59 / 599"
            />
          </Field>
          {text_input(Signal::derive(move || t("log.their-grid")), "OM89EW", form.gridsquare, "uppercase")}
          {text_input(Signal::derive(move || t("log.their-name")), "", form.name, "")}
          {text_input(Signal::derive(move || t("log.their-qth")), "", form.qth, "")}
          <Field label=Signal::derive(move || t("log.notes")) r#for=notes_id.clone()>
            <Input
              id=notes_id
              value=form.remark
              on_change=Callback::new(move |v: String| form.remark.set(v))
            />
          </Field>
          <Field label=Signal::derive(move || t("log.qsl-sent-via")) r#for=qsl_via_id.clone()>
            <SimpleSelect
              id=qsl_via_id
              value=Signal::derive(move || form.qsl_via.get())
              on_change=Callback::new(move |v: String| form.qsl_via.set(v))
              options=vec![
                SelectOption::new(QslVia::None.key(), Signal::derive(move || t("log.not-sent"))),
                SelectOption::new(
                  QslVia::Bureau.key(),
                  Signal::derive(move || t("log.qsl-via-bureau")),
                ),
                SelectOption::new(
                  QslVia::Direct.key(),
                  Signal::derive(move || t("log.qsl-via-direct")),
                ),
              ]
              aria_label=Signal::derive(move || t("log.qsl-sent-via"))
              class="w-full"
            />
          </Field>
        </div>

        <ModernCallsignHint form=form logbook=logbook book=book editing=editing />

        <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
          <label class=crate::kit::check_row_class()>
            <Checkbox
              checked=form.qsl_rcvd
              on_change=Callback::new(move |v: bool| form.qsl_rcvd.set(v))
              aria_label=Signal::derive(move || t("log.qsl-received"))
            />
            <span class="md-sm text-muted-foreground">{move || t("log.qsl-received")}</span>
          </label>
          <label class=crate::kit::check_row_class()>
            <Checkbox
              checked=form.lotw_sent
              on_change=Callback::new(move |v: bool| form.lotw_sent.set(v))
              aria_label=Signal::derive(move || t("log.lotw-uploaded"))
            />
            <span class="md-sm text-muted-foreground">{move || t("log.lotw-uploaded")}</span>
          </label>
          <label class=crate::kit::check_row_class()>
            <Checkbox
              checked=form.lotw_rcvd
              on_change=Callback::new(move |v: bool| form.lotw_rcvd.set(v))
              aria_label=Signal::derive(move || t("log.lotw-confirmed"))
            />
            <span class="md-sm text-muted-foreground">{move || t("log.lotw-confirmed")}</span>
          </label>
          <label class=crate::kit::check_row_class()>
            <Checkbox
              checked=form.qrz_rcvd
              on_change=Callback::new(move |v: bool| form.qrz_rcvd.set(v))
              aria_label=Signal::derive(move || t("log.qrz-confirmed"))
            />
            <span class="md-sm text-muted-foreground">{move || t("log.qrz-confirmed")}</span>
          </label>
          <label class=crate::kit::check_row_class()>
            <Checkbox
              checked=form.eqsl_sent
              on_change=Callback::new(move |v: bool| form.eqsl_sent.set(v))
              aria_label=Signal::derive(move || t("log.eqsl-sent"))
            />
            <span class="md-sm text-muted-foreground">{move || t("log.eqsl-sent")}</span>
          </label>
          <label class=crate::kit::check_row_class()>
            <Checkbox
              checked=form.eqsl_rcvd
              on_change=Callback::new(move |v: bool| form.eqsl_rcvd.set(v))
              aria_label=Signal::derive(move || t("log.eqsl-confirmed"))
            />
            <span class="md-sm text-muted-foreground">{move || t("log.eqsl-confirmed")}</span>
          </label>
        </div>

        <div class="md-cols-2">
          {move || match editing.get() {
            Some(id) => view! { <QslImage entry_id=id /> }.into_any(),
            None => view! {
              <ModernTile
                label=Signal::derive(move || t("log.qsl-card-image"))
                value=Signal::stored("—".to_owned())
                note=Signal::derive(move || t("log.save-this-qso-then"))
              />
            }
            .into_any(),
          }}
          {move || match editing.get() {
            Some(id) => view! { <QsoAudio entry_id=id /> }.into_any(),
            None => view! {
              <ModernTile
                label=Signal::derive(move || t("log.qso-audio"))
                value=Signal::stored("—".to_owned())
                note=Signal::derive(move || t("log.save-this-qso-then-audio"))
              />
            }
            .into_any(),
          }}
        </div>

        <Button
          variant=Variant::Secondary
          size=Size::Sm
          class="group md-btn-wrap h-auto min-h-11 w-full justify-between gap-2 text-left"
          aria_expanded=Signal::derive(move || form.show_more.get())
          on_click=Callback::new(move |_| form.show_more.update(|v| *v = !*v))
        >
          <span class="min-w-0 flex-1">
            {move || {
              if form.show_more.get() {
                t("log.hide-extra-fields")
              } else {
                t("log.more-fields-power-end")
              }
            }}
          </span>
          <crate::icons::Icon
            kind=crate::icons::IconKind::ChevronDown
            class="size-6 shrink-0 transition-transform group-aria-expanded:rotate-180"
          />
        </Button>

        {move || {
          form.show_more.get().then(|| {
            // 折叠区的 id 在这里现生成：`then` 的闭包是 `FnOnce`，可以自由移出。
            let time_off_id = unique_id("log-time-off");
            let prop_mode_id = unique_id("log-prop-mode");
            let cqz_id = unique_id("log-cqz");
            let ituz_id = unique_id("log-ituz");
            let my_sota_id = unique_id("log-my-sota");
            let my_pota_id = unique_id("log-my-pota");
            let contact_sota_id = unique_id("log-contact-sota");
            let contact_pota_id = unique_id("log-contact-pota");
            view! {
              <div class="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {text_input(Signal::derive(move || t("log.power-w-tx-pwr")), "100", form.tx_pwr, "")}
                {text_input(Signal::derive(move || t("log.operator")), "BD1ABC", form.operator, "uppercase")}
                <Field label=Signal::derive(move || t("log.end-time-utc")) r#for=time_off_id.clone()>
                  <TimePicker
                    id=time_off_id
                    value=form.time_off
                    on_change=Callback::new(move |v: String| form.time_off.set(v))
                    aria_label=Signal::derive(move || t("log.end-time-utc"))
                  />
                </Field>
                <Field
                  label=Signal::derive(move || t("log.field-propagation"))
                  r#for=prop_mode_id.clone()
                  head_extra="PROP_MODE"
                >
                  {{
                    let prop_mode_options: Vec<SelectOption> = PROP_MODES
                      .iter()
                      .filter(|(v, _)| !v.is_empty())
                      .map(|&(v, l)| SelectOption::new(v, Signal::derive(move || t(l))))
                      .collect();
                    view! {
                      <SimpleSelect
                        id=prop_mode_id
                        value=form.prop_mode
                        on_change=Callback::new(move |v: String| form.prop_mode.set(v))
                        options=prop_mode_options
                        placeholder=PROP_MODES[0].1
                        aria_label=Signal::derive(move || t("log.propagation-mode-prop-mode"))
                      />
                    }
                  }}
                </Field>
                {text_input(Signal::derive(move || t("log.satellite-sat-name")), "SO-50 / RS-44", form.sat_name, "uppercase")}
                <Field
                  label=Signal::derive(move || t("log.field-my-sota"))
                  r#for=my_sota_id.clone()
                  head_extra="MY_SOTA_REF"
                >
                  <Input
                    id=my_sota_id
                    value=form.my_sota_ref
                    on_change=Callback::new(move |v: String| form.my_sota_ref.set(v))
                    placeholder="BY/BJ-001"
                    class="uppercase"
                  />
                </Field>
                <Field
                  label=Signal::derive(move || t("log.field-my-pota"))
                  r#for=my_pota_id.clone()
                  head_extra="MY_POTA_REF"
                >
                  <Input
                    id=my_pota_id
                    value=form.my_pota_ref
                    on_change=Callback::new(move |v: String| form.my_pota_ref.set(v))
                    placeholder="CN-0001"
                    class="uppercase"
                  />
                </Field>
                <Field
                  label=Signal::derive(move || t("log.field-contact-sota"))
                  r#for=contact_sota_id.clone()
                  head_extra="SOTA_REF"
                >
                  <Input
                    id=contact_sota_id
                    value=form.contact_sota_ref
                    on_change=Callback::new(move |v: String| form.contact_sota_ref.set(v))
                    placeholder="BY/BJ-001"
                    class="uppercase"
                  />
                </Field>
                <Field
                  label=Signal::derive(move || t("log.field-contact-pota"))
                  r#for=contact_pota_id.clone()
                  head_extra="POTA_REF"
                >
                  <Input
                    id=contact_pota_id
                    value=form.contact_pota_ref
                    on_change=Callback::new(move |v: String| form.contact_pota_ref.set(v))
                    placeholder="CN-0001"
                    class="uppercase"
                  />
                </Field>
                <Field label=Signal::derive(move || t("log.cq-zone-blank-auto")) r#for=cqz_id.clone()>
                  <NumberField
                    id=cqz_id
                    step=1.0
                    min=1.0
                    max=40.0
                    value=form.cqz
                    on_change=Callback::new(move |v: String| form.cqz.set(v))
                    controls=false
                  />
                </Field>
                <Field label=Signal::derive(move || t("log.itu-zone-blank-auto")) r#for=ituz_id.clone()>
                  <NumberField
                    id=ituz_id
                    step=1.0
                    min=1.0
                    max=90.0
                    value=form.ituz
                    on_change=Callback::new(move |v: String| form.ituz.set(v))
                    controls=false
                  />
                </Field>
                {move || {
                  let profiles = station_options.get();
                  (profiles.len() > 1)
                    .then(|| {
                      // id 在这里现生成：`then` 的闭包是 `FnOnce`，可以自由移出，
                      // 外层 `move ||` 必须保持 `Fn`（可重复重渲染）。
                      let station_id = unique_id("log-station");
                      let options: Vec<SelectOption> = profiles
                        .iter()
                        .map(|(id, label)| SelectOption::new(id.to_string(), label.clone()))
                        .collect();
                      view! {
                        <Field
                          label=Signal::derive(move || t("log.qso-station"))
                          r#for=station_id.clone()
                        >
                          <SimpleSelect
                            id=station_id
                            value=Signal::derive(move || {
                              book.with(|b| b.resolve(form.station_id.get()).id).to_string()
                            })
                            on_change=Callback::new(move |v: String| {
                              if let Ok(id) = v.parse::<u64>() {
                                form.station_id.set(id);
                              }
                            })
                            options=options
                            aria_label=Signal::derive(move || t("log.qso-station"))
                          />
                        </Field>
                      }
                    })
                }}
              </div>
            }
          })
        }}

        <div class="flex flex-wrap items-center gap-2">
          <Button
            variant=Variant::Default
            tx=true
            on_click=Callback::new(move |_| on_save.run(()))
          >
            {move || if editing.get().is_some() { t("log.save-changes") } else { t("log.add-entry") }}
          </Button>
          <Button
            variant=Variant::Ghost
            size=Size::Sm
            on_click=Callback::new(move |_| {
              form.reset();
              editing.set(None);
            })
          >
            {move || t("exam.cancel")}
          </Button>
          <p class="md-muted md-sm min-w-0">{move || t("log.entry-note")}</p>
        </div>
      </div>
    </section>
  }
}
