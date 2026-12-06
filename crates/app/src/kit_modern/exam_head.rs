//! 现代风考试页顶部：设计板 `TX WINDOW / 通联窗口` 的细条。
//!
//! 左「TX WINDOW / A 类模拟考」，右七段倒计时 + 状态读数 + 设置 / 交卷。设计板这里还有
//! 一枚「暂停计时」，产品没有暂停语义（倒计时是本地时钟，暂停会改变考试结果），
//! 该位置换成现有的组卷切换与设置入口 —— 版面件数与位置保持一致，功能对得上产品。

use ham_web_core::exam_clock::{ClockTone, clock_tone};
use ham_web_core::text::format_ms;
use ham_web_core::{Bank, ExamRule};
use leptos::prelude::*;

use crate::i18n::{bank_class, t, tf};
use crate::ui::{Button, ButtonLink, Size, Variant};

use super::{MIcon, ModernIcon, ModernReadout, ReadoutSize, ReadoutTone};

#[component]
pub fn ModernExamHead(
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
  let mode_href = move || {
    let base = crate::pages::bank_href("/exam", version.get().as_deref(), bank.get());
    if weak.get() {
      base
    } else {
      format!("{base}&mode=weak")
    }
  };

  // 档位只在这里读一次：读数屏的语气与旁边的文字读数必须同一档，口径同底栏 `ModernExamClock`
  // （`Warn` 琥珀、`Danger` 告警红）。用 `Memo` 是为了让依赖它的类名 / 属性只在跨档时更新。
  let tone = Memo::new(move |_| {
    let r = rule.get();
    if r.minutes == 0 {
      return ClockTone::Calm;
    }
    clock_tone(remaining.get(), r.duration_ms())
  });
  let readout_tone = Signal::derive(move || match tone.get() {
    ClockTone::Calm => ReadoutTone::Normal,
    ClockTone::Warn => ReadoutTone::Warn,
    ClockTone::Danger => ReadoutTone::Danger,
  });

  view! {
    <div class="md-panel md-panel-flush md-exam-head">
      <div class="md-exam-head-body">
        <span class="md-label md-exam-head-label">
          {move || t("exam.tx-window")}
          " / "
          {move || {
            if weak.get() {
              t("exam.weak-area-exam")
            } else {
              tf("exam.class-exam-title", &[&bank_class(bank.get().as_str())])
            }
          }}
        </span>

        {move || {
          (rule.get().minutes > 0)
            .then(|| {
              view! {
                <div class="md-exam-head-clock">
                  // 与像素风页头同名：`main` 里那份倒计时按 `data-slot="exam-clock"` 定位
                  // （e2e 用「`main` 内 / 操作栏内」区分两份），只包读数，旁边的文字说明不算。
                  <span data-slot="exam-clock">
                    <ModernReadout
                      size=ReadoutSize::Lg
                      tone=readout_tone
                      text=Signal::derive(move || format_ms(remaining.get()))
                    />
                  </span>
                  // 告急时读数换成秒表本身，同时保留文字说明（设计板「保留文字『剩余 05:00』」）。
                  <span
                    class="md-label md-exam-head-note"
                    data-tone=move || match tone.get() {
                      ClockTone::Calm => "calm",
                      ClockTone::Warn => "warn",
                      ClockTone::Danger => "danger",
                    }
                  >
                    {move || {
                      if tone.get() != ClockTone::Calm {
                        tf("exam.time-left", &[&format_ms(remaining.get())])
                      } else {
                        tf(
                          "exam.tx-summary",
                          &[&rule.get().total.to_string(), &rule.get().minutes.to_string()],
                        )
                      }
                    }}
                  </span>
                </div>
              }
            })
        }}

        <div class="md-exam-head-actions">
          <ButtonLink
            href=Signal::derive(mode_href)
            variant=Variant::Outline
            size=Size::Compact
            title=Signal::derive(move || t("exam.weighted-by-topic-accuracy"))
          >
            {move || if weak.get() { t("exam.standard-exam") } else { t("exam.weak-area-exam") }}
          </ButtonLink>
          <Button
            variant=Variant::Secondary
            size=Size::IconSm
            aria_label=Signal::derive(move || t("exam.settings"))
            title=Signal::derive(move || t("exam.settings"))
            on_click=Callback::new(move |_| on_open_settings.run(()))
          >
            // 与顶栏「通用设置」的齿轮区分开：这里是本场考试的设置（练习页的设置按钮同用 `Sliders`，见 `practice_rig.rs`）。
            <ModernIcon kind=MIcon::Sliders />
          </Button>
          {move || {
            finished
              .get()
              .then(|| {
                view! {
                  <Button
                    variant=Variant::Secondary
                    size=Size::Compact
                    on_click=Callback::new(move |_| on_open_report.run(()))
                  >
                    {move || t("exam.score-report")}
                  </Button>
                }
              })
          }}
          <Button
            variant=Variant::Default
            size=Size::Compact
            tx=true
            disabled=Signal::derive(move || finished.get())
            on_click=Callback::new(move |_| on_submit.run(()))
          >
            {move || if finished.get() { t("exam.submitted") } else { t("exam.submit") }}
          </Button>
        </div>
      </div>
    </div>
  }
}
