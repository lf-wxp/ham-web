//! 常用频率（像素风）：保留旧版「页头 + 六张同构列表卡」。
//!
//! 现代风按设计板 `pg_frequencies` 落成 S9「频率台」（`modern/`），两套视图共用
//! `ham_web_core::frequencies::FREQ_GROUPS` 的 6 组 28 条频点与 1 条信标保护带脚注。

use ham_web_core::frequencies::FREQ_GROUPS;
use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader};
use crate::data;
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn PixelFrequenciesPage() -> impl IntoView {
  // 分组名 / 用途 / 脚注都是 `crates/core` 的中文正文（渲染时走 `data::kt_tracked`），
  // 本页要自己挂一次词典拉取，否则以英文 / 西语直接打开本页时这些文案停在中文。
  data::use_knowledge_i18n();

  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.common-frequencies")
        subtitle=move || t("knowledge.distress-and-emergency-beacons")
      />

      <PageContainer>
        {FREQ_GROUPS
          .iter()
          .map(|g| {
            view! {
              <section class=crate::kit::card_class()>
                <h2 class=crate::kit::card_title_class()>{move || data::kt_tracked(g.category)}</h2>
                <div class="grid grid-cols-1 gap-2 p-4 sm:grid-cols-2">
                  {g
                    .freqs
                    .iter()
                    .map(|&(freq, usage)| {
                      view! {
                        <div class="flex items-baseline gap-2 px-2 py-1.5">
                          <span class="w-36 shrink-0 font-mono text-sm text-primary">{move || kt_tracked(freq)}</span>
                          <span class="text-sm text-muted-foreground">
                            {move || data::kt_tracked(usage)}
                          </span>
                        </div>
                      }
                    })
                    .collect_view()}
                </div>
                {g
                  .note
                  .map(|note| {
                    view! {
                      <p class="border-t px-4 py-2 text-xs text-muted-foreground">
                        {move || data::kt_tracked(note)}
                      </p>
                    }
                  })}
              </section>
            }
          })
          .collect_view()}
      </PageContainer>
    </div>
  }
}
