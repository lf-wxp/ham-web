//! 设置：界面风格 / 语言 / 明暗 / 配色方案 / 像素动效 / 易读字体 / 页面自测题 / 数据备份。
//! 放在对话框里，由顶栏的齿轮按钮打开 —— 顶栏上只有这一个「配置」入口，
//! 不再单独摆语言切换与明暗切换（那两个都属于这里，且明暗的「跟随系统」只有在三选一里才给得出来）。
//!
//! 主题（明暗）与配色方案是正交的两个选择：任何方案都有亮 / 暗两套。
//!
//! 为什么需要「像素动效」与「易读字体」两个开关：
//! - 逐帧动画对前庭敏感的用户不友好；系统「减少动态效果」之外，给一个应用内的开关，
//!   方便只想关掉这个站的动画、又不想改系统设置的人；
//! - 点阵字体在长篇题面与解析里读起来累，切回抗锯齿字体是最直接的可用性兜底。

use ham_web_core::color_scheme::SCHEMES;
use ham_web_core::ui_style::UiStyle;
use leptos::prelude::*;

use crate::i18n::{self, Locale, t};
use crate::icons::{Icon, IconKind};
use crate::theme::{Theme, style_defaults_theme, use_display_prefs, use_theme};
use crate::ui::{
  ButtonLink, Dialog, DialogBody, DialogHeader, DialogTitle, RadioGroup, Switch, Variant,
};

use super::choice_row::ChoiceRow;
use super::scheme_choice::SchemeChoice;

/// 三组单选的 DOM id 前缀。同一组的每一行共用它，拼错会让 `<label for>` 悄悄失效，所以只写一次。
const STYLE_ID: &str = "settings-ui-style";
const LANG_ID: &str = "settings-language";
const THEME_ID: &str = "settings-theme";

/// 设置对话框。`open` 由顶栏的设置按钮控制。
#[component]
pub fn SettingsDialog(open: RwSignal<bool>) -> impl IntoView {
  let theme = use_theme();
  let prefs = use_display_prefs();
  let locale = i18n::locale();

  let theme_value = Signal::derive(move || theme.mode().as_str().to_owned());
  let scheme_value = Signal::derive(move || prefs.scheme().to_owned());
  let style_value = Signal::derive(move || prefs.ui_style().as_str().to_owned());
  let lang_value = Signal::derive(move || locale.get().code().to_owned());
  let dark = Signal::derive(move || theme.is_dark());

  view! {
    <Dialog open=open class="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>{move || t("shell.settings")}</DialogTitle>
      </DialogHeader>

      <DialogBody class="flex flex-col gap-5">
        // 界面风格：两套独立设计系统（像素 / 现代）。切换会重建外壳与页面，故放在最上面。
        <p class="pxl-label text-xs text-muted-foreground">{move || t("shell.settings-style")}</p>
        <div class="space-y-2">
          <RadioGroup
            value=style_value
            on_change=Callback::new(move |v: String| {
              let style = UiStyle::parse(&v);
              prefs.set_ui_style(style);
              // 切到现代风且从未选过明暗时，代选「深色电波」（见 `style_defaults_theme`）。
              if let Some(mode) = style_defaults_theme(style) {
                theme.set(mode);
              }
            })
            aria_label=Signal::derive(move || t("shell.settings-style"))
            class="grid-cols-2"
          >
            <ChoiceRow
              id_prefix=STYLE_ID
              value="pixel"
              label=Signal::derive(move || t("shell.style-pixel"))
            />
            <ChoiceRow
              id_prefix=STYLE_ID
              value="modern"
              label=Signal::derive(move || t("shell.style-modern"))
            />
          </RadioGroup>
          <p class="text-xs text-muted-foreground">{move || t("shell.settings-style-hint")}</p>
        </div>

        // 语言紧跟风格、且用三选一单选（一排三格）而不是下拉：这是外语用户唯一能找到出口的地方，
        // 选项要一眼可见。名字写各语言自身（`Locale::label`，三语下都不翻译），所以这里不挂词典。
        <p class="pxl-label text-xs text-muted-foreground">{move || t("shell.language")}</p>
        <div>
          <RadioGroup
            value=lang_value
            on_change=Callback::new(move |v: String| i18n::set_locale(Locale::from_code(&v)))
            aria_label=Signal::derive(move || t("shell.language"))
            class="grid-cols-3"
          >
            {Locale::ALL
              .iter()
              .map(|&l| view! {
                <ChoiceRow
                  id_prefix=LANG_ID
                  value=l.code()
                  label=Signal::derive(move || l.label().to_owned())
                />
              })
              .collect_view()}
          </RadioGroup>
        </div>

        // 单选组没有单个控件可以挂 `for`：整组靠 `aria_label` 命名，标签文字只是可见的小标题。
        <p class="pxl-label text-xs text-muted-foreground">{move || t("shell.settings-theme")}</p>
        <div>
          <RadioGroup
            value=theme_value
            on_change=Callback::new(move |v: String| theme.set(Theme::parse(&v)))
            aria_label=Signal::derive(move || t("shell.settings-theme"))
            class="grid-cols-3"
          >
            <ChoiceRow
              id_prefix=THEME_ID
              value="light"
              label=Signal::derive(move || t("shell.theme-light"))
            />
            <ChoiceRow
              id_prefix=THEME_ID
              value="dark"
              label=Signal::derive(move || t("shell.theme-dark"))
            />
            <ChoiceRow
              id_prefix=THEME_ID
              value="system"
              label=Signal::derive(move || t("shell.theme-system"))
            />
          </RadioGroup>
        </div>

        <p class="pxl-label text-xs text-muted-foreground">{move || t("shell.scheme")}</p>
        <div class="space-y-2">
          <RadioGroup
            value=scheme_value
            on_change=Callback::new(move |v: String| prefs.set_scheme(&v))
            aria_label=Signal::derive(move || t("shell.scheme"))
            class="grid-cols-2"
          >
            {SCHEMES.iter().map(|s| view! { <SchemeChoice scheme=s dark=dark /> }).collect_view()}
          </RadioGroup>
          <p class="text-xs text-muted-foreground">{move || t("shell.scheme-hint")}</p>
        </div>

        <div class="flex items-start justify-between gap-4">
          <div class="space-y-1">
            <label for="settings-pixel-motion" class="text-sm">
              {move || t("shell.settings-pixel-motion")}
            </label>
            <p class="text-xs text-muted-foreground">
              {move || t("shell.settings-pixel-motion-hint")}
            </p>
          </div>
          <Switch
            id="settings-pixel-motion"
            checked=Signal::derive(move || prefs.pixel_motion())
            on_change=Callback::new(move |on| prefs.set_pixel_motion(on))
          />
        </div>

        <div class="flex items-start justify-between gap-4">
          <div class="space-y-1">
            <label for="settings-readable-font" class="text-sm">
              {move || t("shell.settings-readable-font")}
            </label>
            <p class="text-xs text-muted-foreground">
              {move || t("shell.settings-readable-font-hint")}
            </p>
          </div>
          <Switch
            id="settings-readable-font"
            checked=Signal::derive(move || prefs.readable_font())
            on_change=Callback::new(move |on| prefs.set_readable_font(on))
          />
        </div>

        <div class="flex items-start justify-between gap-4">
          <div class="space-y-1">
            <label for="settings-topic-quiz" class="text-sm">
              {move || t("shell.settings-topic-quiz")}
            </label>
            <p class="text-xs text-muted-foreground">
              {move || t("shell.settings-topic-quiz-hint")}
            </p>
          </div>
          <Switch
            id="settings-topic-quiz"
            checked=Signal::derive(move || prefs.topic_quiz())
            on_change=Callback::new(move |on| prefs.set_topic_quiz(on))
          />
        </div>

        // 备份与外观无关，但「设置」是用户找数据操作时最先点的地方；
        // 独立页 `/backup` 同时挂在页脚，别把它再塞回工具页。
        <div class="border-t pt-4">
          <ButtonLink
            href="/backup"
            variant=Variant::Outline
            class="w-full justify-start gap-2"
            on_click=Callback::new(move |_| open.set(false))
          >
            <Icon kind=IconKind::Download class="size-6" />
            {move || t("tools.data-backup")}
          </ButtonLink>
          <p class="mt-2 text-xs text-muted-foreground">
            {move || t("settings.export-all-local-data")}
          </p>
        </div>
      </DialogBody>
    </Dialog>
  }
}
