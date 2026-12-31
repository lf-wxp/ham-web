//! 输出屏未生成态：虚线文件骨架（`aria-hidden`）+ 三步（选择竞赛 → 生成 → 下载）+
//! 来源说明与竞赛录入出口（原文说明，生成后仍可在表单来源块里找到出口）。

use ham_web_core::cabrillo::sample_qso_line;
use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon};

#[component]
pub(super) fn CbEmptyOutput() -> impl IntoView {
  view! {
    <div class="md-cb-empty">
      <div class="md-cb-ghost" aria-hidden="true">
        <span class="md-cb-ghost-line">"START-OF-LOG: 3.0"</span>
        <span class="md-cb-ghost-line">{sample_qso_line()}</span>
        <span class="md-cb-ghost-line">"END-OF-LOG:"</span>
      </div>
      <div
        class="md-cb-steps"
        role="group"
        aria-label=move || t("knowledge.cb-empty-steps-aria")
      >
        <span class="md-cb-step">
          <i class="md-mono">"01"</i>
          {move || t("knowledge.cb-empty-step-1")}
        </span>
        <span class="md-cb-step-arrow" aria-hidden="true">
          <ModernIcon kind=MIcon::ArrowRight />
        </span>
        <span class="md-cb-step">
          <i class="md-mono">"02"</i>
          {move || t("log.generate-cabrillo")}
        </span>
        <span class="md-cb-step-arrow" aria-hidden="true">
          <ModernIcon kind=MIcon::ArrowRight />
        </span>
        <span class="md-cb-step">
          <i class="md-mono">"03"</i>
          {move || t("log.download-cbr")}
        </span>
      </div>
      <p class="md-cb-empty-source">
        {move || t("log.reads-records-in-the")}
        " "
        <a class="md-link" href="/contest-log">{move || t("shell.contest-log")}</a>
        {move || t("log.automatic-serials-live-dupe")}
      </p>
    </div>
  }
}
