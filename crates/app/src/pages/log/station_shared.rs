//! 台站档案的共享操作：两套皮肤的本台信息面板共用。
//!
//! 面板只画 DOM；计数、增删与字段写入的语义在这里写一遍，避免两套皮肤各改各的。

use leptos::prelude::*;

use crate::i18n::{t, tf};

use super::log_helpers::station_title;
use super::{Logbook, Removal, StationBook, StationProfile};

/// 当前台站名下有多少条通联（面板读数与删除前的提示）。
pub(super) fn station_entry_count(book: &StationBook, logbook: &Logbook) -> usize {
  let active = book.active().id;
  logbook
    .entries
    .iter()
    .filter(|e| book.of_entry(e).id == active)
    .count()
}

/// 字段编辑入口：改的是**当前档案**的同名字段。
pub(super) fn station_field_editor(
  book: RwSignal<StationBook>,
) -> impl Fn(fn(&mut StationProfile, String)) -> Callback<String> + Copy {
  move |set| {
    Callback::new(move |v: String| {
      book.update(|b| {
        let id = b.active_id;
        if let Some(p) = b.profiles.iter_mut().find(|p| p.id == id) {
          set(p, v);
        }
      });
    })
  }
}

/// 新增 / 删除当前台站，并返回当前台站的通联条数（只随当前台站与台站 id 列表变化重算）。
pub(super) fn use_station_actions(
  book: RwSignal<StationBook>,
  logbook: RwSignal<Logbook>,
) -> (Memo<usize>, Callback<()>, Callback<()>) {
  // 计数只取决于「当前台站是谁 + 有哪些台站」，与台站档案里的文字无关：打字不会重算。
  let identity = Memo::new(move |_| {
    book.with(|b| {
      (
        b.active_id,
        b.profiles.iter().map(|p| p.id).collect::<Vec<_>>(),
      )
    })
  });
  let count = Memo::new(move |_| {
    identity.track();
    book.with_untracked(|b| logbook.with(|lb| station_entry_count(b, lb)))
  });

  let add = Callback::new(move |()| {
    book.update(|b| {
      let id = b.add("");
      b.set_active(id);
    });
  });

  let remove = Callback::new(move |()| {
    let (id, title) = {
      let b = book.get_untracked();
      (b.active().id, station_title(b.active()))
    };
    let msg = tf(
      "log.station-remove-confirm",
      &[&title, &count.get_untracked().to_string()],
    );
    crate::ui::confirm(
      msg,
      "",
      t("log.station-remove"),
      crate::ui::ConfirmTone::Danger,
      Callback::new(move |_| {
        let mut outcome = Removal::Removed;
        book.update(|b| outcome = b.remove(id));
        if outcome == Removal::LastStation {
          crate::ui::push_error(t("log.station-keep-at-least-one"));
        }
      }),
    );
  });

  (count, add, remove)
}
