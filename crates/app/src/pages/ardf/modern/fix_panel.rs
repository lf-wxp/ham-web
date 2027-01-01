//! 03 交汇定位面板：说明 + 左栏方位账本 / 规则 / 结果读法 + 右栏结果台。
//!
//! 账本 4 行 × 4 格固定（行号 + 状态点）；输入只在本页内存，实时解算走
//! `ham_web_core::df_fix::solve_rows`。面板走 `ModernPanel` 默认正文（14px），页面只
//! 给说明、双栏与各块之间的上下间距。

use ham_web_core::ardf::ARDF_DF_ROWS;
use ham_web_core::df_fix::solve_rows;
use leptos::prelude::*;

use super::labels::{DfField, fix_meta_text};
use super::ledger_row::DfRow;
use super::readguide::ArdfReadGuide;
use super::result_panel::ArdfResultPanel;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::{Badge, TextValue};

#[component]
pub(super) fn FixPanel() -> impl IntoView {
  let lat: [RwSignal<String>; ARDF_DF_ROWS] = std::array::from_fn(|_| RwSignal::new(String::new()));
  let lon: [RwSignal<String>; ARDF_DF_ROWS] = std::array::from_fn(|_| RwSignal::new(String::new()));
  let azimuth: [RwSignal<String>; ARDF_DF_ROWS] =
    std::array::from_fn(|_| RwSignal::new(String::new()));
  // 误差默认 2°（设计口径：误差留空按 2° 计；预置在框里让读者看得见）。
  let sigma: [RwSignal<String>; ARDF_DF_ROWS] =
    std::array::from_fn(|_| RwSignal::new(String::from("2")));

  // `Memo` 而不是 `Signal::derive`：结果台挂在 `aria-live` 上，每敲一个键都重算并重建
  // 的话，读屏会反复念同一段；`Memo` 在结果没变时不通知，DOM 就不动。
  let outcome = Memo::new(move |_| {
    let values: [[String; 4]; ARDF_DF_ROWS] =
      std::array::from_fn(|i| [lat[i].get(), lon[i].get(), azimuth[i].get(), sigma[i].get()]);
    let rows: [[&str; 4]; ARDF_DF_ROWS] = std::array::from_fn(|i| {
      [
        values[i][0].as_str(),
        values[i][1].as_str(),
        values[i][2].as_str(),
        values[i][3].as_str(),
      ]
    });
    solve_rows(&rows)
  });

  let head = DfField::ALL
    .into_iter()
    .map(|field| view! { <span>{move || field.col_text()}</span> })
    .collect_view();
  let rows = (0..ARDF_DF_ROWS)
    .map(|index| {
      view! {
        <DfRow
          index=index
          lat=lat[index]
          lon=lon[index]
          azimuth=azimuth[index]
          sigma=sigma[index]
        />
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-ardf-fix"
      title_tag=PanelTitleTag::H2
      title_id="md-ardf-fix-title"
      aria_labelledby="md-ardf-fix-title"
      id="md-ardf-fix"
      title=TextValue::i18n("knowledge.ardf-fix-title")
      meta=TextValue::from(Signal::derive(fix_meta_text))
    >
      <p class="md-ardf-fix-desc">{move || t("ardf.df-desc")}</p>
      <div class="md-ardf-fix-grid">
        <div class="md-ardf-fix-left">
          <div
            class="md-ardf-ledger"
            role="group"
            aria-label=move || t("knowledge.ardf-ledger-aria")
          >
            <div class="md-ardf-ledger-head" aria-hidden="true">
              <span>"#"</span>
              {head}
              <span></span>
            </div>
            {rows}
          </div>
          <ul class="md-ardf-rules">
            <li>
              <Badge>{move || t("knowledge.ardf-rule-lat")}</Badge>
            </li>
            <li>
              <Badge>{move || t("knowledge.ardf-rule-lon")}</Badge>
            </li>
            <li>
              <Badge>{move || t("knowledge.ardf-rule-sigma")}</Badge>
            </li>
            <li>
              <Badge>{move || t("knowledge.ardf-rule-sigma-default")}</Badge>
            </li>
            <li>
              <Badge>{move || t("knowledge.ardf-rule-empty-row")}</Badge>
            </li>
          </ul>
          <ArdfReadGuide />
        </div>
        <ArdfResultPanel outcome=outcome />
      </div>
    </ModernPanel>
  }
}
