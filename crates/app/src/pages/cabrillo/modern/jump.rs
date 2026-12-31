//! 索引先于两个延迟面板挂载。面板就绪后补做最后一次跳转，不依赖帧数或固定延时。

use leptos::prelude::*;

use crate::util::{HighlightTimer, clear_section_jump_marks, jump_to_marked_section};

pub(super) const GENERATE_ID: &str = "cb-generate";
pub(super) const ANATOMY_ID: &str = "cb-anatomy";
pub(super) const HEADER_ID: &str = "cb-header";
pub(super) const QSO_ID: &str = "cb-qso";
pub(super) const SCORE_ID: &str = "cb-score";
pub(super) const SUBMIT_ID: &str = "cb-submit";

const INDEX_ROW: &str = ".md-cb-index-row";
const SECTION_MARKS: &str = ".md-cb-gen, .md-cb-anatomy, .md-cb-zone, .md-cb-score, .md-cb-submit";

#[derive(Clone, Copy)]
pub(super) struct SectionJumps {
  pub request: Callback<&'static str>,
  pending: StoredValue<Option<&'static str>>,
}

impl SectionJumps {
  pub fn new() -> Self {
    let pending = StoredValue::new(None);
    let timer = HighlightTimer::new(2000, || clear_section_jump_marks(INDEX_ROW, SECTION_MARKS));
    let request = Callback::new(move |id: &'static str| {
      if jump_to_marked_section(id, INDEX_ROW, SECTION_MARKS, ".md-cb-index") {
        pending.set_value(None);
        timer.arm();
      } else {
        pending.set_value(Some(id));
      }
    });
    Self { request, pending }
  }

  pub fn retry_on_mount(self) {
    // Effect 在本面板的 DOM 插入后执行一次，随面板卸载；另一面板还未就绪时请求仍保留。
    Effect::new(move |_| {
      if let Some(id) = self.pending.get_value() {
        self.request.run(id);
      }
    });
  }
}
