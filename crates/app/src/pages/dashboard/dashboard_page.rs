use leptos::prelude::*;

use crate::components::common::{PageContainer, PageHeader};
use crate::util::set_title;

use super::alert_card::AlertCard;
use super::flux_trend_card::FluxTrendCard;
use super::iss_card::IssCard;
use super::psk_card::PskrCard;
use super::solar_card::SolarCard;
use super::spots_card::SpotsCard;
use super::wanted_card::WantedCard;
use super::watch_card::WatchCard;
use crate::i18n::t;

#[component]
pub fn DashboardPage() -> impl IntoView {
  set_title("shell.live-dashboard");
  view! {
    <div class="min-h-svh animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.live-dashboard")
        subtitle=move || t("learning.solar-activity-alerts-dx")
      />

      <PageContainer class="space-y-4">
        <FluxTrendCard />
        <div class="grid gap-4 sm:grid-cols-2">
          <SolarCard />
          <AlertCard />
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <SpotsCard />
          <IssCard />
        </div>
        <WatchCard />
        <div class="grid gap-4 sm:grid-cols-2">
          <PskrCard />
          <WantedCard />
        </div>
        <p class="text-xs text-muted-foreground">
          {move || t("learning.tap-each-card-for")}
        </p>
      </PageContainer>
    </div>
  }
}
