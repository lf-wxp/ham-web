use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader, Skeleton};
use crate::data;
use crate::util::set_title;

use super::modern::{ModernQCodePage, ModernQCodeSkeleton};
use super::qcode_view::QCodeView;
use crate::i18n::t;

/// 简语速查页面：加载词条数据后按风格交给现代 / 像素两套视图。
#[component]
pub fn QCodePage() -> impl IntoView {
  set_title("shell.q-codes-title");
  // 本页渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取（本页不是 `KnowledgePage`）。
  crate::data::use_knowledge_i18n();
  let glossary = LocalResource::new(data::load_glossary);
  // 风格在挂载时定一次：组件体里不订阅风格信号（`is_modern_at_mount`），两个分支共用。
  let modern = crate::kit::is_modern_at_mount();
  move || match (glossary.get(), modern) {
    (Some(g), true) => view! { <ModernQCodePage entries=g.entries() /> }.into_any(),
    (Some(g), false) => view! { <QCodeView entries=g.entries() /> }.into_any(),
    (None, true) => view! { <ModernQCodeSkeleton /> }.into_any(),
    // 首屏数据未到时铺骨架行（页头先行、列表轮廓占位），避免 spinner 消失瞬间的高度跳变。
    (None, false) => view! {
      <PageHeader
        title=move || t("shell.q-codes-title")
        subtitle=move || t("knowledge.q-codes-cw-abbreviations")
      />
      <PageContainer>
        <span class="sr-only" role="status">{move || t("knowledge.loading-abbreviations")}</span>
        {(0..6)
          .map(|_| {
            view! {
              <div class=crate::kit::card_pad_class()>
                <Skeleton class="h-3 w-24" />
                <Skeleton class="mt-3 h-4 w-3/4" />
              </div>
            }
          })
          .collect_view()}
      </PageContainer>
    }
    .into_any(),
  }
}
