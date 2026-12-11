//! 题库范围行（页头第二行）：`题库` 标签 + A/B/C 三枚胶囊 + 切换说明。
//!
//! 窄屏整行常显、不折进「更多选项」—— 这是本页唯一的范围筛选（设计板 §2.5）。
//! 切换走 `?bank=` 导航：重新抽题并清空本轮。**答题中**切换会丢掉已作答的内容，
//! 所以先走全站的确认框；其它节拍（简报 / 结算 / 复盘）没有要保护的进行中作答，直接切。
//! 说明文字在所有宽度都保留 —— 手机上它就是误触时唯一的提示。

use ham_web_core::Bank;
use leptos::prelude::*;

use crate::i18n::{bank_class, t};
use crate::ui::{Chip, ChipGroup, ConfirmTone, confirm};

use super::super::DailyState;

/// 题库范围行。
#[component]
pub(super) fn BankScope(state: DailyState) -> impl IntoView {
  let on_change = Callback::new(move |value: String| {
    if value == state.bank.get_untracked().as_str() {
      return;
    }
    if !state.started.get_untracked() {
      state.navigate_bank.run(value);
      return;
    }
    confirm(
      t("learning.daily-switch-bank-title"),
      t("learning.daily-switching-bank-resets"),
      t("learning.daily-switch-bank-confirm"),
      ConfirmTone::Danger,
      Callback::new(move |()| state.navigate_bank.run(value.clone())),
    );
  });

  view! {
    <div class="md-daily-scope">
      <span class="md-label">{move || t("exam.bank")}</span>
      <ChipGroup
        value=Signal::derive(move || state.bank.get().as_str().to_owned())
        on_change=on_change
        aria_label=Signal::derive(move || t("exam.bank-class"))
      >
        {Bank::ALL
          .into_iter()
          .map(|bank| {
            view! {
              <Chip value=bank.as_str().to_string()>
                {move || bank_class(bank.as_str())}
              </Chip>
            }
          })
          .collect_view()}
      </ChipGroup>
      <span class="md-daily-scope-note">
        {move || t("learning.daily-switching-bank-resets")}
      </span>
    </div>
  }
}
