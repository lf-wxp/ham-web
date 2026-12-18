//! 法规原文库（现代风）：页头 → 目录 + 两卷法典 → 溯源。
//!
//! 两卷共用一个条文上限，按原文顺序追加，避免第二卷先出现后又被第一卷顶走。

use ham_web_core::radio_law::{articles, laws};
use leptos::prelude::*;
use leptos_router::hooks::use_location;

use super::head::RadioLawHead;
use super::index::LawIndex;
use super::volume::LawVolume;
use super::{HIGHLIGHT_MS, clear_article_marks, jump_to_article};
use crate::after_paint::grow_cap;
use crate::kit_modern::ModernProvenance;
use crate::util::{HighlightTimer, decode_uri_component};

#[component]
pub(crate) fn ModernRadioLawPage() -> impl IntoView {
  let cap = RwSignal::new(5usize);
  let mut total = 0;
  let timer = HighlightTimer::new(HIGHLIGHT_MS, clear_article_marks);
  // 跨路径时地址栏晚于新视图更新；同步读取路由初值，避免首个 Effect 覆盖先到的目录点击。
  let hash = use_location().hash;
  let route_target = move || {
    hash.with(|h| {
      h.strip_prefix('#')
        .filter(|id| !id.is_empty())
        .map(decode_uri_component)
    })
  };
  let pending = RwSignal::new(untrack(route_target));
  let on_jump = Callback::new(move |id: String| {
    timer.clear();
    clear_article_marks();
    pending.set(Some(id));
  });

  let volumes = laws()
    .iter()
    .enumerate()
    .map(|(index, law)| {
      let offset = total;
      total += articles(law.key).len();
      let ready = Memo::new(move |_| cap.get() > offset);
      move || {
        ready.get().then(|| {
          view! {
            <LawVolume index=index law=law on_jump=on_jump offset=offset cap=cap />
          }
        })
      }
    })
    .collect_view();
  grow_cap(cap, 12, move || total);

  Effect::watch(
    route_target,
    move |target, _, _| {
      timer.clear();
      clear_article_marks();
      pending.set(target.clone());
    },
    false,
  );

  // 未补齐时目标可能不存在，或下方还不够一屏，浏览器会截短滚动距离。
  // 等最后一批写入 DOM 和路由回顶完成，下一帧只消费最后一次跳转；卸载后自动失效。
  Effect::new(move |_| {
    if pending.with(Option::is_none) || cap.get() < total {
      return;
    }
    request_animation_frame(move || {
      if let Some(Some(id)) = pending.try_update(Option::take)
        && jump_to_article(&id)
      {
        timer.arm();
      }
    });
  });

  view! {
    <div class="md-root">
      <div class="md-page md-rl-page">
        <RadioLawHead />
        <div class="md-rl-body">
          <LawIndex on_jump=on_jump />
          <section class="md-rl-volumes" aria-busy=move || (cap.get() < total).then_some("true")>
            {volumes}
          </section>
        </div>
        <ModernProvenance domain="radio-law" />
      </div>
    </div>
  }
}
