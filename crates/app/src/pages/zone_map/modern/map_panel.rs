//! 地图面板：按边界二进制的加载状态显示占位 / 失败重试 / 地图本体，下方常驻近似性说明。
//!
//! 加载失败时不画假边界，右侧读数栏、工具条与标尺仍然可用（实体表来自 core 常量）。

use leptos::prelude::*;

use super::map_canvas::ZnMapCanvas;
use super::state::ZoneState;
use crate::data::{self, LoadState};
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernIcon};
use crate::ui::{Button, Size, Variant};

#[component]
pub(super) fn ZnMapPanel(state: ZoneState) -> impl IntoView {
  let shapes = data::ready_signal(state.load_state);

  view! {
    <div class="md-zn-map-panel">
      {move || match state.load_state.get() {
        LoadState::Loading => {
          view! {
            <div class="md-zn-map md-zn-map--state" role="status" aria-busy="true">
              <ModernIcon kind=MIcon::Loader class="md-zn-map-state-ico animate-spin" />
              <span>{move || t("radio.loading-map-data")}</span>
            </div>
          }
          .into_any()
        }
        LoadState::Failed => {
          view! {
            <div class="md-zn-map md-zn-map--state md-zn-map--failed" role="alert">
              <p>{move || t("knowledge.zn-map-failed")}</p>
              <Button
                variant=Variant::Outline
                size=Size::Sm
                on_click=state.retry
              >
                {move || t("exam.retry")}
              </Button>
            </div>
          }
          .into_any()
        }
        LoadState::Ready(_) => {
          view! { <ZnMapCanvas state=state shapes=shapes /> }.into_any()
        }
      }}
      <p class="md-zn-map-caption">
        <ModernIcon kind=MIcon::Info class="md-zn-map-caption-ico" />
        <span>{move || t("radio.coloured-by-primary-zone")}</span>
      </p>
    </div>
  }
}
