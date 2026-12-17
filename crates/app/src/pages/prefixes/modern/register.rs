//! 前缀登记册：一块面板装下 6 个大洲组（83 条前缀-实体行）与册尾合计。

use ham_web_core::prefixes::PREFIX_GROUPS;
use leptos::prelude::*;

use super::region::PrefixRegion;
use super::{register_end_text, register_meta_text};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn PrefixRegister() -> impl IntoView {
  let meta = TextValue::from(Signal::derive(register_meta_text));

  view! {
    <ModernPanel
      class="md-pfx-register"
      title_tag=PanelTitleTag::P
      flush=true
      title=TextValue::i18n("exam.prefixes-register-panel")
      meta=meta
    >
      {PREFIX_GROUPS
        .iter()
        .enumerate()
        .map(|(index, group)| view! { <PrefixRegion index=index group=*group /> })
        .collect_view()}
      <div class="md-pfx-end" aria-hidden="true">
        <span>{move || register_end_text()}</span>
      </div>
    </ModernPanel>
  }
}
