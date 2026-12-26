//! 通联路线（现代风）· 关卡状态面板：路线进度条 + 三格读数。
//!
//! 设计板 `docs/design/modern/s9/src/pages/quest.js` 的右栏第一块。进度条复用 `ui::Progress`
//! （现代风就是设计板的 40 格仪表条），三格读数用 [`ModernDataReadout`]。

use ham_web_core::rpg::RouteSummary;
use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::i18n::{t, tf};
use crate::kit_modern::{ModernDataReadout, ModernPanelBody};
use crate::ui::{Progress, TextValue};

/// 关卡状态面板。读数口径都来自 `RouteSummary`，面板里不再自己算百分比 / 满分格数。
#[component]
pub(super) fn SavePanel(summary: RouteSummary) -> impl IntoView {
  let RouteSummary {
    total,
    cleared,
    stars,
    ..
  } = summary;
  let percent = i64::from(summary.percent());
  let star_total = summary.star_total();
  view! {
    <SectionCard
      title=Signal::derive(|| t("rpg.save-panel"))
      meta=ViewFn::from(|| t("rpg.save-meta"))
    >
      <ModernPanelBody stack=true>
        <div class="flex items-baseline justify-between gap-3">
          <span class="md-label">{move || t("rpg.route-progress")}</span>
          <span class="md-mono md-sm">{format!("{cleared} / {total}")}</span>
        </div>
        <Progress
          value=Signal::stored(percent)
          label=TextValue::from(Signal::derive(|| t("rpg.route-progress")))
        />
        <div class="flex flex-wrap gap-2.5">
          <ModernDataReadout
            label=Signal::derive(|| t("rpg.readout-cleared"))
            value=cleared.to_string()
            unit=Signal::derive(|| t("rpg.unit-stage"))
          />
          <ModernDataReadout
            label=Signal::derive(|| t("rpg.readout-total"))
            value=total.to_string()
            unit=Signal::derive(|| t("rpg.unit-stage"))
          />
          <ModernDataReadout
            label=Signal::derive(|| t("rpg.readout-stars"))
            value=stars.to_string()
            unit=Signal::derive(move || tf("rpg.star-total", &[&star_total.to_string()]))
          />
        </div>
        <p class="md-muted md-sm">{move || t("rpg.save-note")}</p>
      </ModernPanelBody>
    </SectionCard>
  }
}
