//! 通联路线（现代风）· 信号格规则面板：1–3 格怎么记录。
//!
//! 设计板 `docs/design/modern/s9/src/pages/quest.js` 的左栏第二块。四行规则表 + 一条说明；
//! 表里的信号格用 [`ModernSignalBars`]，与关卡带上的读数同一个零件。

use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::i18n::{t, tf};
use crate::kit_modern::{ModernPanelBody, ModernPanelFoot, ModernSignalBars};
use crate::ui::{
  Table, TableBody, TableCell, TableDensity, TableHead, TableHeader, TableRow, TextValue,
};

/// 信号格规则面板。
#[component]
pub(super) fn StarsPanel() -> impl IntoView {
  view! {
    <SectionCard
      title=Signal::derive(|| t("rpg.stars-rules"))
      meta=ViewFn::from(|| t("rpg.stars-rules-meta"))
    >
      <ModernPanelBody flush=true>
        <Table
          wrapper_class="md-table-edge"
          aria_label=TextValue::i18n("rpg.stars-rules")
          density=TableDensity::Compact
        >
          <TableHead>
            <TableRow>
              <TableHeader>{move || t("rpg.rule-result")}</TableHeader>
              <TableHeader>{move || t("rpg.rule-stars")}</TableHeader>
              <TableHeader>{move || t("rpg.rule-record")}</TableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell class="md-mono">{move || t("rpg.rule-full")}</TableCell>
              <TableCell>
                <ModernSignalBars
                  lit=Signal::stored(3)
                  label=TextValue::from(Signal::derive(|| tf("rpg.stars-value", &["3"])))
                />
              </TableCell>
              <TableCell>{move || t("rpg.rule-record-three")}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell class="md-mono">{move || t("rpg.rule-drop-2")}</TableCell>
              <TableCell>
                <ModernSignalBars
                  lit=Signal::stored(2)
                  label=TextValue::from(Signal::derive(|| tf("rpg.stars-value", &["2"])))
                />
              </TableCell>
              <TableCell>{move || t("rpg.rule-record-two")}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell class="md-mono">{move || t("rpg.rule-drop-3")}</TableCell>
              <TableCell>
                <ModernSignalBars
                  lit=Signal::stored(1)
                  label=TextValue::from(Signal::derive(|| tf("rpg.stars-value", &["1"])))
                />
              </TableCell>
              <TableCell>{move || t("rpg.rule-record-one")}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell class="md-mono">{move || t("rpg.rule-abort")}</TableCell>
              <TableCell>
                <span class="md-muted" aria-hidden="true">
                  "—"
                </span>
              </TableCell>
              <TableCell>{move || t("rpg.rule-record-none")}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <ModernPanelFoot>{move || t("rpg.stars-note")}</ModernPanelFoot>
      </ModernPanelBody>
    </SectionCard>
  }
}
