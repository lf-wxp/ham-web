//! 知识卡片：Q 简语、通联缩语、字母解释法、莫尔斯电码与术语的间隔复习。
//!
//! 数据与调度在 `ham_web_core::card_review`；本模块只做视图与本地存储。
//! 现代风按设计板 `docs/design/modern/s9/src/pages/review.js` 落地（翻卡面板 + 掌握度 S 表 +
//! 滤波与队列），像素风沿用旧版单列布局。

mod cards_page;
mod flip_card;
mod mastery_panel;
mod queue_panel;

use ham_web_core::card_review::{Deck, S_LEVELS, Schedule};
use ham_web_core::glossary::GlossaryEntry;
use ham_web_core::morse::{DIGITS, LETTERS};
use ham_web_core::phonetic::PHONETIC;

use crate::data;
use crate::i18n::{t, tp};
use crate::pages::SLANG_CATEGORY;
use crate::util::storage;

pub use cards_page::CardsPage;

const KEY: &str = "card-review";
/// 莫尔斯卡片试听速度。
const MORSE_WPM: f64 = 18.0;

/// 页面上各面板共用的读数：`ham_web_core::card_review::DeckReading`（派生自复习进度与本轮队列）
/// 加上只跟翻到第几张有关的几项。
#[derive(Clone, Copy, Default, PartialEq, Eq)]
pub(super) struct DeckStats {
  /// 已学（有过一次复习记录）。
  pub learned: usize,
  /// 熟记（间隔 ≥ 21 天）。
  pub mature: usize,
  /// 卡组总张数。
  pub total: usize,
  /// 本轮队列总长。
  pub queue: usize,
  /// 本轮还没翻到的张数（含当前这张与「忘了」排回队尾的卡）。
  pub remaining: usize,
  /// 今日新卡还能引入几张。
  pub new_left: u32,
  /// **整个卡组**的平均 S 格（0–9，未学的卡按 S0 计），掌握度表盘的指针位置。
  pub avg_units: u8,
  /// 本轮队列按 S 级（0–9）的分布；索引即 S 格，值是张数。
  pub queue_levels: [usize; S_LEVELS],
}

/// 一张卡片的正反面。
#[derive(Clone, PartialEq)]
pub(super) struct Card {
  pub id: String,
  pub front: String,
  /// 正面的提示（如英文全称）。
  pub hint: Option<String>,
  pub back: String,
  pub detail: Option<String>,
  pub morse: Option<&'static str>,
  pub speak: Option<String>,
}

pub fn load_schedule() -> Schedule {
  storage::get_json(KEY).unwrap_or_default()
}

fn save_schedule(s: &Schedule) {
  storage::set_json(KEY, s);
}

fn is_qcode(e: &GlossaryEntry) -> bool {
  let t = e.term.as_str();
  t.len() == 3 && t.starts_with('Q') && t.is_ascii()
}

fn glossary_card(deck: Deck, e: &GlossaryEntry) -> Card {
  let front = match e.abbr.as_deref() {
    Some(a) if a != e.term => format!("{}（{a}）", e.term),
    _ => e.term.clone(),
  };
  Card {
    id: deck.card_id(&e.term),
    front,
    hint: None,
    back: e.desc.clone(),
    detail: e.en.clone(),
    morse: None,
    speak: None,
  }
}

async fn load_cards(deck: Deck) -> Vec<Card> {
  match deck {
    Deck::Phonetic => PHONETIC
      .iter()
      .map(|p| Card {
        id: deck.card_id(p.letter),
        front: p.letter.to_owned(),
        hint: None,
        back: p.word.to_owned(),
        detail: Some(p.pronunciation.to_owned()),
        morse: None,
        speak: Some(p.word.to_owned()),
      })
      .collect(),
    Deck::Morse => LETTERS
      .iter()
      .chain(DIGITS)
      .map(|m| Card {
        id: deck.card_id(m.ch),
        front: m.ch.to_owned(),
        hint: Some(t("exam.think-about-its-dots")),
        back: m
          .code
          .chars()
          .map(|c| if c == '.' { "•" } else { "—" })
          .collect::<Vec<_>>()
          .join(" "),
        detail: None,
        morse: Some(m.code),
        speak: None,
      })
      .collect(),
    Deck::QCode | Deck::Abbrev | Deck::Glossary => {
      let g = data::load_glossary().await;
      g.entries()
        .iter()
        .filter(|e| e.common)
        .filter(|e| {
          let slang = e.category_key() == SLANG_CATEGORY;
          match deck {
            Deck::QCode => slang && is_qcode(e),
            Deck::Abbrev => slang && e.term.is_ascii() && !is_qcode(e),
            _ => !slang,
          }
        })
        .map(|e| glossary_card(deck, e))
        .collect()
    }
  }
}

fn days_label(days: f64) -> String {
  if days <= 0.0 {
    t("exam.come-back-in-10")
  } else if days < 1.5 {
    t("exam.review-tomorrow")
  } else {
    tp(
      "common.review-again-in-days",
      days,
      &[&format!("{days:.0}")],
    )
  }
}
