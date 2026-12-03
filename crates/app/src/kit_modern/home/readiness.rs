//! 首页「备考信号」：把最近几次常规模拟考试的平均分折成 S 表（S9 = 合格线）。
//!
//! 与像素首页主显示屏的 S 表同一套口径（`ham_web_core::rig_panel`），只是换成现代风的
//! 半圆表盘。读数跟着首页选中的题库走：切 BAND 后立刻重算，不需要重新进页面。

use ham_web_core::Bank;
use ham_web_core::exam::ExamRule;
use ham_web_core::exam_history::assess;
use ham_web_core::rig_panel::{S9, pass_ratio, s_units};
use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::i18n::{t, tp};

use crate::kit_modern::SMeter;

#[component]
pub(super) fn Readiness(bank: RwSignal<Bank>) -> impl IntoView {
  let units = Memo::new(move |_| {
    let bank = bank.get();
    let pass = pass_ratio(&ExamRule::of(bank));
    assess(&crate::exam_history::load(), bank).map(|r| s_units(r.average / 100.0, pass))
  });

  let gap = move || match units.get() {
    Some(u) if u < S9 => {
      let n = u32::from(S9 - u);
      tp("home.s-gap", n as usize, &[&n.to_string()])
    }
    Some(_) => t("home.s-pass"),
    None => t("home.s-none"),
  };

  view! {
    <SectionCard
      title=Signal::derive(move || t("home.readiness-panel"))
      meta=ViewFn::from(move || t("home.readiness-kicker"))
    >
      <div class="md-home-panel-body md-smeter-panel">
        // 设计板的表盘上方有一行与面板标题同文的小标签（`F.meter` 的 `F.label`）。
        // 标题栏已经是这个名字，所以它对读屏隐藏，只保留版式。
        <span class="md-label" aria-hidden="true">{move || t("home.readiness-panel")}</span>
        <SMeter
          units=Signal::derive(move || units.get())
          label=Signal::derive(move || t("home.readiness-signal"))
          pass_label=Signal::derive(move || t("home.readiness-kicker"))
        />
        <p class="md-smeter-note">{gap}</p>
      </div>
    </SectionCard>
  }
}
