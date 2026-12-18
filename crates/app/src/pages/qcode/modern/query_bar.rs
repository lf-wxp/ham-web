//! 吸顶查询条：搜索、常用 / 全部、当前命中与三组跳转收在同一条里。
//!
//! 桌面与 ≥720 吸顶（`StickyPanel` 是页内第二根吸顶栏的唯一来源），窄屏取消吸顶由
//! `14-qcode.css` 的层外规则负责。计数全部由三组 `Memo` 派生，不写死 22 / 35 / 2 / 59 / 187。

use leptos::prelude::*;
use wasm_bindgen::JsCast;

use crate::components::common::StickyPanel;
use crate::i18n::t;
use crate::kit_modern::{MIcon, ModernChipLink, ModernIcon, ModernInput};
use crate::ui::{Chip, ChipGroup};

use super::{DRILL, GROUP_ABBR, GROUP_PHRASE, GROUP_Q, QUERY};

/// 页内跳转：拦下默认的 `#hash` 导航（路由器会把它当成一次换页），按吸顶层的实际下沿
/// 滚动；查询条本身也是吸顶的，量出它的高度一起让位。
///
/// 只接管「普通左键点击」：带修饰键（新标签 / 新窗口 / 下载）与中键放行给浏览器，
/// 否则 `<a>` 「可中键新开、可复制地址」的语义就名存实亡。
fn jump(id: &'static str) -> Callback<web_sys::MouseEvent> {
  Callback::new(move |e: web_sys::MouseEvent| {
    if e.button() != 0 || e.ctrl_key() || e.meta_key() || e.shift_key() || e.alt_key() {
      return;
    }
    e.prevent_default();
    let Some(target) = crate::util::document().get_element_by_id(id) else {
      return;
    };
    let extra = crate::util::document()
      .get_element_by_id(QUERY)
      .map_or(0.0, |panel| {
        // 吸顶的是 `StickyPanel` 的外壳；窄屏（<720）它是 static，此时不需要额外让位。
        let pinned = panel
          .parent_element()
          .and_then(|dock| {
            crate::util::window()
              .get_computed_style(&dock)
              .ok()
              .flatten()
          })
          .is_some_and(|style| {
            style
              .get_property_value("position")
              .is_ok_and(|position| position == "sticky")
          });
        if pinned {
          panel.get_bounding_client_rect().height() + 8.0
        } else {
          0.0
        }
      });
    // 焦点交给目标（`tabindex="-1"`）：拦下默认锚点后，键盘 / 读屏的「顺序焦点起点」
    // 仍留在查询条里。聚焦不触发滚动（`preventScroll`），否则会先瞬时跳到目标、冲掉
    // 随后按吸顶下沿算的平滑滚动。
    if let Ok(el) = target.clone().dyn_into::<web_sys::HtmlElement>() {
      crate::util::focus_without_scroll(&el);
    }
    crate::util::scroll_to_element_below(&target, extra);
  })
}

/// 查询条。
#[component]
pub(super) fn QueryBar(
  kw: RwSignal<String>,
  common_only: RwSignal<bool>,
  /// 简语总条数（分母）。
  total: usize,
  /// 常用简语条数（「常用」胶囊的计数）。
  common_total: usize,
  q_count: Signal<usize>,
  abbr_count: Signal<usize>,
  phrase_count: Signal<usize>,
  /// 三组当前命中之和。
  hit: Signal<usize>,
) -> impl IntoView {
  let scope = Signal::derive(move || {
    if common_only.get() {
      "common".to_owned()
    } else {
      "all".to_owned()
    }
  });
  view! {
    <StickyPanel class="md-qcode-dock">
      <section id=QUERY class="md-qcode-query">
        <div class="md-qcode-query-top">
          <ModernInput
            value=kw
            on_input=Callback::new(move |v: String| kw.set(v))
            kind="search"
            placeholder=Signal::derive(move || t("knowledge.search-code-meaning"))
            aria_label=Signal::derive(move || t("knowledge.qcode-search-label"))
            prefix=ViewFn::from(|| view! { <ModernIcon kind=MIcon::Search /> })
            class="md-qcode-search"
          />

          <div class="md-qcode-scope">
            <ChipGroup
              value=scope
              on_change=Callback::new(move |v: String| common_only.set(v == "common"))
              aria_label=Signal::derive(move || t("knowledge.qcode-scope-label"))
            >
              <Chip value="common".to_owned() count=Signal::derive(move || common_total)>
                {move || t("knowledge.common")}
              </Chip>
              <Chip value="all".to_owned() count=Signal::derive(move || total)>
                {move || t("exam.all")}
              </Chip>
            </ChipGroup>
          </div>

          <div class="md-qcode-hit" role="status" aria-live="polite" aria-atomic="true">
            <span class="md-label">{move || t("knowledge.current-matches")}</span>
            <b class="md-qcode-hit-value">{move || hit.get()}</b>
            <span class="md-qcode-hit-den">" / " {total}</span>
          </div>
        </div>

        <div class="md-qcode-query-bottom">
          <span class="md-label">{move || t("knowledge.qcode-jump")}</span>
          <ModernChipLink
            href=format!("#{}", GROUP_Q)
            count=Signal::derive(move || q_count.get())
            on_click=jump(GROUP_Q)
          >
            {move || t("knowledge.q-codes")}
          </ModernChipLink>
          <ModernChipLink
            href=format!("#{}", GROUP_ABBR)
            count=Signal::derive(move || abbr_count.get())
            on_click=jump(GROUP_ABBR)
          >
            {move || t("knowledge.contact-abbreviations")}
          </ModernChipLink>
          <ModernChipLink
            href=format!("#{}", GROUP_PHRASE)
            count=Signal::derive(move || phrase_count.get())
            on_click=jump(GROUP_PHRASE)
          >
            {move || t("knowledge.contact-phrases")}
          </ModernChipLink>
          <ModernChipLink href=format!("#{}", DRILL) on_click=jump(DRILL)>
            {move || t("shell.practice")}
          </ModernChipLink>
          <span class="md-qcode-note">{move || t("knowledge.qcode-typeahead-note")}</span>
        </div>
      </section>
    </StickyPanel>
  }
}
