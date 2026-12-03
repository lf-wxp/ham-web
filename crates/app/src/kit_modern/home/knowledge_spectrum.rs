//! 首页「知识频谱」：10 个一级分类各一根柱，高度是该分类正确率折成的 S 表格数。
//!
//! 与像素首页的 `pages/home/knowledge_spectrum.rs` 共用同一份数据口径
//! （`StudyStats::categories_of` + `rig_panel::s_units`）。设计稿里最弱的一类带橙描边，
//! 这里照做：它回答的是「下一步练哪一类」，不是「我有多强」。
//!
//! 面板底部的「扫描并重排」是真动作：把柱子按 S 值从低到高排一遍，再点恢复分类顺序。

use ham_web_core::Bank;
use ham_web_core::categories::TOP_CATEGORIES;
use ham_web_core::exam::ExamRule;
use ham_web_core::rig_panel::{pass_ratio, s_units};
use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::i18n::t;
use crate::ui::{Button, Size, Variant};

use super::spectrum_bar::{MIN_ANSWERED, SpectrumBar};

// `PartialEq` 是 `Memo` 的变更检测要用的（`shown` / `bars` 都包成 `Memo<Vec<Bar>>`），
// 不是死 derive —— 去掉会让 `Memo::new` 编译不过。
#[derive(Clone, PartialEq)]
struct Bar {
  index: usize,
  key: &'static str,
  name: &'static str,
  units: Option<u8>,
}

#[component]
pub(super) fn KnowledgeSpectrum(
  bank: RwSignal<Bank>,
  version: RwSignal<Option<String>>,
  /// 题库不可用时的拦截器（由 `ModernHome` 提供），点柱子进专项练习前先过它。
  on_navigate: Callback<web_sys::MouseEvent>,
) -> impl IntoView {
  let bars = Memo::new(move |_| {
    let bank = bank.get();
    let pass = pass_ratio(&ExamRule::of(bank));
    let stats = crate::study::stats_shared();
    let categories = stats.as_deref().and_then(|s| s.categories_of(Some(bank)));
    TOP_CATEGORIES
      .iter()
      .enumerate()
      .map(|(index, c)| {
        let units = categories
          .and_then(|s| s.categories.get(c.key))
          .copied()
          .filter(|t| t.answered >= MIN_ANSWERED)
          .and_then(|t| t.rate())
          .map(|rate| s_units(rate, pass));
        Bar {
          index,
          key: c.key,
          name: c.name,
          units,
        }
      })
      .collect::<Vec<_>>()
  });

  // 最弱的一类：有读数里 S 值最小的那根。没有读数时不高亮任何一根。
  let focus = Memo::new(move |_| {
    bars
      .get()
      .into_iter()
      .filter(|b| b.units.is_some())
      .min_by_key(|b| b.units.unwrap_or(u8::MAX))
      .map(|b| b.key)
  });

  let sorted = RwSignal::new(false);
  // 用户是否动过排序按钮：决定「已恢复」这句话该不该在首次渲染时出现。
  let touched = RwSignal::new(false);
  let shown = Memo::new(move |_| {
    let mut v = bars.get();
    if sorted.get() {
      v.sort_by_key(|b| b.units.unwrap_or(u8::MAX));
    }
    v
  });

  view! {
    <SectionCard
      title=Signal::derive(move || t("home.knowledge-spectrum-panel"))
      meta=ViewFn::from(move || t("home.spectrum-meta"))
    >
      <div class="md-home-panel-body">
        <div
          class="md-ks-chart"
          role="group"
          aria-label=move || t("home.knowledge-spectrum-hint")
        >
          <ul class="md-ks">
            {move || {
              let focus = focus.get();
              shown
                .get()
                .into_iter()
                .map(|b| {
                  view! {
                    <SpectrumBar
                      index=b.index
                      topic=b.key
                      name=b.name
                      units=b.units
                      bank=bank.get()
                      version=version.get()
                      on_navigate=on_navigate
                      focus=focus == Some(b.key)
                    />
                  }
                })
                .collect_view()
            }}
          </ul>
          <div class="md-ks-axis">
            <span class="md-label">{move || t("home.spectrum-range-low")}</span>
            <span class="md-label md-ks-legend">
              {move || t("home.knowledge-spectrum-legend")}
            </span>
            <span class="md-label">{move || t("home.spectrum-range-high")}</span>
          </div>
        </div>
        <div class="md-ks-actions">
          // 设计板是带右箭头的描边小按钮（`F.btn(..., { small, variant: 'outline' })`），没有图标。
          <Button
            variant=Variant::Outline
            size=Size::Sm
            arrow=true
            aria_pressed=Signal::derive(move || sorted.get())
            on_click=Callback::new(move |_| {
              touched.set(true);
              sorted.update(|s| *s = !*s);
            })
          >
            {move || t("home.scan-reorder")}
          </Button>
          // 排序是纯视觉变化：柱子的顺序变了，读屏用户听不到。用一块常驻的 `status` 播报结果，
          // 初次渲染时为空，避免页面一加载就念一句「已恢复分类顺序」。
          <span class="sr-only" role="status">
            {move || {
              if sorted.get() {
                t("home.scan-reorder-on")
              } else if touched.get() {
                t("home.scan-reorder-off")
              } else {
                String::new()
              }
            }}
          </span>
        </div>
      </div>
    </SectionCard>
  }
}
