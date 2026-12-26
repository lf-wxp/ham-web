//! DXCC 稀有度进度：已通联实体 / 网格 / 近 `KEEP_DAYS` 天学习时长（每日记录只保留这么久）。

use ham_web_core::study_plan::KEEP_DAYS;
use leptos::prelude::*;

use super::model::Summary;
use crate::components::common::SectionCard;
use crate::i18n::{t, tf};
use crate::kit_modern::ModernPanelBody;
use crate::ui::{ButtonLink, Progress, Size, Variant};

/// DXCC 面板。
#[component]
pub(super) fn DxccPanel(summary: Summary) -> impl IntoView {
  let pct = if summary.dxcc_total == 0 {
    0
  } else {
    ((summary.dxcc_done as f64 / summary.dxcc_total as f64) * 100.0).round() as i64
  };
  view! {
    <SectionCard
      title=Signal::derive(move || t("learning.dxcc-rarity-progress"))
      meta=ViewFn::from(move || t("progress.dxcc-kicker"))
    >
      <ModernPanelBody stack=true class="gap-2.5">
        <div class="flex items-center justify-between gap-2">
          <span class="md-muted md-sm">{move || t("learning.worked-incl-auto-detected")}</span>
          <span class="md-mono md-sm">{format!("{} / {}", summary.dxcc_done, summary.dxcc_total)}</span>
        </div>
        <Progress
          value=pct
          label=Signal::derive(move || t("learning.dxcc-rarity-progress"))
        />
        <div class="flex flex-wrap gap-2">
          <div class="md-readout md-readout-inline flex items-baseline gap-2">
            <span class="md-label">{move || t("learning.grids-worked")}</span>
            <span class="md-mono">{summary.grid_count}</span>
          </div>
          <div class="md-readout md-readout-inline flex items-baseline gap-2">
            <span class="md-label">{move || tf("learning.total-study-min", &[&KEEP_DAYS.to_string()])}</span>
            <span class="md-mono">{summary.total_minutes}</span>
          </div>
        </div>
        <div class="flex flex-wrap gap-2">
          <ButtonLink
            href="/most-wanted"
            variant=Variant::Outline
            size=Size::Sm
            class=crate::kit::btn_wrap_class()
          >
            {move || t("learning.go-to-dxcc-rarity")}
          </ButtonLink>
          <ButtonLink
            href="/log#awards"
            variant=Variant::Ghost
            size=Size::Sm
            class=crate::kit::btn_wrap_class()
          >
            {move || t("learning.dxcc-waz-wac-vucc")}
          </ButtonLink>
        </div>
      </ModernPanelBody>
    </SectionCard>
  }
}
