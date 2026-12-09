//! 按 `TOOL_NAV` 的 id 渲染一个计算器小节。
//!
//! 工具页原先在 `view!` 里把 66 个 `<ToolSection>` 逐个写死一遍；现在索引要按功能分组、
//! 像素风仍按 `TOOL_NAV` 顺序铺开，两边都从这里取同一份清单 —— 新增工具只改
//! `TOOL_NAV` / `TOOL_TIERS` / `TOOL_GROUPS` 与 [`super::tool_registry`] 的登记表，不会再出现两份顺序表。
//!
//! 外壳与主体分离仍在 `ToolSection`：标题 / 说明 / 锚点立刻渲染，主体按 `ToolMount` 分批挂上。
//! Smith 圆图是唯一手写外壳（多一行去 `/smith` 的链接），单独一条分支。

use leptos::prelude::*;

use super::smith_chart::SmithChart;
use super::tool_body::ToolBody;
use super::tool_mount::ToolMount;
use super::tool_registry::{SMITH_ID, entry_of};
use super::tool_section::ToolSection;
use super::tools_page::tier_of;
use crate::i18n::t;

/// 一个工具的完整小节（外壳 + 主体）。
#[component]
pub(super) fn ToolSwitch(id: &'static str) -> impl IntoView {
  if id == SMITH_ID {
    let mount = expect_context::<ToolMount>();
    let ready = mount.ready(SMITH_ID);
    if crate::kit::is_modern_at_mount() {
      // 档位码与短标签和其余小节一样从 `TOOL_TIERS` 现算，不在这里另抄一份（会漂移）。
      let tier = tier_of(SMITH_ID);
      return view! {
        <section
          id="smith"
          class="scroll-mt-24 md-panel md-panel-flush"
          aria-busy=move || (!ready.get()).then_some("true")
        >
          <h2 class="md-section-title flex-wrap">
            {tier.map(|tier| view! { <span class="md-label">{tier.code()}</span> })}
            <span class="min-w-0">{move || t("tools.smith-chart")}</span>
            {tier.map(|tier| {
              view! {
                <span class="md-label md-card-meta hidden sm:inline">
                  {move || t(tier.short_label_key())}
                </span>
              }
            })}
          </h2>
          <div class="p-4">
            <p class="md-muted md-sm mb-3">{move || t("tools.enter-a-complex-impedance")}</p>
            <ToolBody ready=ready><SmithChart /></ToolBody>
            <p class="md-muted md-sm mt-3">
              {move || t("tools.for-drag-to-position")}
              <a href="/smith" class="md-link ms-1">
                {move || t("tools.smith-chart-and-matching")}
              </a>
            </p>
          </div>
        </section>
      }
      .into_any();
    }
    return view! {
      <section
        id="smith"
        class=crate::kit::card_class_with("scroll-mt-24")
        aria-busy=move || (!ready.get()).then_some("true")
      >
        <h2 class=crate::kit::card_title_class()>{move || t("tools.smith-chart")}</h2>
        <p class="px-4 pt-3 text-xs text-muted-foreground">{move || t("tools.enter-a-complex-impedance")}</p>
        <div class="p-4"><ToolBody ready=ready><SmithChart /></ToolBody></div>
        <p class="px-4 pb-4 text-xs text-muted-foreground">
          {move || t("tools.for-drag-to-position")}
          <a href="/smith" class="ml-1 text-primary">
            {move || t("tools.smith-chart-and-matching")}
          </a>
        </p>
      </section>
    }
    .into_any();
  }

  // 登记表与 `TOOL_NAV` 的对应由 `tool_registry` 的单测守住；走到这里说明有人绕过了它。
  let Some(entry) = entry_of(id) else {
    leptos::logging::error!("tools page: {id} is not registered in tool_registry");
    return ().into_any();
  };
  let body = entry.view;
  view! {
    <ToolSection id=id title=entry.title description=entry.description>{body()}</ToolSection>
  }
  .into_any()
}
