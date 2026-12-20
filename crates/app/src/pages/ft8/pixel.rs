//! FT8 / FT4（像素风）：保留旧版「页头 + 时隙钟 + 练习 + 概念 / 频率 / 要点三块」。
//!
//! 现代风按设计板 `pg_ft8` 落成 S9「时隙台」（`modern/`），两套视图共用
//! `ham_web_core::ft8`、`slot_clock` 与 `ft8_practice` 的静态数据与状态机。

use ham_web_core::ft8::{FT8_CONCEPTS, FT8_FREQS, FT8_TIPS};
use ham_web_core::slot_clock;
use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader};
use crate::components::ft8_practice::Ft8Practice;
use crate::components::slot_clock::SlotClock;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn PixelFt8Page() -> impl IntoView {
  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title="FT8 / FT4".to_string()
        subtitle=move || t("knowledge.weak-signal-digital-modes")
      />

      <PageContainer>
        // 时隙钟：FT8 / FT4 都按 UTC 对齐，这页是「怎么操作」的速查，最该放在最上面。
        <section class=crate::kit::card_class()>
          <div class="p-4">
            <SlotClock specs=vec![slot_clock::FT8, slot_clock::FT4] />
          </div>
        </section>

        <Ft8Practice />

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("radio.key-concepts-heading")}</h2>
          <div class="grid gap-1 p-4 sm:grid-cols-2">
            {FT8_CONCEPTS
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
          <h2 class=crate::kit::card_title_class()>{move || t("knowledge.standard-frequencies-usb")}</h2>
          <div class="grid gap-1 p-4 sm:grid-cols-2">
            {FT8_FREQS
              .iter()
              .map(|&(freq, band)| {
                view! {
                  <div class="flex items-baseline gap-2 px-3 py-2">
                    <span class="w-28 shrink-0 font-mono text-sm text-primary">{move || kt_tracked(freq)}</span>
                    <span class="text-sm text-muted-foreground">{move || kt_tracked(band)}</span>
                  </div>
                }
              })
              .collect_view()}
          </div>
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("radio.operating-tips")}</h2>
          <ul class="space-y-2 p-4">
            {FT8_TIPS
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
