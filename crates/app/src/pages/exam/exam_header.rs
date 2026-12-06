//! 考试页顶部：进度头、薄弱项标识、考试元信息（类别 / 题数 / 限时）与设置入口。
//!
//! 页头元信息不放剩余时间：像素风它是 Boss 舞台大读数屏的主体（`docs/ui/pixel.md` §3.4），
//! 另在底栏固定放一份朴素文字（滚动后仍可见，见 `exam_bottom_bar.rs`）。
//! 现代风的页头是设计板 `TX WINDOW` 细条（`kit_modern::ModernExamHead`），倒计时、交卷与
//! 组卷切换都在那一条里。

use ham_web_core::{Bank, ExamRule};
use leptos::prelude::*;

use crate::components::common::QuestionProgressHeader;
use crate::i18n::{bank_class, t, tf};
use crate::icons::{Icon, IconKind};
use crate::ui::{Button, ButtonLink, Size, Variant};

#[component]
pub(super) fn ExamHeader(
  #[prop(into)] percent: Signal<i64>,
  #[prop(into)] weak: Signal<bool>,
  #[prop(into)] version: Signal<Option<String>>,
  #[prop(into)] bank: Signal<Bank>,
  #[prop(into)] rule: Signal<ExamRule>,
  remaining: RwSignal<i64>,
  #[prop(into)] finished: Signal<bool>,
  on_open_settings: Callback<()>,
  on_submit: Callback<()>,
  on_open_report: Callback<()>,
) -> impl IntoView {
  if crate::kit::is_modern_at_mount() {
    return view! {
      <crate::kit_modern::ModernExamHead
        weak=weak
        version=version
        bank=bank
        rule=rule
        remaining=remaining
        finished=finished
        on_open_settings=on_open_settings
        on_submit=on_submit
        on_open_report=on_open_report
      />
    }
    .into_any();
  }
  view! {
    <QuestionProgressHeader
      percent=percent
      right=move || {
        let href = move || {
          let base = crate::pages::bank_href("/exam", version.get().as_deref(), bank.get());
          if weak.get() { base } else { format!("{base}&mode=weak") }
        };
        view! {
          <ButtonLink
            href=Signal::derive(href)
            variant=Variant::Outline
            size=Size::Sm
            title=Signal::derive(move || t("exam.weighted-by-topic-accuracy"))
          >
            {move || if weak.get() { t("exam.standard-exam") } else { t("exam.weak-area-exam") }}
          </ButtonLink>
          <Button
            variant=Variant::Outline
            size=Size::Icon
            aria_label=Signal::derive(move || t("exam.settings"))
            title=Signal::derive(move || t("exam.settings"))
            on_click=Callback::new(move |_| on_open_settings.run(()))
          >
            <Icon kind=IconKind::Settings class="size-6" />
          </Button>
        }
      }
      meta=ViewFn::from(move || {
        view! {
          {move || weak.get().then(|| view! { <span class="mr-1 bg-gold/15 px-1.5 py-0.5 text-gold-text">{move || t("exam.weak-area-exam")}</span> })}
          {move || t("exam.class-prefix")} {move || bank_class(bank.get().as_str())} "｜"
          {move || {
            let r = rule.get();
            tf("exam.questions-single-multiple", &[&r.total.to_string(), &r.singles.to_string(), &r.multiples.to_string()])
          }}
          // `minutes == 0` 是不限时的自定义组卷：没有「限时 0 分钟」这种说法。
          {move || {
            (rule.get().minutes > 0).then(|| view! {
              "｜" {move || tf("exam.time-limit-min", &[&rule.get().minutes.to_string()])}
            })
          }}
        }
      })
    />
    // 窄屏只留三项元信息：多了会把「试题数（单选 32，多选 8）」挤成折行。
    // `flex-wrap` 而不是两列网格：三项在 390px 下正好一行，320px 下自然折到第二行。
    <div class="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-xs text-muted-foreground sm:hidden">
      <span>{move || t("exam.class-prefix")} {move || bank_class(bank.get().as_str())}</span>
      <span>
        {move || tf("exam.questions-count", &[&rule.get().total.to_string()])}
      </span>
      {move || {
        (rule.get().minutes > 0)
          .then(|| view! { <span>{move || tf("exam.time-limit-min", &[&rule.get().minutes.to_string()])}</span> })
      }}
    </div>
  }
  .into_any()
}
