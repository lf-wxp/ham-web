//! 薄弱分类 TOP 3：正确率升序的百分比量条行。

use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::i18n::t;
use crate::kit_modern::{MeterRow, ModernMeterRows, ModernPanelBody};

/// 薄弱分类面板。
#[component]
pub(super) fn WeakPanel(#[prop(into)] rows: Signal<Vec<MeterRow>>) -> impl IntoView {
  let empty = Memo::new(move |_| rows.with(Vec::is_empty));
  view! {
    <SectionCard
      title=Signal::derive(move || t("progress.weak-top"))
      meta=ViewFn::from(move || t("progress.weak-top-kicker"))
    >
      <ModernPanelBody stack=true class="gap-2.5">
        {move || {
          if empty.get() {
            view! {
              <p class="md-muted md-sm">{move || t("learning.after-practice-or-a")}</p>
            }
              .into_any()
          } else {
            view! { <ModernMeterRows rows=rows /> }.into_any()
          }
        }}
        <p class="md-muted md-sm">{move || t("learning.sorted-by-accuracy-ascending")}</p>
      </ModernPanelBody>
    </SectionCard>
  }
}
