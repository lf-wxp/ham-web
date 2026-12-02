//! 现代风考试底栏：统计 + 剩余时间、上一题 / 标记 / 答题卡 / 下一题 / 交卷。
//!
//! 入参与像素版 `pages/exam/exam_bottom_bar.rs` 一致；移动端只保留两行按钮，
//! 统计行直接藏掉（窄屏塞不下且信息重复）。
//! 倒计时在底栏固定放一份：长题 / 看图滚动后，页头（`ModernExamHead`）那份早已滚出视口。

use crate::ui::{Button, Size, Variant};
use ham_web_core::ExamRule;
use leptos::portal::Portal;
use leptos::prelude::*;

use crate::i18n::t;

use super::exam_clock::ModernExamClock;
use super::{MIcon, ModernIcon};

#[component]
pub fn ModernExamBar(
  #[prop(into)] answered: Signal<usize>,
  #[prop(into)] total: Signal<usize>,
  #[prop(into)] flagged: Signal<usize>,
  #[prop(into)] is_flagged: Signal<bool>,
  #[prop(into)] finished: Signal<bool>,
  #[prop(into)] at_start: Signal<bool>,
  #[prop(into)] at_end: Signal<bool>,
  #[prop(into)] strict: Signal<bool>,
  #[prop(into)] remaining: Signal<i64>,
  #[prop(into)] rule: Signal<ExamRule>,
  on_prev: Callback<()>,
  on_next: Callback<()>,
  on_toggle_flag: Callback<()>,
  on_open_card: Callback<()>,
  on_submit: Callback<()>,
) -> impl IntoView {
  let prev_disabled = Signal::derive(move || at_start.get() || strict.get());

  view! {
    // 同 `practice_bar`：固定定位的底栏必须挂在 body 上，避开 `.md-root` 的 transform。
    // 它落在 `<main>` 之外，必须自带 landmark（否则 axe 的 region 规则判「内容不在
    // 地标里」：固定在页面上的读数与操作按钮同样要能被跳读）。
    <Portal>
    // `data-fixed-bottom`：自绘窗口滚动条据此让位（`ui/scrollbar.rs`）。
    <div
      class="md-bar"
      data-fixed-bottom
      role="region"
      aria-label=move || t("exam.bar-label")
    >
      <div class="md-bar-inner md-bar-exam">
        <div class="md-bar-stats">
          <span>
            {move || t("exam.answered")} " " {move || answered.get()} " / " {move || total.get()}
            " · " {move || t("exam.flag")} " " {move || flagged.get()}
          </span>
          {move || {
            (rule.get().minutes > 0)
              .then(|| view! { <ModernExamClock remaining=remaining rule=rule /> })
          }}
        </div>
        <div class="md-bar-actions">
          <Button
            variant=Variant::Secondary
            size=Size::Icon
            disabled=Signal::derive(move || prev_disabled.get())
            aria_label=Signal::derive(move || t("exam.previous"))
            on_click=Callback::new(move |_| on_prev.run(()))
          >
            <ModernIcon kind=MIcon::ChevronDown class="md-flip" />
          </Button>
          <Button
            variant=Variant::Secondary
            aria_pressed=Signal::derive(move || is_flagged.get())
            on_click=Callback::new(move |_| on_toggle_flag.run(()))
          >
            {move || if is_flagged.get() { t("exam.unflag") } else { t("exam.flag") }}
          </Button>
          <Button
            variant=Variant::Outline
            on_click=Callback::new(move |_| on_open_card.run(()))
          >
            {move || t("exam.answer-card")}
          </Button>
          <Button
            variant=Variant::Default
            disabled=Signal::derive(move || at_end.get())
            on_click=Callback::new(move |_| on_next.run(()))
          >
            {move || t("exam.next")}
            <ModernIcon kind=MIcon::ArrowRight />
          </Button>
          <Button
            variant=Variant::Destructive
            disabled=Signal::derive(move || finished.get())
            on_click=Callback::new(move |_| on_submit.run(()))
          >
            {move || if finished.get() { t("exam.submitted") } else { t("exam.submit") }}
          </Button>
        </div>
      </div>
    </div>
    </Portal>
  }
}
