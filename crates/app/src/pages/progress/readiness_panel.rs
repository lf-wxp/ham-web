//! 备考信号：最近几次常规模拟考的平均分折成 S 表（S9 = 合格线）。
//!
//! 与首页 `kit_modern::home::readiness` 同一口径（`rig_panel::s_units`）。题库 chip 是本面板
//! 自己的状态：它不该被页面下方「备考趋势」区的 chip 牵着走（那样首屏的读数会在用户没碰它时变）。

use std::sync::Arc;

use ham_web_core::Bank;
use ham_web_core::exam::ExamRule;
use ham_web_core::exam_history::{ExamRecord, RECENT, assess};
use ham_web_core::rig_panel::{S9, pass_ratio, s_units};
use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::i18n::{t, tf, tp};
use crate::kit_modern::{ModernPanelBody, SMeter};
use crate::ui::intl::decimal;
use crate::ui::{Chip, ChipGroup};

/// 备考信号面板。`history` 是全部考试历史，内部按题库过滤常规记录；`default_bank` 是初始题库。
#[component]
pub(super) fn ReadinessPanel(history: Arc<Vec<ExamRecord>>, default_bank: Bank) -> impl IntoView {
  let bank = RwSignal::new(default_bank);
  let units = Memo::new(move |_| {
    let bank = bank.get();
    let pass = pass_ratio(&ExamRule::of(bank));
    assess(&history, bank).map(|r| s_units(r.average / 100.0, pass))
  });
  let gap = move || match units.get() {
    Some(u) if u < S9 => {
      let n = u32::from(S9 - u);
      tp("home.s-gap", n as usize, &[&n.to_string()])
    }
    Some(_) => t("home.s-pass"),
    None => t("home.s-none"),
  };
  let note = move || {
    tf(
      "progress.readiness-note",
      &[
        &RECENT.to_string(),
        &decimal(ExamRule::of(bank.get()).pass_percent(), 0),
      ],
    )
  };
  view! {
    <SectionCard
      title=Signal::derive(move || t("home.readiness-panel"))
      meta=ViewFn::from(move || t("home.readiness-kicker"))
    >
      <ModernPanelBody stack=true class="gap-2.5">
        <ChipGroup
          value=Signal::derive(move || bank.get().as_str().to_owned())
          on_change=Callback::new(move |v: String| {
            if let Ok(b) = v.parse::<Bank>() {
              bank.set(b);
            }
          })
          aria_label=Signal::derive(move || t("exam.bank-class"))
        >
          {Bank::ALL
            .into_iter()
            .map(|b| {
              view! {
                <Chip value=b.as_str().to_owned()>
                  {move || tf("learning.class", &[&b.to_string()])}
                </Chip>
              }
            })
            .collect_view()}
        </ChipGroup>
        <SMeter
          units=Signal::derive(move || units.get())
          label=Signal::derive(move || t("home.readiness-signal"))
          pass_label=Signal::derive(move || t("home.readiness-kicker"))
        />
        <p class="md-smeter-note">{gap}</p>
        <p class="md-muted md-sm">{note}</p>
      </ModernPanelBody>
    </SectionCard>
  }
}
