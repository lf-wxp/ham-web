//! 页头：眉标 + 标题 + 副标题 + 题库范围行（设计板的签名徽标不进产品页）。

use leptos::prelude::*;

use super::FlashState;
use super::scope::FlashScope;
use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::ui::TextValue;

#[component]
pub(super) fn FlashHead(state: FlashState) -> impl IntoView {
  view! {
    <ModernPageHead
      kicker=TextValue::i18n("exam.flashcards-kicker")
      title=Signal::derive(move || t("shell.flashcards"))
      subtitle=Signal::derive(move || t("exam.quick-review-self-rate"))
    >
      <FlashScope state=state />
    </ModernPageHead>
  }
}
