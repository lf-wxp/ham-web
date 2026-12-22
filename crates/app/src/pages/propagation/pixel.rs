//! 传播与电离层（像素风）：保留旧版「页头 + 四张同构列表卡」。
//!
//! 现代风按设计板 `pg_propagation` 落成 S9「电离层剖面台」（`modern/`），两套视图共用
//! `ham_web_core::propagation::{LAYERS, PROPAGATION_MODES, CONCEPTS, LOW_BAND_TIPS}` 原文。

use ham_web_core::propagation::{CONCEPTS, LAYERS, LOW_BAND_TIPS, PROPAGATION_MODES};
use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader};
use crate::data::{self, kt_tracked};
use crate::i18n::t;

#[component]
pub(super) fn PixelPropagationPage() -> impl IntoView {
  // 本页渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取。
  data::use_knowledge_i18n();
  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.propagation")
        subtitle=move || t("radio.ionospheric-layers-propagation-modes")
      />

      <PageContainer>
        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("radio.ionospheric-layers")}</h2>
          <div class="divide-y">
            {LAYERS
              .iter()
              .map(|&(name, range, desc)| {
                view! {
                  <div class="grid gap-1 px-4 py-3 sm:grid-cols-[8rem_10rem_1fr]">
                    <div>{move || kt_tracked(name)}</div>
                    <div class="font-mono text-xs text-muted-foreground">{move || kt_tracked(range)}</div>
                    <div class="text-sm text-muted-foreground">{move || kt_tracked(desc)}</div>
                  </div>
                }
              })
              .collect_view()}
          </div>
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("radio.main-propagation-modes")}</h2>
          <dl class="divide-y">
            {PROPAGATION_MODES
              .iter()
              .map(|&(k, v)| {
                view! {
                  <div class="grid gap-1 px-4 py-3 sm:grid-cols-[10rem_1fr]">
                    <dt>{move || kt_tracked(k)}</dt>
                    <dd class="text-sm text-muted-foreground">{move || kt_tracked(v)}</dd>
                  </div>
                }
              })
              .collect_view()}
          </dl>
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("radio.key-concepts")}</h2>
          <dl class="divide-y">
            {CONCEPTS
              .iter()
              .map(|&(k, v)| {
                view! {
                  <div class="grid gap-1 px-4 py-3 sm:grid-cols-[12rem_1fr]">
                    <dt>{move || kt_tracked(k)}</dt>
                    <dd class="text-sm text-muted-foreground">{move || kt_tracked(v)}</dd>
                  </div>
                }
              })
              .collect_view()}
          </dl>
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("radio.lf-160-m-80")}</h2>
          <ul class="space-y-2 p-4">
            {LOW_BAND_TIPS
              .iter()
              .map(|tip| {
                view! {
                  <li class="flex gap-2 text-sm text-muted-foreground">
                    <span class="mt-0.5 shrink-0 text-primary">"•"</span>
                    <span>{move || kt_tracked(tip)}</span>
                  </li>
                }
              })
              .collect_view()}
          </ul>
        </section>
      </PageContainer>
    </div>
  }
}
