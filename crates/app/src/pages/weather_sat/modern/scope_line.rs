//! 范围说明：只做气象卫星的卫星 / 频点 / 上手速查，并把设备与软件、过境预报、
//! 录音解码分别指向 `/sdr`、`/satellites` 与 `/apt-decoder`；本页不预测真实过境。
//!
//! 四个条数与三段链接文字都由常量长度与词典派生，词条里的 `{}` 占位依次填入。

use ham_web_core::weather_sat::{APT_GUIDE, WEATHER_CONCEPTS, WEATHER_SATS, WEATHER_TIPS};
use leptos::prelude::*;

use super::{concept_count_text, sat_count_text, scope_steps_text, scope_tips_text};
use crate::i18n::{t, tf_parts};

#[component]
pub(super) fn ScopeLine() -> impl IntoView {
  view! {
    <p class="md-ws-scope">
      {move || {
        let parts = tf_parts("knowledge.ws-scope");
        let part = |index: usize| parts.get(index).cloned().unwrap_or_default();
        view! {
          {part(0)}
          {sat_count_text(WEATHER_SATS.len())}
          {part(1)}
          {scope_steps_text(APT_GUIDE.len())}
          {part(2)}
          {concept_count_text(WEATHER_CONCEPTS.len())}
          {part(3)}
          {scope_tips_text(WEATHER_TIPS.len())}
          {part(4)}
          <a href="/sdr">{move || t("knowledge.ws-scope-sdr")}</a>
          {part(5)}
          <a href="/satellites">{move || t("knowledge.ws-scope-sat")}</a>
          {part(6)}
          <a href="/apt-decoder">{move || t("radio.apt-image-decoding")}</a>
          {part(7)}
        }
      }}
    </p>
  }
}
