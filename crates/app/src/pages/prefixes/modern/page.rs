//! 现代风呼号前缀页：页头 + 吸顶大洲索引 + 连续前缀登记册 + 分区测验。

use leptos::prelude::*;

use super::drill::ZoneDrill;
use super::head::PrefixesHead;
use super::index::PrefixIndex;
use super::register::PrefixRegister;
use super::{HIGHLIGHT_MS, PrefixJump, clear_region_marks, jump_to_drill, jump_to_region};
use crate::util::HighlightTimer;

#[component]
pub(crate) fn ModernPrefixes() -> impl IntoView {
  let timer = HighlightTimer::new(HIGHLIGHT_MS, clear_region_marks);

  let on_jump = Callback::new(move |target: PrefixJump| {
    timer.clear();
    clear_region_marks();
    match target {
      PrefixJump::Region(index) => {
        if jump_to_region(index) {
          timer.arm();
        }
      }
      PrefixJump::Drill => {
        let _ = jump_to_drill();
      }
    }
  });

  view! {
    <div class="md-root">
      <div class="md-page md-pfx-page">
        <PrefixesHead />
        <PrefixIndex on_jump=on_jump />
        <PrefixRegister />
        <ZoneDrill />
      </div>
    </div>
  }
}
