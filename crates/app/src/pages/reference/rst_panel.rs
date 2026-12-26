//! RST 信号报告面板（设计板 `RST`）：三块读数（R / S / T）+ 逐级含义表。
//!
//! 表的行数 = 三组刻度的级数之和（R 5 + S 9 + T 9 = 23 行，≥15 走紧凑档）；
//! 设计板只留代表行，产品页逐级全列 —— 每一级的中文含义都是考纲里的原文。

use ham_web_core::reference::RST_SCALES;
use leptos::prelude::*;

use crate::components::common::SectionCard;
use crate::data::kt_tracked;
use crate::i18n::t;
use crate::kit_modern::{ModernNoteRow, ModernTile};
use crate::ui::{Table, TableBody, TableCell, TableDensity, TableHead, TableHeader, TableRow};

/// 级数区间读数（`1–5`）。
fn level_range(count: usize) -> String {
  format!("1–{count}")
}

/// 面板 meta：每组刻度各一段（`R 1–5 · S 1–9 · T 1–9`）。
///
/// 逐组读 `RST_SCALES`，不按下标取 R / S / T：常量增删一组时 meta 跟着变，不会在运行时越界。
fn meta_text() -> String {
  RST_SCALES
    .iter()
    .map(|s| format!("{} {}", s.key, level_range(s.levels.len())))
    .collect::<Vec<_>>()
    .join(" · ")
}

#[component]
pub(super) fn RstPanel() -> impl IntoView {
  let meta = meta_text();
  view! {
    <SectionCard
      title=Signal::derive(move || t("exam.reference-rst-panel"))
      meta=ViewFn::from(move || meta.clone())
    >
      <div class="grid gap-2.5 p-3.5 sm:grid-cols-3">
        {RST_SCALES
          .iter()
          .map(|scale| {
            // 三块读数的文案跟着语言走：`kt_tracked` 读的是词条信号，必须放在闭包里。
            let label = Signal::derive(move || format!("{} · {}", scale.key, kt_tracked(scale.name)));
            let value = level_range(scale.levels.len());
            let note = Signal::derive(move || kt_tracked(scale.note));
            view! {
              <ModernTile label=label value=value note=note />
            }
          })
          .collect_view()}
      </div>
      <Table
        density=TableDensity::Compact
        wrapper_class="md-table-fit"
        aria_label=crate::ui::TextValue::i18n("exam.reference-rst-panel")
      >
        <TableHead>
          <TableRow>
            <TableHeader class="w-px whitespace-nowrap">{move || t("exam.reference-rst-col-key")}</TableHeader>
            <TableHeader class="w-px whitespace-nowrap">{move || t("knowledge.exam-level")}</TableHeader>
            <TableHeader>{move || t("radio.notes")}</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          {RST_SCALES
            .iter()
            .flat_map(|scale| {
              scale
                .levels
                .iter()
                .map(move |&(level, desc)| {
                  view! {
                    <TableRow>
                      <TableCell>
                        <span class="md-rst-key">{scale.key}</span>
                      </TableCell>
                      <TableCell class="md-mono">{level}</TableCell>
                      <TableCell class="md-muted">{move || kt_tracked(desc)}</TableCell>
                    </TableRow>
                  }
                })
            })
            .collect_view()}
        </TableBody>
      </Table>
      <ModernNoteRow>
        <span class="md-muted md-sm">{move || t("exam.reference-rst-foot")}</span>
      </ModernNoteRow>
    </SectionCard>
  }
}

#[cfg(test)]
mod tests {
  use super::*;

  /// 考纲口径：R 5 级、S 与 T 各 9 级；meta 与表格行数都从同一份常量来。
  #[test]
  fn meta_lists_every_scale_in_order() {
    assert_eq!(meta_text(), "R 1–5 · S 1–9 · T 1–9");
  }

  #[test]
  fn level_range_starts_at_one() {
    assert_eq!(level_range(5), "1–5");
  }
}
