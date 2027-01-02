//! 02 结果区：一次只挂一张结果卡（SOTA 命中 / POTA 命中 / 失败）或什么都不显示。
//!
//! 查询前结果区为空，不预置读数也不补 0；查询中先清旧结果，失败与命中互斥。

use leptos::prelude::*;

use super::failed_card::LookupFailedCard;
use super::park_card::LookupParkCard;
use super::summit_card::LookupSummitCard;
use crate::pages::portable::lookup::{LookupResult, PortableLookupState};

#[component]
pub(super) fn PortableLookupResult(state: PortableLookupState) -> impl IntoView {
  let result = state.result;
  let failed = state.failed;

  view! {
    <div class="md-por-results" aria-live="polite">
      {move || {
        if failed.get() {
          return view! { <LookupFailedCard /> }.into_any();
        }
        match result.get() {
          Some(LookupResult::Summit(s)) => view! { <LookupSummitCard state=state info=s /> }.into_any(),
          Some(LookupResult::Park(p)) => view! { <LookupParkCard state=state info=p /> }.into_any(),
          None => ().into_any(),
        }
      }}
    </div>
  }
}
