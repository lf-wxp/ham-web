//! 一张传播卡：编号 / 英文小标 / 术语 / 原文，底部按元数据挂模式 tag 或频点牌。
//!
//! 模式名与频点只复述原文词与数字，不改写；卡片没有 hover 与详情入口。

use ham_web_core::qrp::{QRP_CONCEPT_META, QRP_CONCEPTS};
use leptos::prelude::*;

use super::spot_plate::QrpSpotPlate;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn QrpPropCard(index: usize) -> impl IntoView {
  let meta = QRP_CONCEPT_META[index];
  let (name, text) = QRP_CONCEPTS[index];
  let key = meta.key;
  let no = meta.no;
  let en = meta.en;

  let modes = (!meta.modes.is_empty()).then(|| {
    let chips = meta
      .modes
      .iter()
      .map(|&mode| view! { <span class="md-qrp-mode md-mono" role="listitem">{mode}</span> })
      .collect_view();
    view! {
      <div
        class="md-qrp-modes"
        role="list"
        aria-label=Signal::derive(move || t("knowledge.qrp-modes-aria"))
      >
        {chips}
      </div>
    }
  });

  let spots = (!meta.spots.is_empty()).then(|| {
    let plates = meta
      .spots
      .iter()
      .map(|&(band, freq)| view! { <QrpSpotPlate band=band freq=freq /> })
      .collect_view();
    view! {
      <div
        class="md-qrp-plates"
        role="list"
        aria-label=Signal::derive(move || t("knowledge.qrp-spots-aria"))
      >
        {plates}
      </div>
    }
  });

  view! {
    <article class="md-qrp-prop-card" data-key=key>
      <div class="md-qrp-prop-head">
        <span class="md-qrp-prop-no md-mono">{no}</span>
        <span class="md-qrp-prop-en md-mono">{en}</span>
      </div>
      <h4>{move || kt_tracked(name)}</h4>
      <p>{move || kt_tracked(text)}</p>
      {modes}
      {spots}
    </article>
  }
}
