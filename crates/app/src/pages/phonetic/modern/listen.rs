//! 听辨台：状态行 + 播放键 + 计数 + 2×2 字母键 + 判定带 + 脚注。
//!
//! 随机抽 1 个字母作答案、3 个不同干扰字母并洗牌；播放键朗读代表单词（如 Bravo），
//! 点击字母立即判分，答后四个键禁用但保持可读，选中键红 / 正确键绿 / 其余退为次要色；
//! 判定带写出「单词 → 字母」映射，「下一题」答前幽灵 / 答后实心主行动。
//! 正确 / 错误只在内存，刷新或换页清零。

use ham_web_core::phonetic::{self, PhoneticQuestion};
use leptos::html;
use leptos::prelude::*;

use super::{LISTEN_ID, LISTEN_TITLE_ID, listen_meta_text};
use crate::i18n::{t, tf};
use crate::kit_modern::{
  ChoiceDrill, JudgeTone, MIcon, ModernIcon, ModernJudgeFeedback, ModernJudgeNext,
  ModernJudgeScores, ModernPanel, PanelTitleTag,
};
use crate::speech::speak_en;
use crate::ui::{Button, Size, TextValue, Variant};
use crate::util::random;

/// 抽一道 4 选 1 听辨题（注入浏览器 RNG，组件与 `advance` 共用）。
fn draw_question() -> Option<PhoneticQuestion> {
  let mut rng = random;
  phonetic::next_question(&mut rng)
}

#[component]
pub(super) fn PhoneticListen() -> impl IntoView {
  let drill = ChoiceDrill::<PhoneticQuestion, &'static str>::new(draw_question());
  let question = drill.question;
  let outcome = drill.outcome;
  let plays = RwSignal::new(0usize);
  let audio_ref = NodeRef::<html::Button>::new();

  let meta = TextValue::from(Signal::derive(listen_meta_text));

  let tone = Signal::derive(move || JudgeTone::from(outcome.get()));
  let status_tone = move || match tone.get() {
    JudgeTone::Idle if plays.get() > 0 => "played",
    other => other.attr(),
  };
  let status_text = move || {
    tone.get().verdict().unwrap_or_else(|| {
      if plays.get() > 0 {
        t("morse.phonetic-status-played")
      } else {
        t("morse.phonetic-status-idle")
      }
    })
  };

  let status_note = move || match outcome.get() {
    None if plays.get() > 0 => tf(
      "morse.phonetic-status-played-note",
      &[&plays.get().to_string()],
    ),
    None => t("morse.phonetic-status-idle-note"),
    Some(outcome) if outcome.ok => t("morse.phonetic-status-correct-note"),
    Some(_) => t("morse.phonetic-status-wrong-note"),
  };

  let detail = Signal::derive(move || {
    let Some(current) = question.get() else {
      return String::new();
    };
    match outcome.get() {
      None => t("morse.phonetic-feedback-idle"),
      Some(pick) if pick.ok => tf("morse.phonetic-mapping", &[current.word, current.answer]),
      Some(pick) => tf(
        "morse.phonetic-feedback-wrong-detail",
        &[pick.chosen, current.answer, current.word],
      ),
    }
  });

  let play = move || {
    if let Some(q) = question.get_untracked() {
      // 朗读代表单词（如 Bravo），不是字母本身；答后状态保持不变，但仍可重听。
      speak_en(q.word);
      let _ = plays.try_update(|n| *n += 1);
    }
  };

  let judge = move |chosen: &'static str| {
    let Some(current) = question.get_untracked() else {
      return;
    };
    let ok = chosen == current.answer;
    drill.answer(chosen, ok);
  };

  let next = Callback::new(move |()| {
    drill.advance(draw_question, move || {
      if let Some(btn) = audio_ref.get_untracked() {
        let _ = btn.focus();
      }
    });
    let _ = plays.try_set(0);
  });

  view! {
    <ModernPanel
      id=LISTEN_ID
      tabindex="-1"
      aria_labelledby=LISTEN_TITLE_ID
      title_id=LISTEN_TITLE_ID
      class="md-phon-listen"
      title_tag=PanelTitleTag::H2
      title=TextValue::i18n("morse.phonetic-listen-panel")
      meta=meta
    >
      <div class="md-phon-listen-body">
        <div class="md-phon-listen-main">
          <div class="md-phon-status" data-tone=status_tone>
            <span class="md-phon-status-lamp" aria-hidden="true"></span>
            <span class="md-phon-status-label md-label">
              {move || t("radio.status-column")}
            </span>
            <b class="md-phon-status-text">{move || status_text()}</b>
            <span class="md-phon-status-note">{move || status_note()}</span>
          </div>

          <Button
            node_ref=audio_ref
            variant=Variant::Outline
            class="md-phon-audio"
            on_click=Callback::new(move |()| play())
          >
            <ModernIcon kind=MIcon::Volume class="md-phon-audio-icon" />
            <span class="md-phon-audio-label">
              {move || {
                if outcome.get().is_some() {
                  t("morse.phonetic-play-again")
                } else {
                  t("morse.phonetic-play-title")
                }
              }}
            </span>
            <span class="md-phon-audio-sub">{move || t("morse.phonetic-play-sub")}</span>
          </Button>

          <ModernJudgeScores
            correct=drill.correct
            wrong=drill.wrong
            note=TextValue::i18n("morse.phonetic-score-note")
          />
        </div>

        <div class="md-phon-listen-answer">
          <div
            class="md-phon-options"
            role="group"
            aria-label=move || t("morse.phonetic-options-label")
          >
            {move || {
              let Some(current) = question.get() else {
                return ().into_any();
              };
              let answer = current.answer;
              let picked = outcome.get();
              current
                .options
                .into_iter()
                .map(|letter| {
                  let state_class = match picked {
                    None => "",
                    Some(_) if letter == answer => " md-phon-key--right",
                    Some(outcome) if letter == outcome.chosen => " md-phon-key--wrong",
                    Some(_) => " md-phon-key--muted",
                  };
                  let disabled = picked.is_some();
                  let on_click = Callback::new(move |()| judge(letter));
                  view! {
                    <Button
                      variant=Variant::Outline
                      class=format!("md-phon-key{state_class}")
                      disabled=Signal::derive(move || disabled)
                      aria_label=TextValue::from(Signal::derive(move || {
                        tf("morse.phonetic-choose-letter", &[letter])
                      }))
                      on_click=on_click
                    >
                      <span class="md-phon-key-letter md-mono" aria-hidden="true">
                        {letter}
                      </span>
                    </Button>
                  }
                })
                .collect_view()
                .into_any()
            }}
          </div>

          <ModernJudgeFeedback tone=tone detail=detail>
            <ModernJudgeNext
              answered=Signal::derive(move || outcome.get().is_some())
              node_ref=drill.next_ref
              size=Size::Default
              on_click=next
            />
          </ModernJudgeFeedback>

          <p class="md-phon-listen-note">{move || t("morse.phonetic-listen-note")}</p>
        </div>
      </div>
    </ModernPanel>
  }
}
