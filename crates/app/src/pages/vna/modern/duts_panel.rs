//! 04 对象册面板：导语 + 五枚通道图例 + 列头（对象 / 主要看 / 意义）+ 5 行对象。
//!
//! 图例只解释通道 chip 的分区（S11 蓝 / S21 绿 / SWR、圆图 紫 / TDR 金 / 平衡度 行动色），
//! 不新增参数；列头与行结构在窄屏靠 CSS 重排（`<900` 隐藏列头、行改两列；`<720` 单列）。

use ham_web_core::vna::VNA_USES;
use leptos::prelude::*;

use super::dut_row::VnaDutRow;
use super::labels::duts_meta_text;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

/// 通道图例：分区键 / 词条键。
const DUT_KEY: [(&str, &str); 5] = [
  ("s11", "knowledge.vna-key-s11"),
  ("s21", "knowledge.vna-key-s21"),
  ("read", "knowledge.vna-key-read"),
  ("mode", "knowledge.vna-key-mode"),
  ("balance", "knowledge.vna-key-balance"),
];

#[component]
pub(super) fn VnaDutsPanel() -> impl IntoView {
  let legend = DUT_KEY
    .iter()
    .map(|&(kind, key)| {
      view! {
        <span role="listitem" data-kind=kind>
          <i aria-hidden="true"></i>
          {move || t(key)}
        </span>
      }
    })
    .collect_view();
  let rows = (0..VNA_USES.len())
    .map(|index| view! { <VnaDutRow index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-vna-duts-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-vna-duts-title"
      aria_labelledby="md-vna-duts-title"
      id="md-vna-duts"
      title=TextValue::i18n("knowledge.vna-duts-title")
      meta=TextValue::from(Signal::derive(duts_meta_text))
    >
      <p class="md-vna-panel-intro">{move || t("knowledge.vna-duts-intro")}</p>
      <div
        class="md-vna-dut-key"
        role="list"
        aria-label=move || t("knowledge.vna-dut-key-aria")
      >
        {legend}
      </div>
      <div class="md-vna-dut-head" aria-hidden="true">
        <span>{move || t("knowledge.target")}</span>
        <span>{move || t("knowledge.main-indicator")}</span>
        <span>{move || t("knowledge.significance")}</span>
      </div>
      <ol
        class="md-vna-duts"
        aria-label=move || t("knowledge.common-measurement-targets")
      >
        {rows}
      </ol>
    </ModernPanel>
  }
}
