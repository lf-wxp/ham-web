//! 现代风设置面板：风格 / 语言 / 主题 / 动效 / 数据备份五组，右侧抽屉 + 行式设置。
//!
//! 与像素风的 `SettingsDialog` 是两份实现（这是双设计系统的正常状态，不是重复代码）：
//! 像素版是居中对话框 + 配色方案九宫格，现代版是右侧抽屉。两套共享同一份偏好存储
//! （`use_display_prefs`），「动效降级」在现代风同样生效：它既停 Rust 侧的长动画
//! （数字滚动 / 逐块浮现 / 按压扩散环），也由 `style/modern` 里
//! `html[data-pixel-motion="off"]` 的规则停掉 CSS 过渡与循环动画。

use ham_web_core::ui_style::UiStyle;
use leptos::prelude::*;

use crate::i18n::{self, Locale, t};
use crate::theme::{Theme, style_defaults_theme, use_display_prefs, use_theme};
use crate::ui::{ButtonLink, Chip, ChipGroup, Sheet, Switch, Variant};

#[component]
pub fn ModernSettings(open: RwSignal<bool>) -> impl IntoView {
  let prefs = use_display_prefs();
  let theme = use_theme();

  view! {
    <Sheet
      open=open
      title=Signal::derive(move || format!("{} / {}", t("shell.settings"), t("shell.settings-display-prefs")))
      aria_label=Signal::derive(move || t("shell.settings"))
      class="md-settings-sheet"
    >
    <div class="md-sheet-body md-settings-body">
      <div class="md-settings-group">
        <p class="md-group-title">{move || t("shell.settings-style")}</p>
        <div class="md-settings-chips">
          <ChipGroup
            value=Signal::derive(move || prefs.ui_style().as_str().to_owned())
            on_change=Callback::new(move |v: String| {
              let style = UiStyle::parse(&v);
              prefs.set_ui_style(style);
              if let Some(mode) = style_defaults_theme(style) {
                theme.set(mode);
              }
            })
            aria_label=Signal::derive(move || t("shell.settings-style"))
          >
            <Chip value="pixel">{move || t("shell.style-pixel")}</Chip>
            <Chip value="modern">{move || t("shell.style-modern")}</Chip>
          </ChipGroup>
        </div>
        <p class="md-muted md-sm mt-2">{move || t("shell.settings-style-hint")}</p>
      </div>

      <div class="md-settings-group">
        <p class="md-group-title">{move || t("shell.language")}</p>
        <div class="md-settings-chips">
          <ChipGroup
            value=Signal::derive(move || i18n::locale().get().code().to_owned())
            on_change=Callback::new(move |v: String| {
              let locale = match v.as_str() {
                "en" => Locale::En,
                "es" => Locale::Es,
                _ => Locale::Zh,
              };
              i18n::set_locale(locale);
            })
            aria_label=Signal::derive(move || t("shell.language"))
          >
            {Locale::ALL
              .iter()
              .map(|&l| view! { <Chip value=l.code()>{l.label()}</Chip> })
              .collect_view()}
          </ChipGroup>
        </div>
      </div>

      <div class="md-settings-group">
        <p class="md-group-title">{move || t("shell.settings-appearance")}</p>
        <div class="md-settings-row">
          <span>{move || t("shell.settings-theme")}</span>
          <ChipGroup
            value=Signal::derive(move || theme.mode().as_str().to_owned())
            on_change=Callback::new(move |v: String| {
              theme.set(match v.as_str() {
                "light" => Theme::Light,
                "dark" => Theme::Dark,
                _ => Theme::System,
              });
            })
            aria_label=Signal::derive(move || t("shell.settings-theme"))
          >
            <Chip value="light">{move || t("shell.theme-light")}</Chip>
            <Chip value="dark">{move || t("shell.theme-dark")}</Chip>
            <Chip value="system">{move || t("shell.theme-system")}</Chip>
          </ChipGroup>
        </div>
        <div class="md-settings-row">
          <span>{move || t("shell.settings-motion")}</span>
          <Switch
            checked=Signal::derive(move || !prefs.pixel_motion())
            on_change=Callback::new(move |reduce: bool| prefs.set_pixel_motion(!reduce))
            aria_label=Signal::derive(move || t("shell.settings-motion"))
          />
        </div>
        <p class="md-muted md-sm mt-2">{move || t("shell.settings-motion-hint")}</p>
        <div class="md-settings-row">
          <span>{move || t("shell.settings-bg-grid")}</span>
          <Switch
            checked=Signal::derive(move || prefs.bg_grid())
            on_change=Callback::new(move |on: bool| prefs.set_bg_grid(on))
            aria_label=Signal::derive(move || t("shell.settings-bg-grid"))
          />
        </div>
        <p class="md-muted md-sm mt-2">{move || t("shell.settings-bg-grid-hint")}</p>
      </div>

      <div class="md-settings-group">
        <p class="md-group-title">{move || t("tools.data-backup")}</p>
        <ButtonLink
          variant=Variant::Secondary
          href="/backup"
          // 抽屉是模态：不在这里关掉它，滚动锁与焦点陷阱会盖在新页面上。
          on_click=Callback::new(move |_| open.set(false))
        >
          {move || t("tools.data-backup")}
        </ButtonLink>
      </div>
    </div>
    </Sheet>
  }
}
