//! 成就墙：已解锁优先、补足 6 枚的 QSL 卡 + 完整成就墙入口。

use ham_web_core::achievements::{ACHIEVEMENTS, Achievement};
use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::i18n::{t, tf};
use crate::kit_modern::{ModernPanelBody, ModernQslCard};
use crate::ui::{ButtonLink, Size, Variant};
use crate::util::local_day;

/// 墙上展示的成就枚数（3 列 × 2 行）。
const SHOWN: usize = 6;

/// 成就墙面板。
#[component]
pub(super) fn AwardsPanel(#[prop(into)] unlocked: Signal<Vec<&'static str>>) -> impl IntoView {
  let total = ACHIEVEMENTS.len();
  // 解锁时间由全局成就检测（`achievements::record_unlocks`）落盘；它上线前就已解锁的成就没有记录，日期显示「—」，不拿当前时间伪造。
  let times = crate::achievements::unlock_times();
  view! {
    <SectionCard
      title=Signal::derive(move || t("progress.awards-panel"))
      meta=ViewFn::from(move || {
        tf(
          "progress.awards-kicker",
          &[&unlocked.with(Vec::len).to_string(), &total.to_string()],
        )
      })
    >
      <ModernPanelBody stack=true class="gap-2.5">
        <div class="md-qsl-grid">
          {move || {
            let ids = unlocked.get();
            // 已解锁的排前面、不足 `SHOWN` 枚再用未解锁的补满；两段各自保持 `ACHIEVEMENTS` 的顺序。
            let (earned, locked): (Vec<&Achievement>, Vec<&Achievement>) = ACHIEVEMENTS
              .iter()
              .partition(|a| ids.contains(&a.id));
            earned
              .into_iter()
              .chain(locked)
              .take(SHOWN)
              .map(|a| {
                let earned = ids.contains(&a.id);
                let call = if earned {
                  a.id.to_uppercase()
                } else {
                  "—".to_owned()
                };
                let date = if earned {
                  times
                    .get(a.id)
                    .map_or_else(|| "—".to_owned(), |ms| local_day(*ms as f64))
                } else {
                  t("learning.locked")
                };
                let label = t(a.name);
                view! {
                  <ModernQslCard call=call date=date label=label earned=earned />
                }
              })
              .collect_view()
          }}
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p class="md-muted md-sm">{move || t("progress.awards-note")}</p>
          <ButtonLink href="/achievements" variant=Variant::Outline size=Size::Sm>
            {move || tf("progress.awards-all", &[&total.to_string()])}
          </ButtonLink>
        </div>
      </ModernPanelBody>
    </SectionCard>
  }
}
