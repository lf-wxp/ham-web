//! 通联路线（现代风）· 路线提示面板：当前停在哪一站、通关判定与题库站点数。
//!
//! 设计板 `docs/design/modern/s9/src/pages/quest.js` 的右栏第二块。站名在闭包里现取
//! （`station_name`）：切语言后整段提示跟着变；与关卡带用同一个短名。

use ham_web_core::rpg::Stage;
use leptos::prelude::*;

use super::model::station_name;
use crate::components::common::SectionCard;
use crate::i18n::{t, tf, tp};
use crate::kit_modern::ModernPanelBody;

/// 路线提示面板。`now` 是当前停在的站，`next` 是通关后解锁的站；全部通关时 `now` 为 `None`。
#[component]
pub(super) fn RoutePanel(now: Option<Stage>, next: Option<Stage>, total: usize) -> impl IntoView {
  view! {
    <SectionCard
      title=Signal::derive(|| t("rpg.route-hints"))
      meta=ViewFn::from(|| t("rpg.route-order"))
    >
      <ModernPanelBody stack=true>
        // 全部通关时没有「当前停在」，整个第一段不出（空 `<p>` 会白占一段 12px 间距）。
        {now
          .map(|now| {
            view! {
              <p class="md-muted md-sm">
                {move || {
                  next.map_or_else(
                    || tf("rpg.route-now-last", &[&station_name(&now)]),
                    |next| tf("rpg.route-now", &[&station_name(&now), &station_name(&next)]),
                  )
                }}
              </p>
            }
          })}
        <p class="md-muted md-sm">{move || t("rpg.route-note")}</p>
        <div class="md-rule"></div>
        <div class="flex items-baseline justify-between gap-3">
          <span class="md-label">{move || t("rpg.route-stations")}</span>
          <span class="md-mono md-sm">
            {move || tp("rpg.unit-stations", total, &[&total.to_string()])}
          </span>
        </div>
        <div class="flex items-baseline justify-between gap-3">
          <span class="md-label">{move || t("rpg.route-verdict")}</span>
          <span class="md-label md-route-verdict">
            {move || t("rpg.route-verdict-text")}
          </span>
        </div>
      </ModernPanelBody>
    </SectionCard>
  }
}
