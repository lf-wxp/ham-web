//! 02 查询台（FIELD LOOKUP）：模式切换、编号输入与查询按钮。
//!
//! 控件全部走 `crates/app/src/ui/`（`ChipGroup` / `Input` / `Button` / `Field`）：
//! 模式两选一（SOTA 山峰 / POTA 公园），输入有可见标签并与控件 `id` 配对，
//! 查询按钮在请求中锁定并显示「查询中…」，输入框内回车同样触发查询。

use ham_web_core::portable::PORTABLE_MODE_META;
use leptos::prelude::*;

use super::labels::mode_name_text;
use crate::i18n::t;
use crate::pages::portable::lookup::PortableLookupState;
use crate::ui::{Button, Chip, ChipGroup, Field, Input, Size, TextValue, Variant};

#[component]
pub(super) fn PortableLookupConsole(state: PortableLookupState) -> impl IntoView {
  let pota = state.pota;
  let code = state.code;
  let loading = state.loading;
  let input_id = crate::util::unique_id("por-reference");
  let placeholder = Signal::derive(move || {
    if pota.get() {
      t("radio.e-g-k-0001")
    } else {
      t("radio.e-g-g-sp")
    }
  });
  let sota = PORTABLE_MODE_META[0];
  let park = PORTABLE_MODE_META[1];

  view! {
    <div
      class="md-por-console"
      role="group"
      aria-label=Signal::derive(move || t("radio.sota-pota-reference-lookup"))
    >
      <div class="md-por-console-head">
        <span class="md-por-console-title md-mono">
          {move || t("knowledge.por-console-title")}
        </span>
      </div>
      <div class="md-por-console-body">
        <div class="md-por-modes">
          <ChipGroup
            value=Signal::derive(move || if pota.get() { "pota" } else { "sota" }.to_owned())
            on_change=Callback::new(move |v: String| pota.set(v == "pota"))
            aria_label=Signal::derive(move || t("knowledge.por-mode-aria"))
          >
            <Chip value="sota".to_owned()>
              <b class="md-mono">{sota.code}</b>
              <span>{move || mode_name_text(sota.name)}</span>
            </Chip>
            <Chip value="pota".to_owned()>
              <b class="md-mono">{park.code}</b>
              <span>{move || mode_name_text(park.name)}</span>
            </Chip>
          </ChipGroup>
        </div>
        <Field
          label=TextValue::i18n("radio.reference-label")
          r#for=input_id.clone()
          head_extra=TextValue::from("REFERENCE")
          class="md-por-field"
        >
          <div class="md-por-field-control">
            <Input
              id=input_id
              value=code
              on_change=Callback::new(move |v: String| code.set(v))
              placeholder=placeholder
              class="md-por-input md-mono"
              autocomplete="off"
              spellcheck="false"
              on_enter=Callback::new(move |_| state.run())
            />
            <span class="md-por-field-hint md-mono" aria-hidden="true">
              {move || placeholder.get()}
            </span>
          </div>
        </Field>
        <Button
          variant=Variant::Default
          size=Size::Default
          disabled=Signal::derive(move || loading.get())
          class="md-por-submit"
          on_click=Callback::new(move |_| state.run())
        >
          {move || if loading.get() { t("log.looking-up") } else { t("log.look-up") }}
        </Button>
      </div>
      <div class="md-por-console-foot">
        <span>{move || t("knowledge.por-console-rule")}</span>
      </div>
    </div>
  }
}
