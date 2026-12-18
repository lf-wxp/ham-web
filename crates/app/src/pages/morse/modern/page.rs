//! 现代风莫尔斯电码页：页头 → 台面 → 训练台 →（首帧后）码表 →（首帧后）三项听抄。

use leptos::prelude::*;

use super::aux::MorseAux;
use super::store::provide_store;
use super::studio::Studio;
use super::{MorseBench, MorseHead, MorseSheet, MorseTrainerBench};
use crate::components::common::Deferred;

#[component]
pub(crate) fn ModernMorsePage() -> impl IntoView {
  let _ = provide_store();
  let _ = Studio::provide();

  view! {
    <div class="md-root">
      <div class="md-page md-morse-page">
        <MorseHead />
        <div class="md-morse-body">
          <MorseBench />
          <MorseTrainerBench />
          <Deferred min_height="24rem">
            <MorseSheet />
          </Deferred>
          <Deferred min_height="14rem">
            <MorseAux />
          </Deferred>
        </div>
      </div>
    </div>
  }
}
