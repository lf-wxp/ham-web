//! 一张类别卡：序位 / 字母瓦片 / 类别名 → 频率范围 → 两段功率闸门 → 说明 → 典型设备与场景。
//! 频率和功率取自类别规则；卡尾保留知识库全文，词典尚未到达也不影响闸门。

use ham_web_core::license_classes::{
  CLASS_A_MAX_W, CLASS_A_UPPER_MHZ, CLASS_USAGE, VHF_THRESHOLD_MHZ,
};
use ham_web_core::license_compliance::Class;
use ham_web_core::reference::LicenseClass;
use ham_web_core::text::format_ordinal;
use leptos::prelude::*;

use super::{gate_above_label, gate_below_label, threshold_text, watt_limit_text};
use crate::data::kt_tracked;
use crate::i18n::{t, tf};

#[component]
pub(super) fn ClassCard(index: usize, row: &'static LicenseClass) -> impl IntoView {
  let code = row.class.label();
  let no = format_ordinal(index);
  let usage = CLASS_USAGE.get(index).map_or("", |&(_, usage)| usage);
  let hf = row.class.hf_max_w();
  let freq_section = if hf.is_some() {
    view! {
      <span class="md-lc-freq-value md-mono">{gate_below_label}</span>
      <span class="md-lc-freq-or">{move || t("knowledge.lc-freq-or")}</span>
      <span class="md-lc-freq-value md-mono">{gate_above_label}</span>
    }
    .into_any()
  } else {
    view! {
      <span class="md-lc-freq-value md-mono">
        {move || tf("knowledge.lc-mhz", &[&format!("{VHF_THRESHOLD_MHZ}–{CLASS_A_UPPER_MHZ}")])}
      </span>
      <span class="md-lc-freq-note">
        {move || tf("knowledge.lc-freq-note", &[&gate_above_label()])}
      </span>
    }
    .into_any()
  };
  let hf_value = move || match hf {
    None => t("radio.unusable"),
    Some(watts) if row.class == Class::B => tf(
      "knowledge.lc-b-limit",
      &[&watt_limit_text(watts), &watts.to_string()],
    ),
    Some(watts) => watt_limit_text(watts),
  };

  view! {
    <article class="md-lc-class" data-class=code>
      <header class="md-lc-class-head">
        <span class="md-lc-class-no md-mono">{no}</span>
        <span class="md-lc-class-letter md-mono" aria-hidden="true">
          {code}
        </span>
        <div class="md-lc-class-id">
          <h3>{move || tf("learning.class", &[code])}</h3>
          <span class="md-lc-class-en md-mono">
            {move || tf("knowledge.lc-class-en", &[code])}
          </span>
        </div>
      </header>
      <div class="md-lc-class-freq">
        <span class="md-lc-label">
          {move || t("exam.frequency-range")}
        </span>
        <p class="md-lc-freq">{freq_section}</p>
      </div>
      <div class="md-lc-gates">
        <span class="md-lc-label">
          {move || t("exam.power-limit")}
        </span>
        <div
          class="md-lc-gate"
          data-band="hf"
          data-on=if hf.is_some() { "1" } else { "0" }
          data-emphasis=hf.map(|_| "1")
        >
          <span class="md-lc-gate-band md-mono">"HF"</span>
          <span class="md-lc-gate-label">{gate_below_label}</span>
          <span class="md-lc-gate-value md-mono">{hf_value}</span>
          {hf.is_none().then(|| view! {
            <span class="sr-only">
              {move || tf("knowledge.lc-gate-derived", &[&threshold_text()])}
            </span>
          })}
        </div>
        <div class="md-lc-gate" data-band="vhf" data-on="1">
          <span class="md-lc-gate-band md-mono">"VHF+"</span>
          <span class="md-lc-gate-label">{gate_above_label}</span>
          <span class="md-lc-gate-value md-mono">{move || watt_limit_text(CLASS_A_MAX_W)}</span>
        </div>
      </div>
      <p class="md-lc-class-note">
        <span class="md-lc-label">
          {move || t("radio.notes")}
        </span>
        {move || kt_tracked(row.note)}
      </p>
      <div class="md-lc-class-usage">
        <span class="md-lc-label">
          {move || t("radio.typical-equipment-and-scenarios")}
        </span>
        <p>{move || kt_tracked(usage)}</p>
      </div>
      <span class="sr-only">
        {move || {
          let freq = kt_tracked(row.freq);
          let power = kt_tracked(row.power);
          tf("knowledge.lc-class-sr", &[&freq, &power])
        }}
      </span>
    </article>
  }
}
