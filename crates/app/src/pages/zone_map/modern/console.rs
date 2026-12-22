//! 分区台：一块面板装工具条、地图 + 当前分区读数与 40 / 90 格分区标尺。

use leptos::prelude::*;

use super::map_panel::ZnMapPanel;
use super::rail::ZnRail;
use super::ruler::ZnRuler;
use super::state::ZoneState;
use super::tools::ZnTools;
use super::{entity_count_text, zones_count_text};
use crate::i18n::t;
use crate::ui::{Badge, BadgeTone};

#[component]
pub(super) fn ZnConsole(state: ZoneState) -> impl IntoView {
  view! {
    <section
      class="md-panel md-panel-flush md-zn-console"
      id="md-zn-console"
      aria-labelledby="md-zn-console-title"
    >
      <header class="md-zn-console-head">
        <div class="md-zn-console-title-wrap">
          <span class="md-zn-console-kicker md-mono">
            {move || t("knowledge.zn-console-kicker")}
          </span>
          <h2 class="md-zn-console-title" id="md-zn-console-title">
            {move || t("knowledge.zn-console-title")}
          </h2>
        </div>
        <div class="md-zn-console-meta">
          <Badge>{move || zones_count_text()}</Badge>
          <Badge tone=BadgeTone::Blue>
            {move || entity_count_text(ham_web_core::zone::entity_count())}
          </Badge>
        </div>
      </header>
      <ZnTools state=state />
      <div class="md-zn-work">
        <ZnMapPanel state=state />
        <ZnRail state=state />
      </div>
      <ZnRuler state=state />
    </section>
  }
}
