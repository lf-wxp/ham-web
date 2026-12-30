//! 03 双身份证：公众对讲机（绿）与业余手台（金）两张身份卡并排，`<720` 单列。

use leptos::prelude::*;

use super::ham_card::ChmHamCard;
use super::pmr_card::ChmPmrCard;

#[component]
pub(super) fn ChmIdCards() -> impl IntoView {
  view! {
    <div class="md-chm-ids">
      <ChmPmrCard />
      <ChmHamCard />
    </div>
  }
}
