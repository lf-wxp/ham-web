//! 热力格：整格是一个链接，左侧 3px 档位轨，第一行名称 + 大读数，第二行编码 + 读数。

use leptos::prelude::*;

use crate::ui::TextValue;

use super::shared::heat_style;

/// 一个热力档位下的可点目录项。
#[component]
pub fn ModernHeatCell(
  /// 目标地址（专项练习 / 详情）。
  #[prop(into)]
  href: TextValue,
  /// 热力档位 1–4（0 按 1 档显示：本组件只用于有数据的条目）。
  level: u8,
  /// 条目名称（一行截断；<640 两行）。
  #[prop(into)]
  name: TextValue,
  /// 右侧大读数（错题数 / 次数）。
  #[prop(into)]
  count: TextValue,
  /// 大读数的完整读屏读法（「3 道错题」）：传了就把视觉数字藏起来，读屏只读这一句。
  /// 数量单复数由调用方用 `tp` 选好，本组件不拼单位、不依赖词条里的空白。
  #[prop(optional, into)]
  count_label: Option<TextValue>,
  /// 第二行左侧的等宽编码（`P 1.1.1`）。
  #[prop(optional, into)]
  code: Option<TextValue>,
  /// 第二行右侧的读数（`正确率 80%`）。
  #[prop(optional, into)]
  meta: Option<TextValue>,
  /// 名称被截断时的完整文本。
  #[prop(optional, into)]
  title: Option<TextValue>,
  /// 链接前的读屏上下文（「知识点：」）。
  #[prop(optional, into)]
  sr_prefix: Option<TextValue>,
  /// 链接末尾的读屏补充（「热度 3/4；专项练习」）。
  #[prop(optional, into)]
  sr_suffix: Option<TextValue>,
) -> impl IntoView {
  let lv = level.clamp(1, 4);
  let separator = code.is_some() && meta.is_some();
  let second_row = code.is_some() || meta.is_some();
  let hide_count = count_label.is_some().then_some("true");
  view! {
    <a
      class="md-heat-tile"
      data-lv=lv.to_string()
      style=heat_style(lv)
      href=move || href.get()
      title=move || title.as_ref().map(TextValue::get)
    >
      {sr_prefix
        .map(|p| {
          view! {
            <span class="sr-only">{move || p.get()}</span>
            " "
          }
        })}
      <span class="md-heat-tile-rail" aria-hidden="true"><i></i></span>
      <span class="md-heat-tile-main">
        <span class="md-heat-tile-head">
          <span class="md-heat-tile-name">{move || name.get()}</span>
          " "
          // 有完整读法时视觉数字对读屏隐藏，避免「3」之后再读一遍「3 道错题」。
          <span class="md-heat-tile-count" aria-hidden=hide_count>
            {move || count.get()}
          </span>
          // 读屏把相邻文本拼成一个名字：数字与读法之间、两行之间都要有空白，
          // 视觉上这些空白是 flex / grid 子项，不会多出一段间距。
          " "
          {count_label
            .map(|u| view! { <span class="sr-only">{move || u.get()}</span> })}
        </span>
        " "
        {second_row
          .then(|| {
            view! {
              <span class="md-heat-tile-meta">
                {code
                  .map(|c| {
                    view! { <span class="md-heat-tile-code">{move || c.get()}</span> }
                  })}
                {separator
                  .then(|| {
                    view! {
                      " "
                      <span aria-hidden="true">"·"</span>
                      " "
                    }
                  })}
                {meta
                  .map(|m| {
                    view! { <span class="md-heat-tile-rate">{move || m.get()}</span> }
                  })}
              </span>
            }
          })}
      </span>
      " "
      {sr_suffix
        .map(|s| view! { <span class="sr-only">{move || s.get()}</span> })}
    </a>
  }
}
