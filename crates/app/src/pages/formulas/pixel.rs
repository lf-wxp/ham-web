//! 公式速查（像素风）：保留原卡片布局。
//!
//! 现代风在 `modern/` 按设计板 `indexref` 落成「公式台」；两套皮肤共用
//! `FORMULA_GROUPS` / `UNIT_CONVERSION_GROUPS` 与界面词条。

use ham_web_core::formulas::{FORMULA_GROUPS, FormulaGroup, tex_of};
use ham_web_core::unit_conversions::UNIT_CONVERSION_GROUPS;
use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader};
use crate::data::kt_tracked;
use crate::i18n::t;

#[component]
pub(super) fn PixelFormulas() -> impl IntoView {
  // 全部分组加单位换算约 2900 个节点，一次建完是一个长任务：首屏的两组随页面出来，
  // 其余在之后的帧里每帧补一组（与工具页的分批挂载同一做法，见 `docs/ui/motion.md` §7）。
  let tile = "group border bg-inset p-3 transition-colors hover:bg-accent/60";
  let tile_plain = "border bg-inset p-3";
  let formula_class = "mt-1 font-mono text-sm text-primary";
  let total = FORMULA_GROUPS.len() + 1;
  let built = super::grow_built(total);
  let group = move |g: &'static FormulaGroup| {
    view! {
      <section class=crate::kit::card_class()>
        <h2 class=crate::kit::card_title_class()>{move || kt_tracked(g.name)}</h2>
        <div class="grid gap-2 p-4 sm:grid-cols-2">
          {g.items
            .iter()
            .map(|f| {
              let body = view! {
                <div class="text-sm">{move || kt_tracked(f.name)}</div>
                // KaTeX 可用时渲染 data-tex，否则保留 Unicode 表达式。
                <div class=formula_class data-tex=tex_of(f.name)>
                  {move || kt_tracked(f.expr)}
                </div>
                <div class="mt-0.5 text-xs text-muted-foreground">{move || kt_tracked(f.desc)}</div>
                {f.tool.map(|_| {
                  view! {
                    <div class="mt-1 text-xs text-primary opacity-0 transition-opacity group-hover:opacity-100">
                      {move || t("knowledge.calculate")}
                    </div>
                  }
                })}
              };
              // 没有对应计算器的公式只展示：不做成链接，也不出「计算」提示（点进去算不出这条公式）。
              match f.tool {
                Some(tool) => {
                  view! {
                    <a
                      href=format!("/tools#{tool}")
                      class=tile
                    >
                      {body}
                    </a>
                  }
                    .into_any()
                }
                None => view! { <div class=tile_plain>{body}</div> }.into_any(),
              }
            })
            .collect_view()}
        </div>
      </section>
    }
  };
  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader title=move || t("exam.formula-reference") subtitle=move || t("exam.must-know-formulas-tap") />
      <PageContainer>
        {FORMULA_GROUPS
          .iter()
          .enumerate()
          .map(|(i, g)| {
            // `Memo`：已建组数每帧加一，但每组只在跨过自己门槛的那一次建。
            let ready = Memo::new(move |_| built.get() > i);
            move || ready.get().then(|| group(g))
          })
          .collect_view()}

        {move || (built.get() >= total).then(|| view! {
        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("exam.units-title")}</h2>
          <div class="space-y-4 p-4">
            {UNIT_CONVERSION_GROUPS
              .iter()
              .map(|g| {
                view! {
                  <div>
                    <h3 class="mb-2 text-xs text-muted-foreground">{move || crate::data::core_text_tracked(g.name)}</h3>
                    <div class="grid gap-2 sm:grid-cols-2">
                      {g.items
                        .iter()
                        .map(|c| {
                          let href = format!("/tools#{}", c.tool);
                          view! {
                            <a
                              href=href
                              class=tile
                            >
                              <div class="text-sm">{move || crate::data::core_text_tracked(c.name)}</div>
                              <div class=formula_class>{move || kt_tracked(c.expr)}</div>
                              <div class="mt-0.5 text-xs text-muted-foreground">{move || crate::data::core_text_tracked(c.example)}</div>
                              <div class="mt-1 text-xs text-primary opacity-0 transition-opacity group-hover:opacity-100">
                                {move || t("knowledge.calculate")}
                              </div>
                            </a>
                          }
                        })
                        .collect_view()}
                    </div>
                  </div>
                }
              })
              .collect_view()}
          </div>
        </section>
        })}
      </PageContainer>
    </div>
  }
}
