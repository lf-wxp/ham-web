//! 现代风顶栏：56px 细栏 + 纯文字链接 + 一个入口抽屉。
//!
//! 与像素风的 `nav_bar.rs` 是两套实现：
//! - 像素风：64px HUD 横栏、硬投影、三段「分组侧栏 + 条目区」下拉、右侧 HUD 徽章；
//! - 现代风：无投影、无 HUD，导航是一项一条文字链接，其余的塞进右侧抽屉；图标只用
//!   `kit_modern::icons` 的线性图标集（不碰 `icons/pixel` 的 24px 点阵图）。
//!
//! 链接行里**没有「首页」**：左侧站标就是首页入口（与像素风顶栏同一口径），再列一次只会
//! 把其余入口往右挤。窄屏的底部 dock 仍保留「首页」—— 那一档站标旁边没有导航。

use leptos::ev;
use leptos::prelude::*;
use leptos_router::hooks::use_location;
use send_wrapper::SendWrapper;
use wasm_bindgen::JsCast;

use crate::components::search_dialog::SearchOpen;
use crate::i18n::t;

use super::settings::ModernSettings;
use super::{MIcon, ModernIcon};

#[component]
pub fn ModernNav() -> impl IntoView {
  let location = use_location();
  let menu_open = RwSignal::new(false);
  let settings_open = RwSignal::new(false);
  let palette_open = RwSignal::new(false);
  // 站内搜索与像素风同一个弹层（`components/search_dialog.rs`）：状态由 App 层提供，
  // 现代风的顶栏按钮与 `/` 都只是它的入口。
  let SearchOpen(search_open) = expect_context::<SearchOpen>();

  // 全局「/」快捷键：与像素风同一条约定（输入框里不劫持）。调谐台因此只留 `⌘K`。
  let search_handle = window_event_listener(ev::keydown, move |e| {
    let typing = e
      .target()
      .and_then(|t| t.dyn_into::<web_sys::HtmlElement>().ok())
      .map(|el| {
        let tag = el.tag_name().to_lowercase();
        tag == "input" || tag == "textarea" || el.is_content_editable()
      })
      .unwrap_or(false);
    // `/` 是「搜索」不是输入：带 Ctrl / ⌘ / Alt 的组合（浏览器自己的快捷键）与按住连发都不算；
    // 已有弹层打开时也不叠开第二层搜索（焦点在弹层按钮上按 `/` 会开出叠在上面的搜索）。
    let plain = !e.ctrl_key() && !e.meta_key() && !e.alt_key() && !e.repeat();
    if !typing && plain && e.key() == "/" && !crate::focus::has_open_modal() {
      e.prevent_default();
      search_open.set(true);
    }
  });
  let search_handle = SendWrapper::new(Some(search_handle));
  on_cleanup(move || {
    if let Some(h) = search_handle.take() {
      h.remove();
    }
  });

  // Esc 关闭菜单由菜单壳（`Sheet`）的 `use_escape_close` 负责（同一个 `menu_open`），这里不重复挂。
  let current = move |href: &'static str| {
    if location.pathname.get() == href {
      "page"
    } else {
      "false"
    }
  };
  // 当前页不在链接行覆盖的入口里时，「更多」沿用导航的当前项下划线。
  // `/` 也算在内：首页由站标承担，链接行里没有「首页」，不该把「更多」点亮。
  let here = move || {
    let path = location.pathname.get();
    !matches!(
      path.as_str(),
      "/" | "/practice" | "/reference" | "/tools" | "/log"
    )
  };

  view! {
    // 阅读进度条：scroll-driven animation，纯 CSS（不支持的浏览器只是不显示）。
    <div class="md-scroll-progress" aria-hidden="true"></div>
    // `data-nav`：自绘窗口滚动条从这里下沿开始（`ui/scrollbar.rs`），与像素风顶栏同一契约。
    <nav class="md-nav" data-nav aria-label=move || t("shell.main-navigation")>
      <div class="md-nav-inner">
        // `aria-label`：窄屏（<360）会把品牌**文字**收掉、只留站标，而站标本身是 `aria-hidden` 的
        // 装饰图标 —— 没有这一条，链接就成了无名链接。标签与文字同源，切语言跟着变。
        <a class="md-brand" href="/" aria-label=move || t("shell.amateur-radio")>
          // 站标：设计板 `F.brand` 的同心环 + 双侧弧线（信号辐射），不套实心方块 ——
          // 22px 尺寸下只有线条能在暗底上保持轮廓，实心底会让整枚标记变成一团白点。
          <span class="md-brand-mark" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 28 28" fill="none">
              <circle cx="14" cy="14" r="2.4" fill="var(--md-accent)" />
              <circle cx="14" cy="14" r="6" stroke="var(--md-blue)" stroke-width="1" />
              <path
                d="M6.5 6.5a10.6 10.6 0 0 0 0 15M21.5 6.5a10.6 10.6 0 0 1 0 15"
                stroke="var(--md-accent)"
                stroke-width="1"
              />
            </svg>
          </span>
          <span class="md-brand-text">{move || t("shell.amateur-radio")}</span>
        </a>

        <div class="md-nav-list">
          <a class="md-nav-link" href="/practice" aria-current=move || current("/practice")>
            {move || t("shell.practice")}
          </a>
          <a class="md-nav-link" href="/reference" aria-current=move || current("/reference")>
            {move || t("shell.knowledge")}
          </a>
          <a class="md-nav-link" href="/tools" aria-current=move || current("/tools")>
            {move || t("shell.tools")}
          </a>
          // 768–899（平板竖屏 / 小横屏）是紧凑档：这一项收进「更多」面板
          // （面板里本来就有通联日志的入口），否则语言一长就挤到折行。
          <a
            class="md-nav-link md-nav-compact-hide"
            href="/log"
            aria-current=move || current("/log")
          >
            {move || t("shell.logbook")}
          </a>
          // 次级入口（错题 / 闪卡 / 每日挑战）收在这个面板里；它是链接行的一员，
          // 不再单独占右上角一个图标按钮（那样与链接行重复）。
          <button
            type="button"
            class="md-nav-link md-frame-more-trigger"
            aria-haspopup="true"
            aria-expanded=move || menu_open.get().to_string()
            data-current=move || here().then_some("true")
            on:click=move |_| menu_open.update(|v| *v = !*v)
          >
            <span>{move || t("shell.tab-more")}</span>
            <ModernIcon kind=MIcon::ChevronDown class="md-frame-more-chevron" />
          </button>
        </div>

        <div class="md-nav-actions">
          <button
            type="button"
            class="md-key"
            aria-label=move || format!("{} ⌘K", t("shell.open-palette"))
            aria-keyshortcuts="Meta+K Control+K"
            title=move || t("shell.open-palette")
            on:click=move |_| palette_open.set(true)
          >
            "⌘K"
          </button>
          <button
            type="button"
            class="md-frame-search"
            aria-label=move || t("shell.search")
            aria-keyshortcuts="/"
            title=move || t("shell.search-with-shortcut")
            on:click=move |_| search_open.set(true)
          >
            <ModernIcon kind=MIcon::Search />
          </button>
          <button
            type="button"
            class="md-frame-gear"
            aria-label=move || t("shell.settings")
            on:click=move |_| settings_open.set(true)
          >
            <ModernIcon kind=MIcon::Settings />
          </button>
        </div>
      </div>
    </nav>

    <crate::kit_modern::ModernDock menu_open=menu_open />

    // 目录面板里也要能打开调谐台：显式传 prop，不再走 `provide_context` ——
    // 它当初 provide 的是裸 `RwSignal<bool>`，与站内搜索的状态同类型，
    // `expect_context` 会把两者混成一个（切风格后顶栏搜索失效，见 `SearchOpen` 的注释）。
    // 设置只在顶栏齿轮打开，目录面板不传。
    <crate::kit_modern::ModernMenu open=menu_open palette_open=palette_open />

    <crate::kit_modern::ModernPalette open=palette_open />
    <ModernSettings open=settings_open />
  }
}
