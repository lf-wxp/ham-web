//! 易错知识点（像素风）：按域堆起来的错题卡片。
//!
//! 读数全部来自 [`MistakeAtlas`]（与现代风同一次派生）：域名 / 知识点名走词典，
//! 热力档、正确率与两个分母都不在这里重算。点知识点直达专项练习（`/practice?sub=`），
//! 点域名练整个域（`/practice?topic=`）。

use ham_web_core::categories::top_category;
use ham_web_core::mistake_atlas::MistakeAtlas;
use leptos::prelude::*;

use crate::components::common::{EmptyState, PageContainer, PageHeader};
use crate::data::kt_tracked;
use crate::i18n::{t, tf, tp};
use crate::icons::IconKind;
use crate::ui::{BarMeter, BarSize, TextValue, Tooltip};

/// 像素风易错知识点页。
#[component]
pub(super) fn PixelMistakeTopics(atlas: MistakeAtlas) -> impl IntoView {
  // 知识点名来自 crates/core 的中文常量：挂知识词典拉取，英文 / 西语界面不会停在中文。
  crate::data::use_knowledge_i18n();
  // 域行量条以最热域为满档（分母在核心算好）；格色以最热知识点为满档。
  let domain_max = atlas.domain_max;
  let domains = atlas.domains;

  view! {
    <div class="min-h-svh animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("exam.error-prone-topics")
        subtitle=move || t("exam.mistake-heatmap-subtitle")
        actions=ViewFn::from(move || {
          view! {
            <a href="/mistakes" class=format!("{} {}", crate::kit::link_class(), "text-xs")>
              {move || t("exam.all-mistakes")}
            </a>
          }
        })
      />

      <PageContainer class="space-y-3">
        <p class="text-xs text-muted-foreground">
          {move || t("exam.mistake-heatmap-hint")}
        </p>

        {if domains.is_empty() {
          view! {
            <EmptyState
              icon=IconKind::BookMarked
              title=Signal::derive(move || t("learning.no-mistakes-yet"))
              description=Signal::derive(move || t("learning.after-answering-in-practice"))
            />
          }
          .into_any()
        } else {
          domains
            .into_iter()
            .map(|domain| {
              // 域行的热力条宽度（%）：本域错题数与最热域的比。
              let bar_pct = if domain_max == 0 {
                0
              } else {
                (domain.mistakes as f64 / domain_max as f64 * 100.0).round() as u32
              };
              let cat_tone = top_category(domain.top).map(|c| c.tone);
              let cat_var = cat_tone.map_or("var(--muted-foreground)", crate::tone::var);
              let name = domain.name;
              view! {
                <section class=crate::kit::card_class()>
                  <a
                    href=format!("/practice?topic={}", domain.top)
                    class="flex flex-wrap items-center gap-3 px-4 py-3 transition-colors hover:bg-accent/50"
                  >
                    <span
                      class=format!("size-2.5 shrink-0 {}", cat_tone.map_or("bg-muted", crate::tone::dot))
                      aria-hidden="true"
                    ></span>
                    <div class="mr-auto min-w-0">
                      <div class="text-sm">{move || t(name)}</div>
                      <div class="mt-0.5 text-xs text-muted-foreground">
                        {tp("common.questions", domain.mistakes, &[&domain.mistakes.to_string()])}
                        " · "
                        {tp(
                          "common.wrong-answers-in-total",
                          domain.total_wrong,
                          &[&domain.total_wrong.to_string()],
                        )}
                      </div>
                      // 域行热力条：本域错题数与最热域的比。
                      <BarMeter
                        value=f64::from(bar_pct)
                        color=format!("color-mix(in srgb, {cat_var} 85%, var(--card))")
                        size=BarSize::Sm
                        class="mt-1 max-w-56"
                      />
                    </div>
                    <span class="shrink-0 text-xs text-primary">{move || t("exam.train-this-domain")}</span>
                  </a>

                  // 知识点热力格子：档位与正确率都来自核心模型，这里只决定颜色与排版。
                  <div class="flex flex-wrap gap-1.5 border-t px-4 py-3">
                    {domain
                      .cells
                      .into_iter()
                      .map(|cell| {
                        let bg = crate::tone::heat_fill(cell.level, cat_var);
                        let name = Signal::derive(move || kt_tracked(cell.name));
                        let rate = Signal::derive(move || {
                          cell
                            .accuracy
                            .map(|r| tf("common.accuracy", &[&r.to_string()]))
                        });
                        // Tooltip 的标签跟着语言与知识词典走，不冻结在挂载那一刻。
                        let tip = Signal::derive(move || {
                          format!("{} · {} · {}", kt_tracked(cell.name), cell.code, cell.mistakes)
                        });
                        view! {
                          <Tooltip label=TextValue::from(tip)>
                            // 文字一律 `text-foreground`（随主题翻转），不能用 `text-muted-foreground`：
                            // 后者是「压在卡片色上」的灰，叠到同色相的热力底上只剩 1.9:1（深色）/ 1.4:1
                            // （浅色），「正确率」那一段几乎看不见。也不要再压一层透明度 —— 上限已经
                            // 贴着 4.5:1，再淡半档就又掉出去了（见 `core::mistake_book::heat_percent`）。
                            <a
                              href=format!("/practice?sub={}", cell.code)
                              class="flex items-center gap-2 border px-2.5 py-1.5 text-xs text-foreground transition-colors hover:border-primary/60"
                              style=bg
                            >
                              <span class="max-w-48 truncate">{move || name.get()}</span>
                              <span class="tabular-nums">{cell.mistakes}</span>
                              {move || rate.get().map(|r| view! { <span class="tabular-nums">{r}</span> })}
                            </a>
                          </Tooltip>
                        }
                      })
                      .collect_view()}
                  </div>
                </section>
              }
            })
            .collect_view()
            .into_any()
        }}
      </PageContainer>
    </div>
  }
}
