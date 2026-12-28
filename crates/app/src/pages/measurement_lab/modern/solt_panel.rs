//! 02 校准台：说明 + S-O-L-T 四枚 Chip 轨道 + 标准件卡 / 整段说明与步进控制。
//!
//! 页内第二段本地交互：当前步只在本组件内存里循环（4 步，点「下一步」从 04 回到 01），
//! 不写进度存档、不发请求。轨道走共享 `ChipGroup` / `Chip`（`role="radiogroup"` 互斥选择），
//! 选中态沿用共享的蓝色语义；设计板的 `aria-current="step"` 静态轨道在这里由
//! `aria-checked` 表达。

use ham_web_core::meters::{SOLT_STEP_META, SOLT_STEPS};
use leptos::prelude::*;

use super::labels::solt_meta_text;
use super::solt_standard::MlabSoltStandard;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::{Chip, ChipGroup, TextValue};

#[component]
pub(super) fn MlabSoltPanel() -> impl IntoView {
  let solt_step = RwSignal::new(0usize);
  let total = SOLT_STEPS.len();

  view! {
    <ModernPanel
      class="md-mlab-solt-panel"
      title_tag=PanelTitleTag::H2
      title_id="md-mlab-solt-title"
      aria_labelledby="md-mlab-solt-title"
      id="md-mlab-solt"
      title=TextValue::i18n("knowledge.mlab-solt-title")
      meta=TextValue::from(Signal::derive(move || solt_meta_text(solt_step.get())))
    >
      <p class="md-mlab-panel-intro">{move || t("measurement.solt-hint")}</p>
      <ChipGroup
        class="md-mlab-solt-rail"
        value=Signal::derive(move || solt_step.get().to_string())
        on_change=Callback::new(move |v: String| {
          if let Ok(index) = v.parse::<usize>() {
            solt_step.set(index.min(total.saturating_sub(1)));
          }
        })
        aria_label=TextValue::i18n("knowledge.mlab-solt-rail-aria")
      >
        {SOLT_STEPS
          .iter()
          .enumerate()
          .map(|(index, (title, _))| {
            let title = *title;
            let letter = SOLT_STEP_META.get(index).map_or("", |meta| meta.letter);
            view! {
              <Chip value=index.to_string()>
                <b class="md-mono">{letter}</b>
                <span>{move || kt_tracked(title)}</span>
              </Chip>
            }
          })
          .collect_view()}
      </ChipGroup>
      <MlabSoltStandard step=solt_step />
    </ModernPanel>
  }
}
