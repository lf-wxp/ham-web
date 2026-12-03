//! 首页「快速入口」：五块不等大的行动磁贴（模拟考试 / 错题集 / 波形实验室 / 学习进度 / 考试速查）。
//!
//! 设计稿的 bento 是 3 列、第二格占两列、只有第一格带橙描边。这里保持那个版式，
//! 内容换成产品里的真实入口与真实读数（模拟卷题数随题库规则、错题数来自错题本）。

use ham_web_core::Bank;
use ham_web_core::exam::ExamRule;
use leptos::prelude::*;

use crate::data::core_text_tracked;
use crate::i18n::{t, tf};
use crate::kit_modern::ModernActionTile;
use crate::pages::bank_href;

use crate::study;
use crate::util::now_ms;

#[component]
pub(super) fn QuickActions(
  version: RwSignal<Option<String>>,
  bank: RwSignal<Bank>,
  /// 题库不可用时的拦截器（由 `ModernHome` 提供）。错题集等入口不依赖题库，不接守卫。
  on_navigate: Callback<web_sys::MouseEvent>,
) -> impl IntoView {
  let due = study::load_book().due_count(now_ms());
  let due_text = due.to_string();
  // 路由标题从注册表取：与顶栏、目录同一份来源，不在这里再翻一遍。
  let lab_title = ham_web_core::registry::by_path("/waveform-lab").map_or("", |m| m.title);
  let reference_title = ham_web_core::registry::by_path("/reference").map_or("", |m| m.title);

  let exam_note = move || {
    let rule = ExamRule::of(bank.get());
    tf(
      "home.quick-exam-note",
      &[&rule.total.to_string(), &rule.minutes.to_string()],
    )
  };

  view! {
    <div class="md-home-section" aria-labelledby="home-quick-title">
      <div class="md-home-sect-head">
        <h2 id="home-quick-title" class="md-home-sect-title">
          {move || t("home.quick-actions")}
        </h2>
        <span class="md-home-sect-note">{move || t("home.quick-note")}</span>
      </div>

      <div class="md-bento">
        <ModernActionTile
          index=0
          accent=true
          title=Signal::derive(move || t("shell.mock-exam"))
          note=Signal::derive(exam_note)
          href=Signal::derive(move || bank_href("/exam", version.get().as_deref(), bank.get()))
          on_click=on_navigate
        />
        <ModernActionTile
          index=1
          wide=true
          title=Signal::derive(move || t("shell.mistakes"))
          note=Signal::derive(move || tf("home.quick-mistakes-note", &[&due_text]))
          href=Signal::stored("/mistakes".to_owned())
        />
        <ModernActionTile
          index=2
          title=Signal::derive(move || core_text_tracked(lab_title))
          note=Signal::derive(move || t("home.quick-lab-note"))
          href=Signal::stored("/waveform-lab".to_owned())
        />
        <ModernActionTile
          index=3
          title=Signal::derive(move || t("shell.progress"))
          note=Signal::derive(move || t("home.quick-progress-note"))
          href=Signal::stored("/progress".to_owned())
        />
        <ModernActionTile
          index=4
          title=Signal::derive(move || core_text_tracked(reference_title))
          note=Signal::derive(move || t("home.quick-reference-note"))
          href=Signal::stored("/reference".to_owned())
        />
      </div>
    </div>
  }
}
