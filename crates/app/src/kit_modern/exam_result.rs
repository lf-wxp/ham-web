//! 现代风成绩弹层：大号分数 + 通过判定 + 分类变化 + 复盘与分享动作。
//!
//! 与像素版的差别：不画 Boss 判词（RPG 隐喻）、不内嵌历史折线图（像素画布），
//! 分数与分类变化是这块面板的主角。历史趋势仍在 `/exam-history` 页面可查。

use ham_web_core::weak_exam::CategoryDelta;
use ham_web_core::{Bank, ExamScore};
use leptos::prelude::*;

use crate::components::exam::ShareCallToggle;
use crate::i18n::{t, tf, tp};
use crate::share_score;
use crate::ui::{BarMeter, BarSize, Button, ButtonLink, DialogFooter, Variant};

use super::dialog::ModernDialog;

#[component]
pub fn ModernExamResult(
  open: RwSignal<bool>,
  #[prop(into)] score: Signal<ExamScore>,
  #[prop(into)] pass_line: Signal<usize>,
  #[prop(into)] deltas: Signal<Vec<CategoryDelta>>,
  #[prop(into)] weak: Signal<bool>,
  #[prop(into)] wrong_count: Signal<usize>,
  #[prop(into)] wrong_href: Signal<String>,
  #[prop(into)] bank: Signal<Bank>,
) -> impl IntoView {
  // 分享图上是否印呼号：默认不印，弹窗每次重开都回到不印（同像素版）。
  let show_call = RwSignal::new(false);
  let card = move || {
    let (s, b, pl) = (score.get(), bank.get(), pass_line.get());
    share_score::render_score_card(b, s, pl, show_call.get_untracked()).ok()
  };
  Effect::new(move |_| {
    if open.get() {
      show_call.set(false);
    }
  });
  let download = move |_| {
    if let Some(data_url) = card() {
      share_score::download(
        &data_url,
        &format!(
          "ham-exam-{}-{}.png",
          bank.get().as_str(),
          crate::util::local_today()
        ),
      );
    }
  };
  let copy = move |_| {
    if let Some(data_url) = card() {
      leptos::task::spawn_local(async move {
        match share_score::copy_image(&data_url).await {
          Ok(()) => crate::ui::push_success(t("learning.copied-to-clipboard")),
          Err(e) => crate::ui::push_error(tf("learning.copy-failed", &[&e])),
        }
      });
    }
  };

  // 把正确率换算成业余无线电的「信号报告」：R（可读度 1–5）× S（强度 1–9）。
  // 换算规则在 core（`ExamScore::signal_report`，有边界单测）。
  let rst = move || score.get().signal_report();

  view! {
    <ModernDialog open=open title=Signal::derive(move || t("exam.score-title"))>
      <div class="md-score">
        <div class="md-rst">
          <span class="md-rst-value">"R" {move || rst().0.to_string()}</span>
          <span class="md-rst-value">"S" {move || rst().1.to_string()}</span>
          <span class="md-rst-label">{move || t("exam.signal-report")}</span>
        </div>
        <div class="flex items-baseline gap-2">
          <span class="md-score-value">{move || score.get().correct.to_string()}</span>
          <span class="md-muted md-mono">{move || format!("/ {}", score.get().total)}</span>
        </div>
        <span class="md-muted md-sm">
          {move || t("exam.accuracy")} " " {move || score.get().percent()} "%"
        </span>
        {move || {
          let pl = pass_line.get();
          let passed = score.get().is_passed(pl);
          view! {
            <span class=if passed { "md-score-pass" } else { "md-score-fail" }>
              {if passed { t("exam.passed") } else { t("exam.not-passed") }}
              " "
              {tp("exam.pass-line-questions", pl, &[&pl.to_string()])}
            </span>
          }
        }}
        {move || weak.get().then(|| view! { <span class="md-weak-tag">{move || t("exam.a-weak-area-exam")}</span> })}
      </div>

      {move || {
        let d = deltas.get();
        (!d.is_empty()).then(|| {
          view! {
            <ul class="md-delta-list">
              {d
                .into_iter()
                .map(|item| {
                  let change = item.change();
                  let label = match change {
                    Some(c) if c > 0.5 => format!("+{c:.0}pp"),
                    Some(c) if c < -0.5 => format!("{c:.0}pp"),
                    _ => "—".to_owned(),
                  };
                  let tone = match change {
                    Some(c) if c > 0.5 => "md-delta-up",
                    Some(c) if c < -0.5 => "md-delta-down",
                    _ => "md-delta-flat",
                  };
                  let rate = item.exam.rate().unwrap_or(0.0);
                  let width = (rate * 100.0).clamp(0.0, 100.0);
                  view! {
                    <li class="md-delta-row">
                      <span class="md-delta-name">
                        {move || crate::data::core_text_tracked(item.name)}
                      </span>
                      <BarMeter value=width size=BarSize::Sm />
                      <span class=format!("md-mono {tone}")>{label}</span>
                    </li>
                  }
                })
                .collect_view()}
            </ul>
          }
        })
      }}

      <p class="md-muted md-sm">{move || t("exam.after-submitting-you-can")}</p>
      <ShareCallToggle show=show_call />
      // 下载 / 复制是分享卡的动作，放在正文里；页脚只留「重练 / 复盘 / 关闭」三条导航动作。
      // 五个按钮挤在 480px 的弹层页脚里会横向溢出，最左边那条被裁成「东 37 道错题」。
      <div class="flex flex-wrap items-center gap-2">
        <span class="md-label">{move || t("exam.share-score")}</span>
        <Button
          variant=Variant::Ghost
          on_click=Callback::new(move |_| download(()))
        >
          {move || t("learning.download-card")}
        </Button>
        <Button
          variant=Variant::Ghost
          on_click=Callback::new(move |_| copy(()))
        >
          {move || t("learning.copy-image")}
        </Button>
      </div>

      <DialogFooter>
        {move || {
          (wrong_count.get() > 0)
            .then(|| {
              view! {
                <ButtonLink
                  variant=Variant::Outline
                  href=Signal::derive(move || wrong_href.get())
                >
                  {tp("exam.retry-mistakes", wrong_count.get(), &[&wrong_count.get().to_string()])}
                </ButtonLink>
              }
            })
        }}
        <ButtonLink
          variant=Variant::Outline
          href="/exam-review"
        >
          {move || t("exam.review-question-by-question")}
        </ButtonLink>
        <Button
          variant=Variant::Default
          on_click=Callback::new(move |_| open.set(false))
        >
          {move || t("exam.close-score")}
        </Button>
      </DialogFooter>
    </ModernDialog>
  }
}
