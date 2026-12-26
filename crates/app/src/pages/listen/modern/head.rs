//! 页头：眉标 + 标题 + 副标题（设计板的 `BROWSER SPEECH` / `SETTINGS SAVED` 标签按
//! 「设计期说明文字不进产品页」的口径不进产品；设置自动保存由调谐面板的注说明）。

use leptos::prelude::*;

use crate::i18n::t;
use crate::kit_modern::ModernPageHead;
use crate::ui::TextValue;

#[component]
pub(super) fn ListenHead() -> impl IntoView {
  view! {
    <ModernPageHead
      kicker=TextValue::i18n("exam.listen-kicker")
      title=Signal::derive(move || t("shell.listening"))
      subtitle=Signal::derive(move || t("exam.reads-the-question-and"))
    />
  }
}
