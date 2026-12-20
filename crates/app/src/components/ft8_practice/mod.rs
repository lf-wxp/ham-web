//! FT8 通话练习（`/ft8`）：两套皮肤共用开局、提交与反馈，各自渲染视图。

mod practice_card;
mod texts;

use ham_web_core::ft8_practice::{Role, Scenario, Session, Verdict};
use leptos::prelude::*;

pub use practice_card::Ft8Practice;
pub(crate) use texts::{kind_name, mistake_text};

use crate::pages::log::use_log_store;

pub(crate) struct Practice {
  pub session: RwSignal<Session>,
  pub role: Memo<Role>,
  pub finished: Memo<bool>,
  pub input: RwSignal<String>,
  pub feedback: RwSignal<Option<Verdict>>,
  pub restart: Callback<Role>,
  pub send: Callback<String>,
}

pub(crate) fn use_practice() -> Practice {
  let store = use_log_store();
  // 每轮开始时取台站快照，避免练习中途修改台站导致报文和记录不一致。
  let new_session = move |role| {
    let me = store.active_station_untracked();
    Session::new(Scenario::generate(
      js_sys::Date::now() as u64,
      role,
      &me.callsign,
      &me.gridsquare,
    ))
  };
  let session = RwSignal::new(new_session(Role::AnsweringCq));
  let input = RwSignal::new(String::new());
  // 只存判分结果，切语言时由视图重新翻译，不能在提交时固化错误说明。
  let feedback = RwSignal::new(None);
  let restart = Callback::new(move |role| {
    session.set(new_session(role));
    feedback.set(None);
    input.set(String::new());
  });
  let send = Callback::new(move |reply: String| {
    if let Some(verdict) = session.try_update(|s| s.answer(&reply)) {
      if matches!(verdict, Verdict::Correct { .. }) {
        input.set(String::new());
      }
      feedback.set(Some(verdict));
    }
  });
  Practice {
    session,
    role: Memo::new(move |_| session.with(|s| s.scenario().role)),
    finished: Memo::new(move |_| session.with(Session::finished)),
    input,
    feedback,
    restart,
    send,
  }
}
