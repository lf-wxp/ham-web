//! 03 的 CHIRP 导出子面板：标题 + 本地文件标 + 说明 + 两个开关 + 导出按钮 + 摘要块。
//!
//! 两个开关默认都开；摘要块是 `role="status"`：导出条数、文件名（有导出时才写）、
//! 非零的跳过原因与 0 条不下载空文件的说明。文案与行为沿用旧页（`radio.chirp-*`）。

use leptos::prelude::*;

use super::labels::{exported_text, skip_lines};
use crate::i18n::t;
use crate::pages::repeater::lookup::RepeaterLookupState;
use crate::ui::{Button, Checkbox, Size, Variant};
use crate::util::unique_id;

#[component]
pub(super) fn RptLookupChirp(state: RepeaterLookupState, query: RwSignal<String>) -> impl IntoView {
  let bands_id = unique_id("rpt-chirp-bands");
  let off_air_id = unique_id("rpt-chirp-off-air");

  view! {
    <div class="md-rpt-chirp">
      <div class="md-rpt-chirp-head">
        <span class="md-rpt-chirp-title">{move || t("knowledge.rpt-chirp-title")}</span>
        <span class="md-rpt-tag" data-tone="gold">
          {move || t("knowledge.rpt-local-file")}
        </span>
      </div>
      <p class="md-rpt-chirp-hint">{move || t("radio.chirp-hint")}</p>
      <div class="md-rpt-chirp-row">
        <div class="md-rpt-choices">
          <label class="md-rpt-choice">
            <Checkbox
              id=bands_id
              checked=state.only_bands
              on_change=Callback::new(move |v: bool| state.only_bands.set(v))
              aria_label=Signal::derive(move || t("radio.chirp-only-amateur-bands"))
            />
            <span>{move || t("radio.chirp-only-amateur-bands")}</span>
          </label>
          <label class="md-rpt-choice">
            <Checkbox
              id=off_air_id
              checked=state.skip_off_air
              on_change=Callback::new(move |v: bool| state.skip_off_air.set(v))
              aria_label=Signal::derive(move || t("radio.chirp-skip-off-air"))
            />
            <span>{move || t("radio.chirp-skip-off-air")}</span>
          </label>
        </div>
        <Button
          variant=Variant::Outline
          size=Size::Sm
          on_click=Callback::new(move |_| state.export_with(&query.get_untracked()))
        >
          {move || t("radio.chirp-export")}
        </Button>
      </div>
      {move || {
        state
          .summary
          .get()
          .map(|s| {
            let file = (s.exported > 0).then(|| view! {
              <em class="md-mono">{s.file.clone()}</em>
            });
            let lines = skip_lines(&s.skipped)
              .into_iter()
              .map(|line| view! { <li>{line}</li> })
              .collect_view();
            view! {
              <div class="md-rpt-summary" role="status">
                <span class="md-rpt-summary-head">
                  <b class="md-mono">{exported_text(s.exported)}</b>
                  {file}
                </span>
                <ul>{lines}</ul>
                <span class="md-rpt-summary-foot">
                  {move || t("knowledge.rpt-summary-foot")}
                </span>
              </div>
            }
          })
      }}
    </div>
  }
}
