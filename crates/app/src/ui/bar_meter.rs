//! 横向量条：一根「占比」细条（对比柱图、行内小进度、热力条）。
//!
//! 与 [`Progress`](super::Progress) 的分工：`Progress` 是**完成度**（答题、成就、血量，
//! 现代风 40 格仪表条）；这里是**度量**（各分类占比、各域错题热度、通过率），连续轨道 + 一段填充，
//! 可以细到 6px、塞进表格行与一行文字旁。两套写法过去散落在十几个页面里
//! （`md-bar-track` + `md-bar-fill` 与 `h-2 bg-muted` + `style=width`），语气色各写各的。
//!
//! 填充宽度由 `value`（0–100）决定；语气只在 [`bar_tone_class`] 写一次。

use leptos::prelude::*;

use crate::cn::cn;

use super::control::TextValue;
use super::progress::ProgressTone;

/// 量条的粗细。现代风 `Sm` 是 6px、其余 10px（设计板的轨道高度）；像素风 `Sm` / `Md` / `Lg` 是 6 / 8 / 12px。
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub enum BarSize {
  Sm,
  #[default]
  Md,
  Lg,
}

/// `color` 要拼进内联 `style`：只放行颜色值常见的字符（十六进制、`rgb()` / `color-mix()` /
/// `var(--x)` 的括号、逗号、百分号、空白），拦掉能提前结束声明或夹带别的属性 / 资源的字符
/// （`;` `{` `}` `:` `"` `'` `\` `<` `>` `@` `!`）与 `url(` / `expression(`。
/// 现有调用点传的都是内置分类色；这一层是防将来有人把用户数据塞进来。
fn is_safe_css_color(color: &str) -> bool {
  let lower = color.to_ascii_lowercase();
  !lower.contains("url(")
    && !lower.contains("expression(")
    && color.chars().all(|c| {
      c.is_ascii_alphanumeric()
        || matches!(c, '#' | '(' | ')' | ',' | '.' | '%' | ' ' | '-' | '/' | '_')
    })
}

/// 像素风填充的语气色。映射只在这里写一次，调用方不再拼 `bg-win/70` 之类的类名。
fn bar_tone_class(tone: ProgressTone) -> &'static str {
  match tone {
    ProgressTone::Accent => "bg-primary",
    ProgressTone::Green => "bg-win/70",
    ProgressTone::Danger => "bg-destructive/70",
    ProgressTone::Gold => "bg-gold/70",
  }
}

fn tone_name(tone: ProgressTone) -> &'static str {
  match tone {
    ProgressTone::Accent => "accent",
    ProgressTone::Green => "green",
    ProgressTone::Danger => "danger",
    ProgressTone::Gold => "gold",
  }
}

/// 横向量条。
#[component]
pub fn BarMeter(
  /// 占比，0–100（超出会被夹住）。
  #[prop(into)]
  value: Signal<f64>,
  #[prop(optional, into)] tone: Signal<ProgressTone>,
  #[prop(optional)] size: BarSize,
  /// 自定义填充色（CSS 颜色值，空串 = 不用）。分类色这类不在语气表里的才传，覆盖 `tone`。
  #[prop(optional, into)]
  color: String,
  /// 读屏名称。不传则整条 `aria-hidden`（旁边已有文字写着数值时）。
  #[prop(optional, into)]
  label: Option<TextValue>,
  /// 用 `role="meter"`（比率读数，如正确率）而不是 `progressbar`（任务完成度）。
  /// 只在传了 `label` 时生效；两者都要求 0–100 的 `aria-valuenow`。
  #[prop(optional)]
  meter: bool,
  #[prop(optional, into)] class: String,
) -> impl IntoView {
  let modern = crate::kit::is_modern_at_mount();
  // `f64::clamp` 对 NaN 原样返回 NaN，会生成 `width: NaN%`：非有限值按 0 处理。
  let clamp = move || {
    let v = value.get();
    if v.is_finite() {
      v.clamp(0.0, 100.0)
    } else {
      0.0
    }
  };
  let track = if modern {
    cn(&["md-bar-track", &class])
  } else {
    let height = match size {
      BarSize::Sm => "h-1.5",
      BarSize::Md => "h-2",
      BarSize::Lg => "h-3",
    };
    cn(&["w-full overflow-hidden bg-muted", height, &class])
  };
  // 现代风的粗细只有两档（6 / 10px，见 `09-page-head.css` 的 `data-size`），
  // `Lg` 映射成 12px 的 `lg` 档，不让 12px 的调用点悄悄缩成 10px。
  let size_attr = if modern {
    match size {
      BarSize::Sm => Some("sm"),
      BarSize::Md => None,
      BarSize::Lg => Some("lg"),
    }
  } else {
    None
  };
  let fill_class = move || {
    if modern {
      "md-bar-fill".to_owned()
    } else {
      format!("h-full transition-[width] {}", bar_tone_class(tone.get()))
    }
  };
  let has_label = label.is_some();
  // 不合格的颜色值整个丢弃（回到语气色），不尝试「修」它。
  let color = if is_safe_css_color(&color) {
    color
  } else {
    String::new()
  };
  view! {
    <div
      data-slot="bar-meter"
      data-size=size_attr
      data-tone=move || modern.then(|| tone_name(tone.get()))
      role=has_label.then_some(if meter { "meter" } else { "progressbar" })
      aria-valuemin=has_label.then_some("0")
      aria-valuemax=has_label.then_some("100")
      aria-valuenow=move || has_label.then(|| format!("{:.0}", clamp()))
      aria-label=move || label.as_ref().map(TextValue::get)
      aria-hidden=(!has_label).then_some("true")
      class=track
    >
      <div
        class=fill_class
        style=move || {
          let width = format!("width: {:.1}%", clamp());
          if color.is_empty() {
            width
          } else {
            format!("{width};background-color: {color}")
          }
        }
      ></div>
    </div>
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn css_color_allows_real_call_sites() {
    assert!(is_safe_css_color("#1a2b3c"));
    assert!(is_safe_css_color("rgb(10 20 30 / 50%)"));
    assert!(is_safe_css_color("var(--cat-radio)"));
    assert!(is_safe_css_color(
      "color-mix(in srgb, var(--cat-radio) 85%, var(--card))"
    ));
  }

  #[test]
  fn css_color_rejects_declaration_injection() {
    assert!(!is_safe_css_color("red; position: fixed"));
    assert!(!is_safe_css_color("red}body{display:none"));
    assert!(!is_safe_css_color("url(https://example.com/x)"));
    assert!(!is_safe_css_color("URL(x)"));
    assert!(!is_safe_css_color("expression(1)"));
    assert!(!is_safe_css_color("red\\3b"));
    assert!(!is_safe_css_color("\"red"));
  }
}
