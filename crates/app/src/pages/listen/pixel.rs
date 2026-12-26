//! 像素风听题模式：保留旧版式（题源 / 复选 / 下拉 → 题卡 → 三键 → 锁屏提示）。
//!
//! 与现代风共用 [`super::state::ListenState`]；这里的 DOM 与文案是像素风的既有契约
//! （`listen.spec.ts` 守着），不跟现代风一起改版。

use ham_web_core::listen::{Phase, RATE_CHOICES, Source, THINK_CHOICES};
use leptos::prelude::*;

use super::state::ListenState;
use crate::components::common::{EmptyState, LoadingBlock, PageContainer, PageHeader};
use crate::components::question_card::QuestionCard;
use crate::i18n::{t, tf};
use crate::icons::{Icon, IconKind};
use crate::ui::{
  Button, Checkbox, Chip, ChipGroup, ControlSize, SelectOption, SimpleSelect, Size, Variant,
};

fn phase_label(phase: Option<Phase>) -> &'static str {
  match phase {
    None => "已暂停",
    Some(Phase::Question) => "朗读题目",
    Some(Phase::Think) => "思考中…",
    Some(Phase::Answer) => "公布答案",
    Some(Phase::Explain) => "朗读解析",
  }
}

#[component]
pub(super) fn PixelListenPage(state: ListenState) -> impl IntoView {
  let rate_options: Vec<SelectOption> = RATE_CHOICES
    .iter()
    .copied()
    .map(|r| SelectOption::new(r.to_string(), format!("{r}×")))
    .collect();
  let think_options: Vec<SelectOption> = THINK_CHOICES
    .iter()
    .copied()
    .map(|s| {
      SelectOption::new(
        s.to_string(),
        Signal::derive(move || tf("common.s", &[&s.to_string()])),
      )
    })
    .collect();

  let card = move || {
    if state.loading.get() {
      return view! {
        // `aria-live` 由 `LoadingBlock` 的 `role="status"` 提供：这里再套一层会让
        // 同一段「加载中」被播报两次。
        <div class="p-6">
          <LoadingBlock label=Signal::derive(move || t("exam.loading-questions-ellipsis")) />
        </div>
      }
      .into_any();
    }
    let i = state.index.get();
    let Some(q) = state.questions.with(|qs| qs.get(i).cloned()) else {
      return view! {
        <div class="p-6">
          <EmptyState plain=true title=Signal::derive(move || t("exam.no-questions-here-yet")) />
        </div>
      }
      .into_any();
    };
    let total = state.questions.with(|qs| qs.len());
    let revealed =
      Signal::derive(move || matches!(state.phase.get(), Some(Phase::Answer | Phase::Explain)));
    // 解析正文随朗读节奏：「答案」阶段只给判分标题，进入「解析」阶段才展开正文。
    let show_body = Signal::derive(move || matches!(state.phase.get(), Some(Phase::Explain)));
    let source_bank = match state.settings.with_untracked(|s| s.source) {
      Source::A => Some(ham_web_core::Bank::A),
      Source::B => Some(ham_web_core::Bank::B),
      Source::C => Some(ham_web_core::Bank::C),
      Source::Mistakes | Source::Bookmarks => None,
    };
    view! {
      <div class="space-y-3">
        <div class="flex items-center justify-end text-xs text-muted-foreground">
          <span
            class=move || if state.phase.get().is_some() { "bg-primary/10 px-2 py-0.5 text-foreground" } else { "px-2 py-0.5" }
            aria-live="polite"
          >
            {move || t(phase_label(state.phase.get()))}
          </span>
        </div>
        <QuestionCard
          index=i
          total=total
          question=q.clone()
          selected=Signal::stored(Vec::<String>::new())
          on_change=Callback::new(|_: Vec<String>| {})
          show_answer=revealed
          read_only=Signal::stored(true)
          reveal_unanswered=true
          bank=source_bank
          explanation=Some(Signal::stored(q.explanation.clone()))
          show_explanation=Some(show_body)
        />
        // 现代风的结果卡由题卡统一渲染。像素风听题从来不在页面上画解析（解析由朗读念出），
        // 保持原样；条件也不能直接读 `phase`，否则外层闭包订阅它，每个阶段都会重建题卡。
      </div>
    }
    .into_any()
  };

  view! {
    // 页头走 `PageHeader`，与全站统一（标题字体 / 吸顶 / 主色左轨只有一份来源）。
    <div class="min-h-svh animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=Signal::derive(move || t("shell.listening"))
        subtitle=Signal::derive(move || t("exam.reads-the-question-and"))
      />
      <PageContainer class="space-y-4 py-6">
      {(!state.supported).then(|| view! {
        <div role="alert" class="border border-gold/40 bg-gold/10 px-3 py-2 text-sm text-gold-text">
          {move || t("exam.this-browser-does-not")}
        </div>
      })}

      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <ChipGroup
          value=Signal::derive(move || state.settings.with(|st| st.source.label()).to_owned())
          on_change=Callback::new(move |v: String| {
            if let Some(s) = Source::ALL.into_iter().find(|s| s.label() == v) {
              state.select_source.run(s);
            }
          })
          aria_label=Signal::derive(move || t("exam.question-source"))
        >
          {Source::ALL.into_iter().map(|s| {
            let label = view! { {move || t(s.label())} }.into_any();
            view! { <Chip value=s.label().to_owned()>{label}</Chip> }
          }).collect_view()}
        </ChipGroup>
        <label class="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <Checkbox
            checked=Signal::derive(move || state.settings.with(|s| s.shuffle))
            on_change=Callback::new(move |on: bool| state.set_shuffle.run(on))
          />
          {move || t("exam.shuffle")}
        </label>
        <label class="inline-flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground">
          <Checkbox
            checked=Signal::derive(move || state.settings.with(|s| s.explain))
            on_change=Callback::new(move |on: bool| state.set_explain.run(on))
          />
          {move || t("learning.read-explanation-aloud")}
        </label>
      </div>

      <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
        <label class="inline-flex items-center gap-1.5">
          {move || t("exam.speed")}
          <SimpleSelect
            value=Signal::derive(move || {
              state.settings.with(|s| {
                RATE_CHOICES
                  .iter()
                  .copied()
                  .find(|r| (r - s.rate).abs() < 0.01)
                  .map_or_else(|| s.rate.to_string(), |r| r.to_string())
              })
            })
            on_change=Callback::new(move |v: String| {
              let rate: f32 = v.parse().unwrap_or(1.0);
              state.set_rate.run(rate);
            })
            options=rate_options
            size=ControlSize::Sm
            aria_label=Signal::derive(move || t("exam.speed"))
            class="w-auto"
          />
        </label>
        <label class="inline-flex items-center gap-1.5">
          {move || t("exam.think-time")}
          <SimpleSelect
            value=Signal::derive(move || state.settings.with(|s| s.think_secs.to_string()))
            on_change=Callback::new(move |v: String| {
              let secs: u32 = v.parse().unwrap_or(5);
              state.set_think.run(secs);
            })
            options=think_options
            size=ControlSize::Sm
            aria_label=Signal::derive(move || t("exam.think-time"))
            class="w-auto"
          />
        </label>
      </div>

      <section class=crate::kit::card_class() aria-label=move || t("exam.current-question")>{card}</section>

      // `flex-wrap`：三个按钮的文案在英文 / 西语下加起来宽于 320px，不换行会顶出视口。
      <div class="flex flex-wrap items-center justify-center gap-3">
        <Button
          variant=Variant::Outline
          size=Size::Default
          on_click=Callback::new(move |_| state.previous.run(()))
        >{move || t("exam.previous")}</Button>
        <Button
          variant=Variant::Default
          size=Size::Default
          class="min-w-28"
          disabled=Signal::derive(move || !state.supported || state.loading.get() || state.questions.with(|q| q.is_empty()))
          on_click=Callback::new(move |_| state.toggle.run(()))
        >
          <Icon kind=IconKind::Headphones class="size-6 w-4" />
          {move || if state.phase.get().is_some() { t("exam.pause") } else { t("exam.start-listening") }}
        </Button>
        <Button
          variant=Variant::Outline
          size=Size::Default
          on_click=Callback::new(move |_| state.next.run(()))
        >{move || t("exam.next")}</Button>
      </div>
      <p class="text-center text-xs text-muted-foreground">{move || t("exam.some-phones-pause-speech")}</p>
      </PageContainer>
    </div>
  }
}
