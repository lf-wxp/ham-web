//! 右栏工具条：当前专题 + 本页干扰数 + 「到期优先」说明 + 主 CTA。
//!
//! CTA 与筛选同屏：可见文案不变（「排查到期干扰」），`aria-label` 补上作用范围，
//! 读屏用户不必再猜它会不会带当前专题。整条在 ≥720 吸顶（`StickyPanel` 是唯一来源），
//! 窄屏取消吸顶由 `13-dex.css` 的层外规则负责。

use leptos::prelude::*;

use crate::components::common::StickyPanel;
use crate::i18n::{t, tf, tp};
use crate::ui::{ButtonLink, Size, Variant};
use crate::util::encode_uri_component;

use super::super::bestiary_state::BestiaryState;

/// 档案工具条。
#[component]
pub(super) fn ArchiveToolbar(state: BestiaryState) -> impl IntoView {
  let revenge_href = Signal::derive({
    let state = state.clone();
    move || {
      let topic = state.filter.get();
      if topic.is_empty() {
        "/battle?mode=revenge".to_owned()
      } else {
        format!(
          "/battle?mode=revenge&topic={}",
          encode_uri_component(&topic)
        )
      }
    }
  });
  // 当前专题名与命中条数：与列表同源（`filter`），不维护第二份状态。
  let scope = Signal::derive({
    let state = state.clone();
    move || state.filter_label(&state.filter.get())
  });
  let matches = state.total;
  let cta_label = Signal::derive(move || tf("rpg.dex-revenge-scope", &[&scope.get()]));

  view! {
    <StickyPanel class="md-dex-dock">
      <section class="md-panel md-panel-flush">
        <div class="md-dex-toolbar">
          <div class="md-dex-toolbar-main">
            <span class="md-label">{move || t("rpg.dex-current-topic")}</span>
            <span class="md-dex-toolbar-topic">{move || scope.get()}</span>
            <span class="md-dex-toolbar-count">
              {move || format!("· {}", tp("rpg.monsters-count", matches.get(), &[&matches.get().to_string()]))}
            </span>
            <span class="md-dex-due-first">{move || t("rpg.dex-due-first")}</span>
          </div>
          <ButtonLink
            href=revenge_href
            variant=Variant::Default
            size=Size::Default
            arrow=true
            aria_label=cta_label
          >
            {move || t("rpg.revenge-all")}
          </ButtonLink>
        </div>
      </section>
    </StickyPanel>
  }
}
