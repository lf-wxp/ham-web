//! 03 预测与监测：四张判据卡 + 一条判读链（太阳风速度 → Bz → Kp 指数 → 极光预报）。
//!
//! 判读链按 `AU_CHAIN` 的原文上下游关系重排；只服务扫读，不是预报模型。
//! `<480` 判读链变两列、箭头隐藏。

use ham_web_core::aurora::{AU_CHAIN, AU_FORECAST_META, AURORA_FORECAST};
use leptos::prelude::*;

use super::forecast_card::AuForecastCard;
use super::translated;
use super::{chain_aria_text, forecast_meta_text};
use crate::i18n::t;
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag};
use crate::ui::TextValue;

#[component]
pub(super) fn AuForecastPanel() -> impl IntoView {
  let cards = (0..AURORA_FORECAST.len())
    .map(|index| view! { <AuForecastCard index=index /> })
    .collect_view();

  let mut chain: Vec<AnyView> = Vec::with_capacity(AU_CHAIN.len() * 2 - 1);
  for (pos, node) in AU_CHAIN.iter().enumerate() {
    if pos > 0 {
      chain.push(view! { <li class="md-au-chain-arrow" aria-hidden="true">"→"</li> }.into_any());
    }
    let meta = AU_FORECAST_META[node.index];
    let name = meta.chain_name;
    let role = node.role;
    chain.push(
      view! {
        <li>
          <b>{translated(name)}</b>
          <i>{translated(role)}</i>
        </li>
      }
      .into_any(),
    );
  }

  view! {
    <ModernPanel
      class="md-au-forecast"
      title_tag=PanelTitleTag::H2
      flush=true
      title_id="md-au-forecast-title"
      aria_labelledby="md-au-forecast-title"
      title=TextValue::i18n("knowledge.au-forecast-title")
      meta=TextValue::from(Signal::derive(forecast_meta_text))
    >
      <div class="md-au-fc-grid">{cards}</div>
      <ol class="md-au-chain" aria-label=chain_aria_text>{chain}</ol>
      <ModernPanelFoot class="md-au-panel-foot">
        {move || t("knowledge.au-forecast-foot")}
      </ModernPanelFoot>
    </ModernPanel>
  }
}
