//! 解剖条下方的解析框：`Field` 标签 + 呼号输入框 + 5 项解析读数。
//!
//! 输入即重算这 5 项（不联网）：国家 / 地区、台站类别、分区、后缀、斜杠后缀；
//! 非中国呼号类别显示「—（非中国呼号）」、分区「—」，未识别显示「未识别」。

use ham_web_core::callsign::parse_callsign;
use leptos::prelude::*;

use super::kv_row::KvRow;
use crate::data::{core_text_tracked, kt_tracked};
use crate::i18n::{t, tf};
use crate::ui::{Field, Input, TextValue};
use crate::util::unique_id;

#[component]
pub(super) fn ParseBox(input: RwSignal<String>) -> impl IntoView {
  let input_id = unique_id("cls-parse-input");

  view! {
    <div class="md-cls-parse">
      <Field
        label=TextValue::i18n("radio.enter-a-callsign-to-analyze")
        r#for=input_id.clone()
        head_extra=TextValue::i18n("knowledge.cls-live-parse")
        hint=TextValue::i18n("knowledge.cls-parse-help")
      >
        <Input
          id=input_id
          value=input
          on_change=Callback::new(move |v: String| input.set(v))
          placeholder=TextValue::i18n("radio.e-g-bg4xyz-ja1abc")
          aria_label=TextValue::i18n("radio.enter-a-callsign-to-analyze")
          class="md-cls-input md-mono"
        />
      </Field>
      <div class="md-cls-parse-rows">
        {move || {
          let parts = parse_callsign(&input.get());
          let dash = "—".to_owned();
          let entity = parts
            .entity
            .map(core_text_tracked)
            .unwrap_or_else(|| t("radio.unrecognised"));
          let station = parts
            .station_type
            .map(kt_tracked)
            .unwrap_or_else(|| t("radio.non-chinese-callsign"));
          let area = match (parts.area, parts.area_regions) {
            (Some(area), Some(regions)) => {
              tf("common.zone-with-regions", &[area, &kt_tracked(regions)])
            }
            _ => dash.clone(),
          };
          let suffix = if parts.suffix.is_empty() {
            dash.clone()
          } else {
            parts.suffix.clone()
          };
          let slash = parts
            .slash
            .map(kt_tracked)
            .unwrap_or_else(|| dash.clone());
          let rows = [
            ("radio.country-region", entity, false),
            ("radio.station-class", station, false),
            ("radio.zone-label", area, false),
            ("radio.suffix", suffix, true),
            ("radio.slash-suffix", slash, false),
          ];
          rows
            .into_iter()
            .map(|(key, value, mono)| {
              view! { <KvRow label=TextValue::i18n(key) value=value mono=mono /> }
            })
            .collect_view()
        }}
      </div>
    </div>
  }
}
