//! 传播预测（像素风）：保留旧版「页头 + 24 小时热力卡 + 点对点卡 + 核心概念 + 波段建议」。
//!
//! 现代风按设计板 `pg_muf` 落成 S9「传播预测台」（`modern/`），两套视图共用
//! `ham_web_core::muf` / `voacap` 的原文与本地计算。

mod heatmap_card;
mod voacap_card;

use ham_web_core::muf::{BAND_CHOICE, MUF_CONCEPTS};
use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader};
use crate::data::kt_tracked;
use crate::i18n::t;

use heatmap_card::HeatmapCard;
use voacap_card::VoacapCard;

#[component]
pub(super) fn PixelMufPage() -> impl IntoView {
  // 本页渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取（本页不是 `KnowledgePage`）。
  crate::data::use_knowledge_i18n();
  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.propagation-forecast")
        subtitle=move || t("tools.muf-luf-optimum-working")
      />

      <PageContainer>
        <HeatmapCard />

        <VoacapCard />

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("radio.key-concepts-heading")}</h2>
          <div class="grid gap-1 p-4 sm:grid-cols-2">
            {MUF_CONCEPTS
              .iter()
              .map(|&(t, d)| {
                view! {
                  <div class="flex flex-col gap-1 px-3 py-2">
                    <span class="text-sm">{move || kt_tracked(t)}</span>
                    <span class="text-sm text-muted-foreground">{move || kt_tracked(d)}</span>
                  </div>
                }
              })
              .collect_view()}
          </div>
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("tools.band-selection-advice")}</h2>
          <div class="grid gap-1 p-4 sm:grid-cols-2">
            {BAND_CHOICE
              .iter()
              .map(|&(t, d)| {
                view! {
                  <div class="flex items-baseline gap-2 px-3 py-2">
                    <span class="shrink-0 text-sm">{move || kt_tracked(t)}</span>
                    <span class="text-sm text-muted-foreground">{move || kt_tracked(d)}</span>
                  </div>
                }
              })
              .collect_view()}
          </div>
        </section>
      </PageContainer>
    </div>
  }
}
