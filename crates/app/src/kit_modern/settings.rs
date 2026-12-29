//! 现代风设置面板：风格 / 语言 / 主题 / 动效 / 背景 / 页面自测题 / 数据备份，右侧抽屉 + 行式设置。
//!
//! 与像素风的 `SettingsDialog` 是两份实现（这是双设计系统的正常状态，不是重复代码）：
//! 像素版是居中对话框 + 配色方案九宫格，现代版是右侧抽屉。两套共享同一份偏好存储
//! （`use_display_prefs`），「动效降级」在现代风同样生效：它既停 Rust 侧的长动画
//! （数字滚动 / 逐块浮现 / 按压扩散环），也由 `style/modern` 里
//! `html[data-pixel-motion="off"]` 的规则停掉 CSS 过渡与循环动画。
//!
//! 抽屉外观按「电台侧置控制面板」排：顶部铭牌与读数屏、中段通高调谐标尺 + 三块模块、
//! 底部固定数据端口，上下端盖不随内容滚动。样式落点在 `style/modern/kit/01-base.css`
//! 的 `.md-settings-*`。

use ham_web_core::live_bg::LiveBgPref;
use ham_web_core::ui_style::UiStyle;
use leptos::prelude::*;

use crate::i18n::{self, Locale, t};
use crate::theme::{Theme, style_defaults_theme, use_display_prefs, use_theme};
use crate::ui::{ButtonLink, Chip, ChipGroup, CloseButton, Sheet, Switch, Variant};

#[component]
pub fn ModernSettings(open: RwSignal<bool>) -> impl IntoView {
  let prefs = use_display_prefs();
  let theme = use_theme();

  // 读数屏与模块右端标签用面板行话（全大写等宽代号），与顶栏 VFO 的波段 / 模式、
  // 电码微标同一口径；它们都是真实偏好值的镜像，不参与读屏（旁边控件自带可读状态）。
  let style_code = move || match prefs.ui_style() {
    UiStyle::Modern => "MODERN",
    UiStyle::Pixel => "PIXEL",
  };
  let theme_code = move || match theme.mode() {
    Theme::Dark => "DARK",
    Theme::Light => "LIGHT",
    Theme::System => "SYSTEM",
  };
  let lang_code = move || i18n::locale().get().code().to_ascii_uppercase();
  let readout = move || format!("{} · {} · {}", style_code(), theme_code(), lang_code());

  view! {
    <Sheet
      open=open
      aria_label=Signal::derive(move || t("shell.settings"))
      class="md-settings-sheet"
      panel_class="md-settings-panel"
      // 标题栏让位给仪器铭牌：按 `Sheet` 的约定不传 `title`、`show_close=false`，
      // 自己写 `.md-sheet-head` 与 `CloseButton`（其他抽屉的通用壳不受影响）。
      show_close=false
    >
      <div class="md-sheet-head md-settings-head">
        <div class="md-settings-nameplate">
          <p class="md-settings-kicker">{move || t("shell.settings-display-prefs")}</p>
          <h2 class="md-h2">{move || t("shell.settings")}</h2>
        </div>
        <CloseButton on_click=Callback::new(move |()| open.set(false)) />
      </div>

      // 内凹读数屏：实时镜像当前风格 / 明暗 / 语言，随控件切换即时更新。
      <div class="md-settings-readout" aria-hidden="true">
        <span class="md-settings-lamp"></span>
        <span class="md-settings-readout-text">{move || readout()}</span>
      </div>

      <div class="md-settings-scroll">
        <div class="md-settings-track">
          // 竖向调谐标尺（8px 短刻度、40px 长刻度）；各模块头在标尺上压一枚行动色游标。
          <span class="md-settings-rail" aria-hidden="true"></span>
          <div class="md-settings-body">
            <div class="md-settings-group">
              <div class="md-settings-module-head">
                <span class="md-settings-idx" aria-hidden="true">"01"</span>
                <p class="md-group-title">{move || t("shell.settings-style")}</p>
                <span class="md-settings-tag" aria-hidden="true">{move || style_code()}</span>
              </div>
              <div class="md-settings-module-body">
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
                <p class="md-muted md-sm md-settings-hint">
                  {move || t("shell.settings-style-hint")}
                </p>
              </div>
            </div>

            <div class="md-settings-group">
              <div class="md-settings-module-head">
                <span class="md-settings-idx" aria-hidden="true">"02"</span>
                <p class="md-group-title">{move || t("shell.language")}</p>
                <span class="md-settings-tag" aria-hidden="true">{move || lang_code()}</span>
              </div>
              <div class="md-settings-module-body">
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
            </div>

            <div class="md-settings-group">
              <div class="md-settings-module-head">
                <span class="md-settings-idx" aria-hidden="true">"03"</span>
                <p class="md-group-title">{move || t("shell.settings-appearance")}</p>
                <span class="md-settings-tag" aria-hidden="true">{move || theme_code()}</span>
              </div>
              <div class="md-settings-module-body">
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
                <p class="md-muted md-sm md-settings-hint">
                  {move || t("shell.settings-motion-hint")}
                </p>
                <div class="md-settings-row">
                  <span>{move || t("shell.settings-bg-grid")}</span>
                  <Switch
                    checked=Signal::derive(move || prefs.bg_grid())
                    on_change=Callback::new(move |on: bool| prefs.set_bg_grid(on))
                    aria_label=Signal::derive(move || t("shell.settings-bg-grid"))
                  />
                </div>
                <p class="md-muted md-sm md-settings-hint">
                  {move || t("shell.settings-bg-grid-hint")}
                </p>
                <div class="md-settings-row">
                  <span>{move || t("shell.settings-live-bg")}</span>
                  <ChipGroup
                    value=Signal::derive(move || prefs.live_bg().as_str().to_owned())
                    on_change=Callback::new(move |v: String| {
                      prefs.set_live_bg(LiveBgPref::parse(&v));
                    })
                    aria_label=Signal::derive(move || t("shell.settings-live-bg"))
                  >
                    <Chip value="auto">{move || t("shell.settings-live-bg-auto")}</Chip>
                    <Chip value="full">{move || t("shell.settings-live-bg-full")}</Chip>
                    <Chip value="off">{move || t("shell.settings-live-bg-off")}</Chip>
                  </ChipGroup>
                </div>
                <p class="md-muted md-sm md-settings-hint">
                  {move || t("shell.settings-live-bg-hint")}
                </p>
                <div class="md-settings-row">
                  <span>{move || t("shell.settings-topic-quiz")}</span>
                  <Switch
                    checked=Signal::derive(move || prefs.topic_quiz())
                    on_change=Callback::new(move |on: bool| prefs.set_topic_quiz(on))
                    aria_label=Signal::derive(move || t("shell.settings-topic-quiz"))
                  />
                </div>
                <p class="md-muted md-sm md-settings-hint">
                  {move || t("shell.settings-topic-quiz-hint")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="md-settings-foot">
        <ButtonLink
          variant=Variant::Secondary
          href="/backup"
          // 抽屉是模态：不在这里关掉它，滚动锁与焦点陷阱会盖在新页面上。
          on_click=Callback::new(move |_| open.set(false))
        >
          {move || t("tools.data-backup")}
        </ButtonLink>
        <span class="md-settings-serial" aria-hidden="true">
          <span class="md-settings-lamp"></span>
          <span class="md-settings-serial-text">"RX·9 / CONTROL"</span>
        </span>
      </div>
    </Sheet>
  }
}
