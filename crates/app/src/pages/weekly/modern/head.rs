//! 周报页头：眉标 + 标题 + 副标题 + 范围注 + 「学习进度 →」。
//!
//! 设计板的页头把标签放在眉标行、链接放在标题行；现代页头只有一个操作区，
//! 所以这里只留一个次要出口（进度链），分享入口已经移到页面底部的分享面板。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::ui::{ButtonLink, Size, TextValue, Variant};

/// 周报页头。
#[component]
pub(super) fn WeeklyHead(range: TextValue) -> impl IntoView {
  let actions = ViewFn::from(move || {
    view! {
      <ButtonLink href="/progress" variant=Variant::Ghost size=Size::Sm>
        {move || t("learning.progress")}
      </ButtonLink>
    }
  });
  view! {
    <ModernPageHead
      kicker=TextValue::i18n("learning.weekly-kicker")
      title=Signal::derive(move || t("shell.weekly-report"))
      subtitle=Signal::derive(move || t("learning.two-week-answering-trend"))
      note=range
      actions=actions
    />
  }
}
