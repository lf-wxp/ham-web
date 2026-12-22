//! 分区标尺：40 / 90 格固定网格（空区斜纹 + 0），表头口径与图例 key、脚注。
//!
//! 两套网格都在 DOM 里，只按当前制式显示 / 隐藏；切换制式不重建按钮。

use leptos::prelude::*;

use super::ruler_grid::ZnRulerGrid;
use super::state::ZoneState;
use super::{ruler_foot_text, ruler_meta_text};
use crate::i18n::t;

#[component]
pub(super) fn ZnRuler(state: ZoneState) -> impl IntoView {
  view! {
    <div class="md-zn-ruler">
      <div class="md-zn-ruler-head">
        <div>
          <span class="md-zn-ruler-kicker md-mono">
            {move || t("knowledge.zn-ruler-kicker")}
          </span>
          <p class="md-zn-ruler-title">{move || t("knowledge.zn-ruler-title")}</p>
        </div>
        <div class="md-zn-ruler-key">
          <span>
            <i class="md-zn-key-swatch" aria-hidden="true"></i>
            {move || t("knowledge.zn-ruler-key-hue")}
          </span>
          <span>
            <i class="md-zn-key-empty" aria-hidden="true"></i>
            {move || t("knowledge.zn-ruler-key-empty")}
          </span>
          <span class="md-zn-ruler-meta md-mono">
            {move || ruler_meta_text(state.is_cq.get())}
          </span>
        </div>
      </div>
      <div class="md-zn-ruler-body">
        <ZnRulerGrid state=state cq=true />
        <ZnRulerGrid state=state cq=false />
      </div>
      <p class="md-zn-ruler-foot">
        {move || ruler_foot_text(state.is_cq.get())}
      </p>
    </div>
  }
}
