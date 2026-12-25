//! 04 波段选择建议 / BAND ADVICE：四行台账（编号 + 条件 → 波段 chip → 建议句）。
//!
//! 条件与建议逐字取自 `BAND_CHOICE`；英文小标、波段 chip 与时段色标取自 `MUF_ADVICE_META`。
//! 时段色标只做扫读，不表示本页预测结果；`<720` 两行式，`<480` 单列。

use ham_web_core::muf::{BAND_CHOICE, MUF_ADVICE_META};
use leptos::prelude::*;

use super::{advice_meta_text, translated};
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelFootStyle, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AdvicePanel() -> impl IntoView {
  let rows = (0..BAND_CHOICE.len())
    .map(|index| {
      let (cond, advice) = BAND_CHOICE[index];
      let meta = MUF_ADVICE_META[index];
      let no = format!("{:02}", index + 1);
      let bands = meta
        .bands
        .iter()
        .map(|&band| view! { <b class="md-mono">{translated(band)}</b> })
        .collect_view();
      view! {
        <li class="md-muf-adv" data-tone=meta.tone.as_str()>
          <span class="md-muf-adv-no md-mono" aria-hidden="true">{no}</span>
          <div class="md-muf-adv-main">
            <span class="md-muf-adv-cond">{translated(cond)}</span>
            <span class="md-muf-adv-en md-mono">{meta.en}</span>
          </div>
          <div class="md-muf-adv-bands">{bands}</div>
          <p>{translated(advice)}</p>
        </li>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class="md-muf-advice"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-muf-advice-title"
      aria_labelledby="md-muf-advice-title"
      title=TextValue::i18n("knowledge.muf-advice-title")
      meta=TextValue::from(Signal::derive(advice_meta_text))
    >
      <ol class="md-muf-adv-list">{rows}</ol>
      <ModernPanelFoot style=PanelFootStyle::Divided>
        {move || crate::i18n::t("knowledge.muf-advice-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
