//! 03 逐波段正册面板：4 个阅读分组（组内保持 core 顺序）+ 构成轨 + 33 条子段。

use ham_web_core::bandplan::BAND_GROUPS;
use leptos::prelude::*;

use super::band_group::BandGroup;
use super::{register_intro_text, register_meta_text};
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn RegisterPanel() -> impl IntoView {
  let groups = (0..BAND_GROUPS.len())
    .map(|index| view! { <BandGroup index=index /> })
    .collect_view();

  view! {
    <ModernPanel
      class="md-bp-register"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-bp-register-title"
      aria_labelledby="md-bp-register-title"
      id="md-bp-register"
      title=TextValue::i18n("knowledge.bp-register-title")
      meta=TextValue::from(Signal::derive(register_meta_text))
    >
      <p class="md-bp-intro">{move || register_intro_text()}</p>
      <div class="md-bp-groups">{groups}</div>
    </ModernPanel>
  }
}
