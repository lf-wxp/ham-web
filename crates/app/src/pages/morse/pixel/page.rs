//! 像素风莫尔斯页外壳：`PageHeader` + `PageContainer` 包住原正文。

use leptos::prelude::*;

use super::super::signal_bars::SignalBars;
use super::body::MorseBody;
use crate::components::common::{PageContainer, PageHeader};
use crate::i18n::t;

#[component]
pub(crate) fn PixelMorsePage() -> impl IntoView {
  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.morse-code")
        subtitle=move || t("morse.international-morse-code-itu")
        actions=ViewFn::from(move || {
          view! {
            <SignalBars />
          }
        })
      />
      <PageContainer>
        <MorseBody />
      </PageContainer>
    </div>
  }
}
