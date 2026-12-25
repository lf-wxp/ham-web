//! 三种形态面板：3 张 16:9 形态屏卡（ATV / SSTV / DATV）+ 派生说明脚注。
//!
//! 术语与说明逐字照录 `ham_web_core::atv::ATV_CONCEPTS[0..3]`（经知识库词典）；
//! 编号、形态标签与屏内示意只做呈现，不新增数据字段。

use leptos::prelude::*;

use super::form_card::FormCard;
use super::{ATV_FORMS, forms_meta_text};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn FormsPanel() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(forms_meta_text));

  view! {
    <ModernPanel
      class="md-atv-forms"
      title_tag=PanelTitleTag::H2
      flush=true
      title=TextValue::i18n("knowledge.atv-forms-panel")
      meta=meta
    >
      <div class="md-atv-forms-grid">
        {ATV_FORMS
          .iter()
          .enumerate()
          .map(|(index, form)| view! { <FormCard index=index form=form /> })
          .collect_view()}
      </div>
      <ModernPanelFoot>{move || t("knowledge.atv-forms-foot")}</ModernPanelFoot>
    </ModernPanel>
  }
}
