use crate::components::common::{PageContainer, SectionCard};
use crate::data;
use crate::i18n::t;
use crate::kit_modern::ModernPanelBody;
use ham_web_core::related::RELATED;
use leptos::prelude::*;
use leptos_router::hooks::use_location;

/// 页面底部「相关主题」内链：按当前路由展示关联知识页，把专题串成知识网。
#[component]
pub fn RelatedTopics() -> impl IntoView {
  let location = use_location();
  view! {
    {move || {
      let path = location.pathname.get();
      RELATED
        .iter()
        .find(|(p, _)| *p == path)
        .map(|(_, items)| {
          // 标签走知识库词典：本组件挂在路由外壳里，页面自己不一定拉了词典。
          data::use_knowledge_i18n();
          let modern = crate::kit::is_modern();
          let title = Signal::derive(move || t("common.related-topics"));
          let link_class = if modern {
            "md-chip"
          } else {
            "inline-flex items-center border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground pointer-coarse:min-h-11"
          };
          let links = items
            .iter()
            .map(|&(href, label)| {
              view! {
                <a class=link_class href=href>{move || data::core_text_tracked(label)}</a>
              }
            })
            .collect_view();
          if modern {
            return view! {
              <div class="md-page md-related print-hide">
                <SectionCard title=title>
                  <ModernPanelBody class="md-chip-row">{links}</ModernPanelBody>
                </SectionCard>
              </div>
            }
            .into_any();
          }
          view! {
            <PageContainer class="pt-0 pb-10">
              <SectionCard title=title>
                <div class="flex flex-wrap gap-2 p-4">{links}</div>
              </SectionCard>
            </PageContainer>
          }
          .into_any()
        })
    }}
  }
}
