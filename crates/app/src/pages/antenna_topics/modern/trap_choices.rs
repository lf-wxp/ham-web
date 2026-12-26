//! 02 四种替代做法：2 × 2 四张卡（陷阱 / 扇形 / 跳线 / 天调 + 开线馈线）。

use ham_web_core::antenna_topics::ATP_TRAP_CHOICES;
use leptos::prelude::*;

use super::trap_choice_card::AtpTrapChoiceCard;

#[component]
pub(super) fn AtpTrapChoices() -> impl IntoView {
  let cards = ATP_TRAP_CHOICES
    .iter()
    .enumerate()
    .map(|(index, choice)| view! { <AtpTrapChoiceCard index=index choice=choice /> })
    .collect_view();
  view! { <div class="md-atp-choices">{cards}</div> }
}
