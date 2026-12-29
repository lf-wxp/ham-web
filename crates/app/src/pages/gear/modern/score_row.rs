//! 得分台账的一行：系列色点 + 品牌型号 / 0–100 分数 / 横向条 / `缺：…` + `N 轴计入`。
//!
//! 依据不足（有数据的轴少于两条）不给分：分数位写 `—`，行内标明「依据不足」并给出
//! 提示句；用用户实测值参与打分时追加「含你的实测值」。

use ham_web_core::gear::Gear;
use ham_web_core::gear_score::Score;
use leptos::prelude::*;

use super::full_name;
use super::labels::{score_missing_text, score_used_text};
use crate::i18n::t;

#[component]
pub(super) fn GearScoreRow(
  gear: &'static Gear,
  color: usize,
  score: Score,
  user_based: bool,
) -> impl IntoView {
  let insufficient = score.is_insufficient();
  let missing = score.missing.clone();
  let used = score.used.len();
  let value_text = score
    .points
    .map_or_else(|| "—".to_owned(), |p| format!("{p:.0}"));
  let bar_width = score.points.map_or_else(
    || "0%".to_owned(),
    |p| format!("{:.0}%", p.clamp(0.0, 100.0)),
  );

  view! {
    <div class="md-gear-score" data-series=color.to_string() role="listitem">
      <div class="md-gear-score-top">
        <span class="md-gear-score-name">
          <i class="md-gear-dot" aria-hidden="true"></i>
          <b>{full_name(gear)}</b>
          {insufficient
            .then(|| {
              view! {
                <span class="md-gear-score-tag">
                  {move || t("knowledge.score-insufficient")}
                </span>
              }
            })}
        </span>
        <span class="md-gear-score-val md-mono">{value_text}</span>
      </div>
      <div class="md-gear-score-bar" aria-hidden="true">
        <i style=format!("width: {bar_width}")></i>
      </div>
      <p class="md-gear-score-meta">
        <span>{move || score_missing_text(&missing)}</span>
        <span class="md-mono">{move || score_used_text(used)}</span>
      </p>
      {user_based
        .then(|| {
          view! {
            <p class="md-gear-score-user">
              {move || t("knowledge.score-uses-your-values")}
            </p>
          }
        })}
      {insufficient
        .then(|| {
          view! {
            <p class="md-gear-score-hint">
              {move || t("knowledge.score-insufficient-hint")}
            </p>
          }
        })}
    </div>
  }
}
