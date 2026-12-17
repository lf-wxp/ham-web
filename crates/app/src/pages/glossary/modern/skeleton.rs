//! 术语表加载骨架：页头 + 检索条轮廓 + 左栏 + 词条册占位，避免数据落地时高度跳动。

use leptos::prelude::*;

use crate::components::common::Skeleton;
use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::ui::TextValue;

#[component]
pub(super) fn ModernGlossarySkeleton() -> impl IntoView {
  let badge = ViewFn::from(|| view! { <Skeleton class="h-3 w-64 max-w-full" /> });
  let actions = ViewFn::from(|| {
    view! {
      <div class="md-gloss-head-side">
        <Skeleton class="h-6 w-24" />
        <Skeleton class="h-6 w-20" />
      </div>
    }
  });
  view! {
    <div class="md-root">
      <div class="md-page md-gloss-page">
        <ModernPageHead
          kicker=TextValue::i18n("knowledge.glossary-kicker")
          title=Signal::derive(move || t("shell.glossary"))
          subtitle=Signal::derive(move || t("knowledge.common-ham-terms-english"))
          badge=badge
          actions=actions
        >
          <p class="md-gloss-scope-line">
            <Skeleton class="h-3 w-80 max-w-full" />
          </p>
        </ModernPageHead>
        <span class="sr-only" role="status">{move || t("knowledge.loading-glossary")}</span>

        <div class="md-panel md-gloss-query" aria-hidden="true">
          <div class="md-gloss-query-top">
            <div class="md-gloss-search">
              <Skeleton class="h-10 w-full" />
            </div>
            <Skeleton class="h-[30px] w-24" />
          </div>
        </div>

        <div class="md-gloss-grid">
          <div class="md-gloss-rail" aria-hidden="true">
            <div class="md-panel md-gloss-rail-panel">
              <div class="md-panel-head">
                <Skeleton class="h-4 w-28" />
              </div>
              <div class="md-gloss-rail-body">
                {(0..10)
                  .map(|_| view! { <Skeleton class="mb-1 h-7 w-full" /> })
                  .collect_view()}
              </div>
            </div>
          </div>

          <div class="md-panel md-gloss-list-panel" aria-hidden="true">
            <div class="md-panel-head">
              <Skeleton class="h-4 w-36" />
            </div>
            <div class="md-gloss-result">
              <Skeleton class="h-4 w-24" />
            </div>
            {(0..6)
              .map(|_| {
                view! {
                  <div class="md-gloss-skel-row">
                    <Skeleton class="h-4 w-6" />
                    <div class="md-gloss-main">
                      <Skeleton class="h-5 w-40" />
                      <Skeleton class="mt-2 h-4 w-full" />
                      <Skeleton class="mt-2 h-4 w-4/5" />
                    </div>
                  </div>
                }
              })
              .collect_view()}
          </div>
        </div>
      </div>
    </div>
  }
}
