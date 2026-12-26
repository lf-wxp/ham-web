//! 02 尺寸同源面板：说明 + 公式台 + 两张 λ 卡。

use leptos::prelude::*;

use super::eq_card::AdEqCard;
use super::labels::origin_meta_text;
use super::lambda_card::{AdLambdaCard, LambdaKind};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AdOriginPanel() -> impl IntoView {
  view! {
    <ModernPanel
      class="md-ad-origin"
      title_tag=PanelTitleTag::H2
      title_id="md-ad-origin-title"
      aria_labelledby="md-ad-origin-title"
      id="md-ad-origin"
      title=TextValue::i18n("knowledge.ad-origin-title")
      meta=TextValue::from(Signal::derive(origin_meta_text))
    >
      <p class="md-ad-intro">{move || t("knowledge.ad-origin-intro")}</p>
      <div class="md-ad-origin-body">
        <AdEqCard />
        <div class="md-ad-lambdas">
          <AdLambdaCard kind=LambdaKind::JPole />
          <AdLambdaCard kind=LambdaKind::Yagi />
        </div>
      </div>
    </ModernPanel>
  }
}
