//! 表单编辑不会覆盖上次生成的快照；仅当竞赛确实改变时，才让下载与预览一起失效。

use std::sync::Arc;

use ham_web_core::contest::{CONTESTS, CabrilloHeader, CabrilloOutput, contest};
use leptos::prelude::*;

use super::labels::{toast_generated_text, toast_switched_text};
use crate::pages::log::{Logbook, use_log_store};
use crate::ui::{push_info, push_success};
use crate::util::download_text;

#[derive(Clone, Copy)]
pub(super) struct Generator {
  pub callsign: RwSignal<String>,
  pub operator: RwSignal<String>,
  pub grid: RwSignal<String>,
  pub contest_id: RwSignal<String>,
  pub generated: RwSignal<Option<Arc<CabrilloOutput>>>,
  pub tagged_count: Memo<usize>,
  logbook: RwSignal<Logbook>,
}

impl Generator {
  pub fn new() -> Self {
    let store = use_log_store();
    let station = store.active_station_untracked();
    let logbook = store.logbook;
    let contest_id = RwSignal::new(CONTESTS[0].id.to_owned());
    let tagged_count = Memo::new(move |_| {
      let id = contest_id.read();
      logbook.with(|lb| lb.entries.iter().filter(|e| e.contest_id == *id).count())
    });
    Self {
      callsign: RwSignal::new(station.callsign),
      operator: RwSignal::new(station.operator),
      grid: RwSignal::new(station.gridsquare),
      contest_id,
      generated: RwSignal::new(None),
      tagged_count,
      logbook,
    }
  }

  pub fn select(self, id: String) {
    let Some(def) = contest(&id) else { return };
    if self.contest_id.with_untracked(|current| *current == id) {
      return;
    }
    self.contest_id.set(id);
    self.generated.set(None);
    push_info(toast_switched_text(def.name));
  }

  pub fn generate(self) {
    let Some(def) = self.contest_id.with_untracked(|id| contest(id)) else {
      return;
    };
    let header = CabrilloHeader {
      callsign: self.callsign.get_untracked(),
      operators: self.operator.get_untracked(),
      grid: self.grid.get_untracked(),
      ..Default::default()
    };
    let out = self
      .logbook
      .with_untracked(|lb| CabrilloOutput::from_log(def, &header, &lb.entries));
    let lines = out.line_count();
    self.generated.set(Some(Arc::new(out)));
    push_success(toast_generated_text(def.id, lines));
  }

  pub fn download(self) {
    if let Some(out) = self.generated.get_untracked() {
      download_text(&format!("{}.cbr", out.contest_id), out.text(), "text/plain");
    }
  }
}
