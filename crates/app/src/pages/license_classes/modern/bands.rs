//! 波段权限速查面板：提示行 + 6 条 × A/B/C 圆点矩阵（带 30MHz 分组）+ 脚注。
//! 圆点由权限原文派生，原文列逐字照录；窄屏每行变块、分组标题保留。

use ham_web_core::license_classes::BAND_PERMISSIONS;
use ham_web_core::reference::LICENSE_CLASSES;
use leptos::prelude::*;

use super::band_row::BandRow;
use super::rule_row::RuleRow;
use super::{BAND_GROUPS, bands_meta_text, group_count_text, group_label, threshold_text};
use crate::i18n::{t, tf, tf_parts};
use crate::kit_modern::{MIcon, ModernIcon, ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn BandPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(bands_meta_text));
  let groups: Vec<_> = BAND_GROUPS
    .iter()
    .filter_map(|group| {
      let rows = BAND_PERMISSIONS.get(group.start..group.end)?;
      (!rows.is_empty()).then_some((group, rows))
    })
    .collect();

  view! {
    <ModernPanel
      class="md-lc-bands-panel"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.lc-bands-panel")
      meta=meta
    >
      <RuleRow tag_key="knowledge.lc-band-rule-tag">
        {move || {
          view! {
            {move || t("knowledge.lc-band-rule-prefix")}
            <b>
              <ModernIcon kind=MIcon::Check />
              {move || t("radio.compliance-usable")}
            </b>
            " / "
            <b>
              <ModernIcon kind=MIcon::Minus />
              {move || t("radio.unusable")}
            </b>
            {move || t("knowledge.lc-band-rule-suffix")}
          }
        }}
      </RuleRow>
      <div
        class="md-lc-band-scroll"
        tabindex="0"
        role="region"
        aria-label=move || t("knowledge.lc-band-scroll-aria")
      >
        <div
          class="md-lc-band"
          role="table"
          aria-label=move || t("knowledge.lc-band-table-aria")
        >
          <div class="md-lc-band-head" role="row">
            <div class="md-lc-band-h" role="columnheader">
              {move || t("knowledge.lc-band-col-band")}
            </div>
            {LICENSE_CLASSES
              .iter()
              .map(|row| {
                view! {
                  <div class="md-lc-class-h" role="columnheader">
                    {move || {
                      let parts = tf_parts("learning.class");
                      let before = parts.first().cloned().unwrap_or_default();
                      let after = parts.get(1).cloned().unwrap_or_default();
                      view! {
                        <span class="md-lc-class-h-sub">{before}</span>
                        <span class="md-lc-class-h-code">{row.class.label()}</span>
                        <span class="md-lc-class-h-sub">{after}</span>
                      }
                    }}
                  </div>
                }
              })
              .collect_view()}
            <div class="md-lc-src-h" role="columnheader">
              {move || t("knowledge.lc-band-col-source")}
            </div>
          </div>
          {groups
            .into_iter()
            .map(|(group, rows)| {
              let count = rows.len();
              view! {
                <div class="md-lc-band-group" role="rowgroup">
                  <div class="md-lc-band-group-head" role="row">
                    <div role="cell" aria-colspan="5">
                      <span>{move || group_label(group)}</span>
                      <em>
                        {move || {
                          let note = t(group.note_key);
                          group_count_text(&note, count)
                        }}
                      </em>
                    </div>
                  </div>
                  {rows
                    .iter()
                    .map(|&(band, perm)| {
                      view! { <BandRow band=band perm=perm group=group.id /> }
                    })
                    .collect_view()}
                </div>
              }
            })
            .collect_view()}
        </div>
      </div>
      <div class="md-lc-panel-foot">
        {move || {
          let threshold = threshold_text();
          tf("knowledge.lc-bands-foot", &[&threshold, &threshold])
        }}
      </div>
    </ModernPanel>
  }
}
