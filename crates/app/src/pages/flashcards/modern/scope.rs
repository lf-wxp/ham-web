//! 页头题库范围行：`题库` 标签 + A/B/C 胶囊 + 切换说明；切换后提示重新洗牌与清零。
//!
//! 只在现代风调用（像素风沿用旧版页头操作区，不弹 Toast）。

use ham_web_core::Bank;
use leptos::prelude::*;

use super::FlashState;
use crate::i18n::{bank_class, t};
use crate::ui::{Chip, ChipGroup, push_info};

#[component]
pub(super) fn FlashScope(state: FlashState) -> impl IntoView {
  view! {
    <div class="md-flash-scope">
      <span class="md-label">{move || t("exam.bank")}</span>
      <ChipGroup
        value=Signal::derive(move || state.bank.get().as_str().to_owned())
        on_change=Callback::new(move |v: String| {
          if let Ok(b) = v.parse::<Bank>() {
            state.switch_bank.run(b);
            push_info(t("exam.flashcards-switch-toast"));
          }
        })
        aria_label=Signal::derive(move || t("exam.bank-class"))
      >
        {Bank::ALL
          .into_iter()
          .map(|b| {
            view! {
              <Chip value=b.as_str().to_string()>
                {move || bank_class(b.as_str())}
              </Chip>
            }
          })
          .collect_view()}
      </ChipGroup>
      <span class="md-flash-scope-note">
        {move || t("exam.flashcards-switch-reset")}
      </span>
    </div>
  }
}
