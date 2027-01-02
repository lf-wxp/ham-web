//! 解码台的查询条：`呼号解析与查询` 输入 + 「在线查询」按钮 + 5 个示例呼号。
//!
//! 输入即时把值转成大写（与像素风同一行为）；点示例呼号会填入并立即发起一次在线查询。

use ham_web_core::callsign::CALLSIGN_EXAMPLES;
use leptos::prelude::*;

use crate::i18n::t;
use crate::ui::{Button, Field, Input, Size, TextValue, Variant};
use crate::util::unique_id;

#[component]
pub(super) fn QueryBar(
  input: RwSignal<String>,
  loading: Signal<bool>,
  on_online: Callback<()>,
) -> impl IntoView {
  let input_id = unique_id("cls-lookup-input");
  let examples = CALLSIGN_EXAMPLES
    .iter()
    .map(|&example| {
      view! {
        <button
          type="button"
          class="md-cls-example md-mono"
          on:click=move |_| {
            input.set(example.to_owned());
            on_online.run(());
          }
        >
          {example}
        </button>
      }
    })
    .collect_view();

  view! {
    <div class="md-cls-query">
      <div class="md-cls-query-main">
        <Field
          label=TextValue::i18n("radio.callsign-lookup")
          r#for=input_id.clone()
          hint=TextValue::i18n("radio.enter-a-callsign-to")
        >
          <div class="md-cls-query-row">
            <Input
              id=input_id
              value=input
              on_change=Callback::new(move |v: String| input.set(v.to_uppercase()))
              placeholder=TextValue::i18n("radio.e-g-bg4xyz-ja1abc-p5abc")
              aria_label=TextValue::i18n("radio.callsign-lookup")
              class="md-cls-input md-mono"
            />
            <Button
              variant=Variant::Outline
              size=Size::Sm
              loading=loading
              on_click=Callback::new(move |_| on_online.run(()))
            >
              {move || if loading.get() { t("log.looking-up") } else { t("radio.online-lookup") }}
            </Button>
          </div>
        </Field>
      </div>
      <div class="md-cls-examples">
        <span class="md-label">{move || t("radio.callsign-example")}</span>
        <div class="md-cls-example-row">{examples}</div>
      </div>
    </div>
  }
}
