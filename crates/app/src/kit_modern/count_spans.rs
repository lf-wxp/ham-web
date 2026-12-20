//! 现代风仪器页页头派生计数：每组「计数 + 空格 + `<i>·</i>`」，组间由容器的 flex gap 分开。
//!
//! 计数拆成不可断行的词块，窄屏只在分隔符处换行、不拆开一组里的数字与单位。组间的
//! 纯空白文本节点不参与 flex 排版（不占宽度），只让整行文本内容保持「10 概念 · 5 公式」
//! 这样可读、可定位。分隔点 `aria-hidden`；容器类名与 flex / 间距由各页 CSS 控制。

use leptos::prelude::*;

/// 页头计数的词块序列：`groups` 为各组计数文本（随语言重算），最后一组不带分隔点。
#[component]
pub fn ModernCountSpans(
  /// 外层容器类名（如 `md-dsp-count md-mono`）。
  #[prop(into)]
  class: String,
  groups: Vec<Signal<String>>,
) -> impl IntoView {
  let total = groups.len();
  let mut counts: Vec<AnyView> = Vec::with_capacity(total * 2);
  for (index, text) in groups.into_iter().enumerate() {
    if index > 0 {
      counts.push(view! { " " }.into_any());
    }
    let dot = (index + 1 < total).then(|| {
      view! {
        " "
        <i aria-hidden="true">"·"</i>
      }
    });
    counts.push(
      view! {
        <span>
          {move || text.get()}
          {dot}
        </span>
      }
      .into_any(),
    );
  }
  view! { <span class=class>{counts}</span> }
}
