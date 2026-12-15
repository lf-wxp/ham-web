//! 现代风首页：首屏主张 → 备考信号 + 知识频谱 → 今日开台 + 学习记录 → 实时传播 → 快速入口 → 收尾 CTA。
//!
//! 版式对齐设计板（`docs/design/modern/s9/src/pages/home.js`），数据换成产品里的真实来源：
//! `rpg::load_profile`、`study::load_stats`、`exam_history`、`/api/solar` 与路由注册表。
//! 与像素版首页是**两份独立的页面实现**：那边是「基地 + 任务板 + 频谱装饰」，
//! 这里是面向个人的操作台 —— 先给主张，再给「差多少 / 练什么」，然后才是读数与入口。

use ham_web_core::Bank;
use leptos::prelude::*;
use leptos::task::spawn_local;

use crate::i18n::{t, tf};
use crate::pages::DEFAULT_TITLE;
use crate::ui::{ButtonLink, Variant, push_info};
use crate::util::set_title;

mod hero;
mod hero_operator;
mod knowledge_spectrum;
mod lab_readout;
mod live;
mod onair;
mod onair_row;
mod propagation_lab;
mod quick_actions;
mod readiness;
mod record;
mod spectrum_bar;
mod stat;
mod waterfall;

pub use stat::ModernStatValue;

use hero::ModernHero;
use knowledge_spectrum::KnowledgeSpectrum;
use live::Live;
use onair::OnAir;
use quick_actions::QuickActions;
use readiness::Readiness;
use record::Record;

#[component]
pub fn ModernHome() -> impl IntoView {
  set_title(DEFAULT_TITLE);
  // 快速入口的标题来自注册表中文原文（`core_text_tracked`），译文词典要自己拉一次。
  crate::data::use_knowledge_i18n();

  // 题库版本与类别提升到首页：首屏选择器、CTA、快速入口三处共用同一份选择。
  let version = RwSignal::new(None::<String>);
  let bank = RwSignal::new(Bank::A);

  // 与像素首页同一套守卫：选中版本真的能用才放行 CTA，否则拦下并说明原因。
  // `generation` 用来丢弃过期结果 —— 连点两个题库时，先返回的旧请求不能覆盖新结论。
  let checking = RwSignal::new(false);
  let available = RwSignal::new(false);
  let generation = StoredValue::new(0u32);

  Effect::new(move |_| {
    let Some(v) = version.get() else {
      return;
    };
    let b = bank.get();
    generation.update_value(|g| *g += 1);
    let current = generation.get_value();
    checking.set(true);
    spawn_local(async move {
      let ok = crate::data::bank_available(Some(&v), b).await;
      if generation.try_get_value() == Some(current) {
        available.set(ok);
        checking.set(false);
      }
    });
  });

  let guard = Callback::new(move |e: web_sys::MouseEvent| {
    if checking.get_untracked() {
      // 可用性还在查：只拦下跳转，不弹「不可用」—— 结果随即就到，
      // 这个空档里弹提示反而是错误结论。
      e.prevent_default();
      return;
    }
    if !available.get_untracked() || version.with_untracked(Option::is_none) {
      e.prevent_default();
      push_info(tf(
        "home.question-bank-is-unavailable",
        &[&bank.get_untracked().to_string()],
      ));
    }
  });

  view! {
    <div class="md-root">
      <ModernHero
        version=version
        bank=bank
        disabled=Signal::derive(move || checking.get())
        on_navigate=guard
      />

      <div class="md-page md-home-page">
        <div class="md-home-panels md-home-panels-top">
          <Readiness bank=bank />
          <KnowledgeSpectrum bank=bank version=version on_navigate=guard />
        </div>

        <div class="md-home-panels md-home-panels-half">
          <OnAir />
          <Record />
        </div>

        <Live />
        <QuickActions version=version bank=bank on_navigate=guard />

        <div class="md-closing md-home-closing">
          <div class="md-closing-copy">
            <h2 class="md-closing-title">{move || t("home.closing-title")}</h2>
            <p class="md-home-note">{move || t("home.closing-note")}</p>
          </div>
          <ButtonLink variant=Variant::Outline arrow=true href="/daily-challenge">
            {move || t("learning.daily-challenge")}
          </ButtonLink>
        </div>
      </div>
    </div>
  }
}
