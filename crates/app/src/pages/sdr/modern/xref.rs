//! 在线收听面板底部的 SEE ALSO：指向在线接收站地图与瀑布图，并写明本页不提供在线打开。

use leptos::prelude::*;

use crate::i18n::t;

#[component]
pub(super) fn Xref() -> impl IntoView {
  view! {
    <div class="md-sdr-xref">
      <span class="md-sdr-xref-label md-mono">
        {move || t("knowledge.sdr-xref-label")}
      </span>
      <a class="md-sdr-xref-item" href="/sdr-map">
        <b>{move || t("tools.online-sdr-receiver-map")}</b>
        <i class="md-mono">"/sdr-map"</i>
      </a>
      <a class="md-sdr-xref-item" href="/sdr-waterfall">
        <b>{move || t("tools.sdr-waterfall")}</b>
        <i class="md-mono">"/sdr-waterfall"</i>
      </a>
      <span class="md-sdr-xref-note">{move || t("knowledge.sdr-xref-note")}</span>
    </div>
  }
}
