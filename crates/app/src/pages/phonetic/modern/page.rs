//! 现代风字母解释法页：页头 + 用法条 + 拼读册 / 听辨台。

use leptos::prelude::*;

use super::head::PhoneticHead;
use super::listen::PhoneticListen;
use super::manual::PhoneticManual;
use super::usage::PhoneticUsage;
use crate::components::common::StickyPanel;
use crate::i18n::t;

#[component]
pub(crate) fn ModernPhoneticPage() -> impl IntoView {
  view! {
    <div class="md-root">
      <div class="md-page md-phon-page">
        <PhoneticHead />
        <PhoneticUsage />
        <div class="md-phon-grid">
          <PhoneticManual />
          <aside class="md-phon-side" aria-label=move || t("morse.phonetic-listen-name")>
            <StickyPanel class="md-phon-side-sticky" offset=14.0>
              <PhoneticListen />
            </StickyPanel>
          </aside>
        </div>
      </div>
    </div>
  }
}
