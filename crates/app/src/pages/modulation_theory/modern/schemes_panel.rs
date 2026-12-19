//! 调制方式面板：按被改变的载波参数分幅度 / 频率 / 相位三组。
//!
//! 组头给参数名 / 英文 / 速记 / 条数，组内渲染 `MOD_SCHEMES` 的对应行；
//! 分组与速记只是呈现派生，整句说明与关键参数逐字照录 core。

use leptos::prelude::*;

use super::panel_foot::PanelFoot;
use super::scheme_row::SchemeRow;
use super::{CountKind, PARAMS, count_text, schemes_meta_text};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn SchemesPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(schemes_meta_text));
  let groups = PARAMS
    .iter()
    .map(|param| {
      let rows = param
        .schemes
        .iter()
        .map(|&scheme| view! { <SchemeRow scheme=scheme param=param /> })
        .collect_view();
      let count = param.schemes.len();

      view! {
        <section
          class="md-mdt-scheme-group"
          data-tone=param.tone
          aria-label=move || t(param.name_key)
        >
          <header class="md-mdt-group-head">
            <span class="md-mdt-group-name">{move || t(param.name_key)}</span>
            <span class="md-mdt-group-en md-mono">{param.en}</span>
            <span class="md-mdt-group-note">{move || t(param.note_key)}</span>
            <span class="md-mdt-group-count md-mono">
              {move || count_text(CountKind::Scheme, count)}
            </span>
          </header>
          {rows}
        </section>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-mdt-schemes-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.mdt-schemes-panel")
      meta=meta
    >
      <div class="md-mdt-schemes">{groups}</div>
      <PanelFoot>{move || t("knowledge.mdt-schemes-foot")}</PanelFoot>
    </ModernPanel>
  }
}
