//! 解码练习统计：正确 / 错误 / 正确率 / 连对 / 今日 / 最高六格、近 7 天正确率柱、
//! 常错字符与「导出全部统计」。

use ham_web_core::morse_store::MorseStats;
use leptos::prelude::*;

use super::super::{export_all_morse_stats, percent};
use crate::i18n::{t, tf};
use crate::ui::{Button, Size, Variant};

#[component]
pub(super) fn MorseDecodeStats(stats: RwSignal<MorseStats>) -> impl IntoView {
  let day_rows = move || -> Vec<(String, usize, usize)> {
    stats.with(|s| {
      let mut days: Vec<(String, usize, usize)> = s
        .daily
        .iter()
        .map(|(d, &(c, w))| (d.clone(), c, w))
        .collect();
      if !s.today.is_empty() {
        days.push((s.today.clone(), s.today_correct, s.today_wrong));
      }
      days.sort();
      let start = days.len().saturating_sub(7);
      days[start..].to_vec()
    })
  };

  let misses = move || -> String {
    let top: Vec<String> = {
      let s = stats.read();
      let mut rows: Vec<(&String, &usize)> = s.mistakes.iter().filter(|(_, n)| **n > 0).collect();
      rows.sort_by(|a, b| b.1.cmp(a.1).then(a.0.cmp(b.0)));
      rows.into_iter().take(3).map(|(c, _)| c.clone()).collect()
    };
    if top.is_empty() {
      String::new()
    } else {
      format!("{} {}", t("morse.often-missed"), top.join(" "))
    }
  };

  view! {
    <div class="md-morse-decode-stats">
      <div class="md-morse-stat-grid">
        <div class="md-morse-stat">
          <span class="md-label">{move || t("exam.correct-label")}</span>
          <b class="md-mono">{move || stats.with(|s| s.correct)}</b>
        </div>
        <div class="md-morse-stat">
          <span class="md-label">{move || t("exam.wrong-label")}</span>
          <b class="md-mono">{move || stats.with(|s| s.wrong)}</b>
        </div>
        <div class="md-morse-stat">
          <span class="md-label">{move || t("learning.accuracy")}</span>
          <b class="md-mono">
            {move || {
              let s = stats.read();
              percent(s.correct, s.correct + s.wrong).to_string()
            }}
          </b>
          <span class="md-morse-stat-unit">"%"</span>
        </div>
        <div class="md-morse-stat">
          <span class="md-label">{move || t("rpg.combo-label")}</span>
          <b class="md-mono">{move || stats.with(|s| s.streak)}</b>
          <span class="md-morse-stat-unit">
            {move || t("morse.stat-best-streak")} " " {move || stats.with(|s| s.best_streak)}
          </span>
        </div>
        <div class="md-morse-stat">
          <span class="md-label">{move || t("learning.daily-today")}</span>
          <b class="md-mono">
            {move || {
              let s = stats.read();
              format!("{} / {}", s.today_correct, s.today_wrong)
            }}
          </b>
        </div>
        <div class="md-morse-stat">
          <span class="md-label">{move || t("morse.stat-best")}</span>
          <b class="md-mono">{move || stats.with(|s| format!("{:.0}", s.top_wpm))}</b>
          <span class="md-morse-stat-unit">"WPM"</span>
        </div>
      </div>

      <div class="md-morse-week-wrap">
        <span class="md-label">{move || t("morse.accuracy-over-the-last")}</span>
        {move || {
          let days = day_rows();
          if days.is_empty() {
            return view! {
              <div class="md-morse-week md-morse-week--empty">
                <span class="md-morse-note">{move || t("morse.week-empty")}</span>
              </div>
            }
            .into_any();
          }
          let values: Vec<String> = days
            .iter()
            .map(|&(_, c, w)| percent(c, c + w).to_string())
            .collect();
          let aria_values = values.join(" / ");
          view! {
            <div
              class="md-morse-week"
              role="img"
              aria-label=move || tf("morse.week-aria", &[&aria_values])
            >
              {days
                .into_iter()
                .map(|(d, c, w)| {
                  let pct = percent(c, c + w) as f64;
                  let day = d
                    .get(d.len().saturating_sub(2)..)
                    .unwrap_or(d.as_str())
                    .to_owned();
                  let tip = tf(
                    "common.right-wrong",
                    &[&d, &c.to_string(), &w.to_string()],
                  );
                  view! {
                    <div class="md-morse-week-col" title=tip>
                      <span class="md-morse-week-track">
                        <i style=format!("height:{pct:.0}%")></i>
                      </span>
                      <span class="md-mono">{day}</span>
                    </div>
                  }
                })
                .collect_view()}
            </div>
          }
          .into_any()
        }}
      </div>

      <div class="md-morse-decode-foot">
        <span class="md-morse-note">
          {move || {
            let missed = misses();
            let note = t("morse.decode-export-note");
            if missed.is_empty() {
              note
            } else {
              format!("{missed} · {note}")
            }
          }}
        </span>
        <Button
          variant=Variant::Outline
          size=Size::Sm
          on_click=Callback::new(move |_| export_all_morse_stats())
        >
          {move || t("morse.decode-export-all")}
        </Button>
      </div>
    </div>
  }
}
