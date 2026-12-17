//! 呼号前缀（像素风）：保留原卡片布局与分区小测。
//!
//! 现代风在 `modern/` 按设计板 `pg_prefixes` 落成「大洲索引 + 前缀登记册 + 分区测验」；
//! 两套皮肤共用 `PREFIX_GROUPS` / `CALL_AREAS` 与界面词条。

use ham_web_core::prefixes::PREFIX_GROUPS;
use leptos::prelude::*;

use super::call_area_quiz::CallAreaQuiz;
use crate::components::common::{PageContainer, PageHeader};
use crate::data;
use crate::i18n::{t, tf};

#[component]
pub(super) fn PixelPrefixes() -> impl IntoView {
  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.callsign-prefixes")
        subtitle=move || t("radio.itu-allocations-and-call-area-quiz")
      />

      <PageContainer>
        <section class=crate::kit::card_class_with("p-4 text-sm text-muted-foreground")>
          {move || t("radio.callsign-structure-lives-on")}
          <a
            href="/callsign"
            class="ml-1 text-primary"
          >
            {move || t("tools.callsign-knowledge")}
          </a>
        </section>

        <CallAreaQuiz />

        {PREFIX_GROUPS
          .iter()
          .map(|g| {
            let region = g.region;
            view! {
              <section class=crate::kit::card_class()>
                <h2 class=crate::kit::card_title_class()>
                  {move || data::kt_tracked(region)}
                  <span class="ml-2 text-xs font-normal text-muted-foreground">
                    {move || tf("log.entry", &[&g.prefixes.len().to_string()])}
                  </span>
                </h2>
                <div class="grid grid-cols-1 gap-2 p-4 sm:grid-cols-2 lg:grid-cols-3">
                  {g
                    .prefixes
                    .iter()
                    .map(|p| {
                      let entity = p.entity;
                      view! {
                        <div class="flex items-baseline gap-2 px-2 py-1.5">
                          <span class="w-32 shrink-0 font-mono text-sm text-primary">{p.prefix}</span>
                          <span class="text-sm text-muted-foreground">{move || data::kt_tracked(entity)}</span>
                        </div>
                      }
                    })
                    .collect_view()}
                </div>
              </section>
            }
          })
          .collect_view()}
      </PageContainer>
    </div>
  }
}
