//! 像素风通联实务页：旧版五张卡片（三张字段表 + 两组圆点要点）。

use ham_web_core::operating::{
  CONTACT_STEPS, GROUNDING_TIPS, LOG_FIELDS, QSL_FIELDS, REPEATER_TIPS,
};
use leptos::prelude::*;

use super::field_list::FieldList;
use super::tip_list::TipList;
use crate::components::common::{PageContainer, PageHeader};
use crate::i18n::t;

#[component]
pub(super) fn PixelOperatingPage() -> impl IntoView {
  view! {
    <div class="animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.operating-practice")
        subtitle=move || t("knowledge.contact-procedure-log-qsl")
      />

      <PageContainer>
        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("knowledge.standard-contact-procedure")}</h2>
          <FieldList fields=CONTACT_STEPS />
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("knowledge.qso-log-fields")}</h2>
          <FieldList fields=LOG_FIELDS />
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("knowledge.qsl-card-information")}</h2>
          <FieldList fields=QSL_FIELDS />
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("knowledge.repeater-usage-notes")}</h2>
          <TipList tips=REPEATER_TIPS />
        </section>

        <section class=crate::kit::card_class()>
          <h2 class=crate::kit::card_title_class()>{move || t("shell.grounding-lightning")}</h2>
          <TipList tips=GROUNDING_TIPS />
        </section>
      </PageContainer>
    </div>
  }
}
