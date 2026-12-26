use leptos::prelude::*;

use super::{ModernTipFields, item_count_text};
use crate::i18n::{pair, t, tp};
use crate::kit_modern::{ModernPanel, ModernPanelFoot, PanelTitleTag, TipsPanelClasses};
use crate::ui::TextValue;

/// 一个操作域对应一条要点，标签与关键词仅供扫读。
pub struct TipMeta {
  pub domain: &'static str,
  pub label_key: &'static str,
  pub key_key: &'static str,
}

fn domain_meta_text(count: usize) -> String {
  pair(
    &item_count_text(count),
    &tp("knowledge.rt-domain-count", count, &[&count.to_string()]),
  )
}

/// 冲孔纸带与接收条共用内容和计数，栅格、左轨及色相由页面分别定义。
#[component]
pub fn ModernDomainTipsPanel(
  classes: TipsPanelClasses,
  key_class: &'static str,
  title: TextValue,
  tips: &'static [&'static str],
  domains: &'static [TipMeta],
  foot: TextValue,
) -> impl IntoView {
  // 调用方用 `[TipMeta; TIPS.len()]` 把等长约束放在编译期；渲染路径不再 panic。
  // 万一失配仍保留全部要点正文，缺失域信息的条目退化为无标签行，由 debug 断言兜底。
  debug_assert_eq!(
    tips.len(),
    domains.len(),
    "tips and domains must have the same length: tips={} domains={}",
    tips.len(),
    domains.len()
  );
  let rows = tips
    .iter()
    .enumerate()
    .map(|(index, &text)| {
      let meta = domains.get(index);
      let domain = meta.map_or("", |meta| meta.domain);
      let tag = meta.map_or("", |meta| meta.label_key);
      let keyword = meta.map_or("", |meta| meta.key_key);
      view! {
        <article class=classes.row data-domain=domain>
          <ModernTipFields
            classes=classes
            index=index
            text=text
            tag=tag
            label_text=t
            keyword=(key_class, keyword)
          />
        </article>
      }
    })
    .collect_view();

  view! {
    <ModernPanel
      class=classes.panel
      title_tag=PanelTitleTag::H2
      flush=true
      title=title
      meta=Signal::derive(move || domain_meta_text(tips.len()))
    >
      <div class=classes.list>{rows}</div>
      <ModernPanelFoot>{move || foot.get()}</ModernPanelFoot>
    </ModernPanel>
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  #[test]
  fn meta_counts_one_domain_per_tip() {
    assert_eq!(domain_meta_text(4), "4 条 · 4 个操作域");
  }
}
