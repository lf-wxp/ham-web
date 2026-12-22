//! 分区台工具条：制式分段、呼号 / 实体搜索、定位与清除、已定位徽标、内联错误与计数 foot。
//!
//! 制式按钮用 `ui::Button` 的 `aria-pressed` 组；输入走 `ui::Input`（`type=search`，
//! 组字期间不触发回调），错误句走 `role=alert` 并同步 `aria-invalid`，输入即清除错误。

use ham_web_core::dxcc;
use ham_web_core::zone::{CQ_ZONE_MAX, ITU_ZONE_MAX};
use leptos::prelude::*;

use super::state::ZoneState;
use super::{foot_counts_text, mode_label, shapes_or_entities_text, zone_tag};
use crate::data::kt_tracked;
use crate::i18n::{t, tf};
use crate::kit_modern::{MIcon, ModernIcon};
use crate::ui::{Button, Input, InputType, Size, Variant};

#[component]
pub(super) fn ZnTools(state: ZoneState) -> impl IntoView {
  let is_cq = state.is_cq;
  let invalid = Signal::derive(move || state.failed_query.with(Option::is_some));
  let search_icon = ViewFn::from(|| view! { <ModernIcon kind=MIcon::Search /> });
  let count_text = move || shapes_or_entities_text(state.shape_stats.get(), foot_counts_text);
  let cq_pressed = Signal::derive(move || is_cq.get());
  let itu_pressed = Signal::derive(move || !is_cq.get());

  view! {
    <div class="md-zn-tools">
      <div
        class="md-zn-mode"
        role="group"
        aria-label=move || t("knowledge.zn-mode-aria")
      >
        <Button
          variant=Variant::Ghost
          size=Size::Xs
          class="md-zn-mode-btn"
          aria_pressed=cq_pressed
          on_click=Callback::new(move |_| state.set_mode.run(true))
        >
          <span class="md-zn-mode-name">{move || mode_label(true)}</span>
          <span class="md-zn-mode-count md-mono">{CQ_ZONE_MAX}</span>
        </Button>
        <Button
          variant=Variant::Ghost
          size=Size::Xs
          class="md-zn-mode-btn"
          aria_pressed=itu_pressed
          on_click=Callback::new(move |_| state.set_mode.run(false))
        >
          <span class="md-zn-mode-name">{move || mode_label(false)}</span>
          <span class="md-zn-mode-count md-mono">{ITU_ZONE_MAX}</span>
        </Button>
      </div>

      <Input
        id="md-zn-q"
        kind=InputType::Search
        value=state.query
        on_change=state.set_query
        on_enter=state.locate
        class="md-input-sm"
        wrapper_class="md-zn-search"
        placeholder=Signal::derive(move || t("radio.callsign-or-entity-placeholder"))
        aria_label=Signal::derive(move || t("radio.callsign-or-entity-name"))
        aria_describedby="md-zn-hint"
        invalid=invalid
        autocomplete="off"
        spellcheck="false"
        prefix=search_icon
      />

      <Button
        variant=Variant::Default
        size=Size::Xs
        class="md-zn-locate"
        on_click=state.locate
      >
        {move || t("log.locate")}
      </Button>
      <Button
        variant=Variant::Ghost
        size=Size::Xs
        class="md-zn-clear"
        on_click=state.clear
      >
        {move || t("exam.clear")}
      </Button>

      {move || {
        state
          .hit
          .get()
          .and_then(dxcc::entity_by_dxcc)
          .map(|entity| {
            let cq = state.is_cq.get();
            let zone = if cq { entity.cq } else { entity.itu };
            view! {
              <span class="md-zn-hit">
                <ModernIcon kind=MIcon::CircleDot />
                <span>{tf("knowledge.zn-located", &[&kt_tracked(entity.name)])}</span>
                {" "}
                <b class="md-mono">{zone_tag(cq, zone)}</b>
              </span>
            }
          })
      }}
    </div>
    <div class="md-zn-tools-foot">
      <p
        id="md-zn-hint"
        class=move || if invalid.get() { "md-zn-error" } else { "md-zn-hint" }
        role=move || invalid.get().then_some("alert")
      >
        {move || {
          state.failed_query.with(|query| match query.as_deref() {
            None => t("knowledge.zn-search-hint"),
            Some("") => t("knowledge.zn-error-empty"),
            Some(q) => tf("knowledge.zn-error-not-found", &[q]),
          })
        }}
      </p>
      <span class="md-zn-tool-count md-mono">{count_text}</span>
    </div>
  }
}
