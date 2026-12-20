//! 练习回合：对方刚发 / 第 N 次发射 + 7 种候选报文 + 自输入。
//!
//! 候选与输入在结束后仍保留、只是禁用：回车提交最后一步时输入框若被卸载，
//! 按键默认动作会落到别的控件上（实测会让角色切换被触发、整场重置）。

use ham_web_core::ft8_practice::{KINDS, MY_TURNS, Session};
use leptos::prelude::*;

use super::choices_count_text;
use crate::components::ft8_practice::kind_name;
use crate::i18n::{t, tf, tf_parts};
use crate::ui::{Button, Field, Input, Size, Variant};

#[component]
pub(super) fn PracticeTurn(
  session: RwSignal<Session>,
  finished: Signal<bool>,
  input: RwSignal<String>,
  send: Callback<String>,
) -> impl IntoView {
  let input_id = crate::util::unique_id("ft8-practice-input");
  let input_for = input_id.clone();

  let turn_meta = move || {
    session.with(|s| {
      s.prompt().map(|p| {
        tf(
          "knowledge.ft8-turn-meta",
          &[&p.my_turn.to_string(), &MY_TURNS.to_string()],
        )
      })
    })
  };

  let heard = move || match session.with(|s| s.prompt().map(|p| p.last_heard)) {
    None => ().into_any(),
    Some(None) => view! {
      <span>{move || t("radio.practice-start-calling")}</span>
    }
    .into_any(),
    Some(Some(text)) => {
      let parts = tf_parts("radio.practice-heard");
      let before = parts.first().cloned().unwrap_or_default();
      let after = parts.get(1).cloned().unwrap_or_default();
      view! {
        <span>
          {before}
          <b class="md-mono">{text}</b>
          {after}
        </span>
      }
      .into_any()
    }
  };

  let choices = move || {
    session
      .with(|s| s.choices())
      .into_iter()
      .map(|choice| {
        let text = choice.text.clone();
        let kind = kind_name(choice.kind);
        view! {
          <Button
            variant=Variant::Outline
            size=Size::Sm
            disabled=finished
            class="md-ft8-choice"
            on_click=Callback::new(move |_| send.run(text.clone()))
          >
            <span class="md-ft8-choice-kind">{kind}</span>
            <span class="md-ft8-choice-text md-mono">{choice.text.clone()}</span>
          </Button>
        }
      })
      .collect_view()
  };

  view! {
    <div class="md-ft8-turn" data-testid="practice-turn">
      <div class="md-ft8-subhead">
        <span>{move || t("knowledge.ft8-turn-panel")}</span>
        <span class="md-ft8-subhead-meta md-mono">
          {move || turn_meta().unwrap_or_default()}
        </span>
      </div>
      <p class="md-ft8-heard">{heard}</p>
      <div class="md-ft8-choices-head">
        <span>{move || t("radio.practice-choices")}</span>
        <span class="md-ft8-choices-count md-mono">
          {move || choices_count_text(KINDS.len())}
        </span>
      </div>
      <div class="md-ft8-choices">{choices}</div>
      <Field
        class="md-ft8-own"
        label=Signal::derive(move || t("radio.practice-own"))
        r#for=input_for
      >
        <div class="md-ft8-own-row">
          <Input
            id=input_id
            class="md-ft8-input uppercase"
            disabled=finished
            placeholder=Signal::derive(move || t("radio.practice-placeholder"))
            value=input
            on_change=Callback::new(move |v: String| input.set(v))
            on_enter=Callback::new(move |()| send.run(input.get_untracked()))
          />
          <Button
            variant=Variant::Default
            size=Size::Sm
            class="md-ft8-send"
            disabled=finished
            on_click=Callback::new(move |_| send.run(input.get_untracked()))
          >
            {move || t("tools.kiss-send")}
          </Button>
        </div>
      </Field>
    </div>
  }
}
