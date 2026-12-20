//! 练习控制条：两枚角色 chip（我先呼叫 CQ / 我回应对方的 CQ）+「新一轮」。

use ham_web_core::ft8_practice::Role;
use leptos::prelude::*;

use crate::i18n::t;
use crate::ui::{Button, ChipToggle, Size, Variant};

#[component]
pub(super) fn PracticeControls(role: Memo<Role>, restart: Callback<Role>) -> impl IntoView {
  let calling = Signal::derive(move || role.get() == Role::CallingCq);
  let answering = Signal::derive(move || role.get() == Role::AnsweringCq);

  view! {
    <div class="md-ft8-bench-controls">
      <div
        class="md-ft8-roles"
        role="group"
        aria-label=move || t("knowledge.ft8-roles-label")
      >
        <ChipToggle
          active=calling
          class="md-ft8-role"
          on_change=Callback::new(move |_| restart.run(Role::CallingCq))
        >
          {move || t("radio.practice-role-calling")}
        </ChipToggle>
        <ChipToggle
          active=answering
          class="md-ft8-role"
          on_change=Callback::new(move |_| restart.run(Role::AnsweringCq))
        >
          {move || t("radio.practice-role-answering")}
        </ChipToggle>
      </div>
      <Button
        variant=Variant::Outline
        size=Size::Sm
        class="md-ft8-newbtn"
        on_click=Callback::new(move |_| restart.run(role.get_untracked()))
      >
        {move || t("radio.practice-new")}
      </Button>
    </div>
  }
}
