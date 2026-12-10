//! 现代风的加载骨架：查询条 + 三组行 + 两张练习面板的轮廓。
//!
//! 只铺轮廓、不逐行闪动；数据到达后一次性替换（`role="status"` 的 sr-only 文案说明正在加载）。
//! 行高按真实词条行估：术语一行 + 英文一行、释义两行，避免骨架换成真内容时整页跳一下。

use leptos::prelude::*;

use crate::components::common::Skeleton;
use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::ui::TextValue;

/// 简语速查（现代风）加载骨架。
#[component]
pub(in crate::pages::qcode) fn ModernQCodeSkeleton() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page">
        <ModernPageHead
          kicker=TextValue::i18n("knowledge.qcode-kicker")
          title=Signal::derive(move || t("shell.q-codes-title"))
          subtitle=Signal::derive(move || t("knowledge.q-codes-cw-abbreviations"))
        />
        <span class="sr-only" role="status">{move || t("knowledge.loading-abbreviations")}</span>

        <div class="md-qcode">
          <div class="md-panel md-panel-flush md-qcode-query" aria-hidden="true">
            <div class="md-qcode-query-top">
              <div class="md-qcode-search">
                <Skeleton class="h-10 w-full" />
              </div>
              <div class="md-qcode-scope">
                <Skeleton class="h-[30px] w-20" />
                <Skeleton class="h-[30px] w-20" />
              </div>
              <div class="md-qcode-hit">
                <Skeleton class="h-5 w-28" />
              </div>
            </div>
            <div class="md-qcode-query-bottom">
              <Skeleton class="h-[30px] w-20" />
              <Skeleton class="h-[30px] w-20" />
              <Skeleton class="h-[30px] w-20" />
              <Skeleton class="h-[30px] w-16" />
            </div>
          </div>

          <div class="md-qcode-grid">
            <div class="md-qcode-dict">
              {(0..3)
                .map(|_| {
                  view! {
                    <div class="md-panel md-panel-flush md-qcode-group-panel">
                      <div class="md-qcode-group-head">
                        <Skeleton class="mt-1 h-3 w-6" />
                        <div class="md-qcode-group-title">
                          <Skeleton class="h-4 w-24" />
                          <Skeleton class="mt-2 h-3 w-48" />
                        </div>
                        <Skeleton class="ml-auto h-4 w-10" />
                      </div>
                      {(0..4)
                        .map(|_| {
                          view! {
                            <div class="md-qcode-row">
                              <div>
                                <Skeleton class="h-4 w-14" />
                                <Skeleton class="mt-2 h-3 w-20" />
                              </div>
                              <div>
                                <Skeleton class="h-3 w-full" />
                                <Skeleton class="mt-2 h-3 w-4/5" />
                              </div>
                            </div>
                          }
                        })
                        .collect_view()}
                    </div>
                  }
                })
                .collect_view()}
            </div>

            <div class="md-qcode-rail">
              {(0..2)
                .map(|_| {
                  view! {
                    <div class="md-panel md-panel-flush md-drill">
                      <div class="md-drill-body">
                        <div class="md-drill-head">
                          <Skeleton class="h-3 w-28" />
                          <Skeleton class="h-3 w-16" />
                        </div>
                        <Skeleton class="h-24 w-full" />
                        <Skeleton class="h-10 w-full" />
                        <Skeleton class="h-10 w-full" />
                        <Skeleton class="h-10 w-full" />
                        <Skeleton class="h-8 w-24" />
                      </div>
                    </div>
                  }
                })
                .collect_view()}
            </div>
          </div>
        </div>
      </div>
    </div>
  }
}
