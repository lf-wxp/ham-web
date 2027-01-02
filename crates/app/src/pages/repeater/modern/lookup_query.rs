//! 03 的查询条：国家 / 地区（默认 China）+ 查询按钮 + 有结果后出现的筛选框与计数。
//!
//! 控件全部走 `crates/app/src/ui/`：`Field` 的 `r#for` 与控件 `id` 配对；按钮在请求中
//! 锁定并显示「查询中…」；国家框回车与点按钮走同一个查询动作。筛选只在有结果时出现
//! （与旧页一致）。

use leptos::prelude::*;

use super::labels::records_text;
use crate::i18n::t;
use crate::pages::repeater::lookup::RepeaterLookupState;
use crate::ui::{Button, Field, Input, Size, TextValue, Variant};
use crate::util::unique_id;

#[component]
pub(super) fn RptLookupQuery(state: RepeaterLookupState, query: RwSignal<String>) -> impl IntoView {
  let country_id = unique_id("rpt-country");
  let filter_id = unique_id("rpt-filter");

  view! {
    <div class="md-rpt-query">
      <Field
        class="md-rpt-query-field"
        label=TextValue::i18n("radio.country-region")
        r#for=country_id.clone()
      >
        <Input
          id=country_id
          value=state.country
          on_change=Callback::new(move |v: String| state.country.set(v))
          on_enter=Callback::new(move |_| state.run())
          placeholder=Signal::derive(move || t("radio.country-region-e-g"))
          class="md-rpt-input"
        />
      </Field>
      <Button
        variant=Variant::Default
        size=Size::Default
        class="md-rpt-query-btn"
        loading=Signal::derive(move || state.loading.get())
        on_click=Callback::new(move |_| state.run())
      >
        {move || {
          if state.loading.get() {
            t("log.looking-up")
          } else {
            t("log.look-up")
          }
        }}
      </Button>
      {move || {
        if !state.payload.with(Option::is_some) {
          return None;
        }
        let label_for = filter_id.clone();
        let input_id = filter_id.clone();
        Some(
          view! {
            <Field
              class="md-rpt-query-field"
              label=TextValue::i18n("radio.filter")
              r#for=label_for
            >
              <Input
                id=input_id
                value=state.filter
                on_change=Callback::new(move |v: String| state.filter.set(v))
                placeholder=Signal::derive(move || t("radio.filter-callsign-city"))
                class="md-rpt-input"
              />
            </Field>
          },
        )
      }}
      {move || {
        // 失败时只留查询条本身，不把上一批的计数摆在空态旁边。
        let show = state.payload.with(Option::is_some) && !state.failed.get();
        show.then(|| {
          view! {
            <span class="md-rpt-query-count md-mono">{move || records_text(state, &query.get())}</span>
          }
        })
      }}
    </div>
  }
}
