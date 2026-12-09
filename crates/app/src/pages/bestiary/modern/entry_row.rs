//! 一条干扰档案：频谱纹章 + 内容列（题号 / 专题 / 题干 / 依赖次数）+ 排查链接。
//!
//! 行内不提供第二套详情：答案、选项、解析在 `/battle` 与 `/mistakes`，这里只回答
//! 「这是哪道题、还差几次、现在能不能排查」。到期项左缘一条橙轨，状态另有文字标签。

use ham_web_core::rig_panel::qrm_kind;
use leptos::prelude::*;

use crate::i18n::{t, tf, tp};
use crate::kit_modern::{ModernSegMeter, ModernSpectrumSigil};
use crate::ui::{Badge, BadgeTone, ButtonLink, Size, Variant};
use crate::util::encode_uri_component;

use super::super::bestiary_state::topic_text;
use super::DexEntry;

/// 一条档案行。
#[component]
pub(super) fn EntryRow(entry: DexEntry) -> impl IntoView {
  let DexEntry {
    key,
    code,
    topic_key,
    topic_name,
    question,
    wrong,
    target,
    left,
    due,
    days,
  } = entry;
  let href = format!("/battle?mode=revenge&key={}", encode_uri_component(&key));
  // 24 条同名的「排查」链接：可访问名保持不变，用 aria-describedby 指向本行的题号与专题。
  let code_id = crate::util::unique_id("dex-code");
  let topic_id = crate::util::unique_id("dex-topic");
  let describedby = format!("{code_id} {topic_id}");
  let has_code = code.is_some();
  let strength = f64::from(left) / f64::from(target.max(1));
  let meter_label = Signal::derive(move || {
    tf(
      "rpg.dex-strength-label",
      &[&left.to_string(), &target.to_string()],
    )
  });

  view! {
    <li class="md-dex-row" data-due=due.then_some("true")>
      <ModernSpectrumSigil
        kind=qrm_kind(topic_key)
        strength=strength
      />
      <div class="md-dex-row-body">
        <div class="md-dex-row-head">
          <span id=code_id class="md-dex-code" data-none=(!has_code).then_some("true")>
            {if let Some(code) = code {
              view! { {code} }.into_any()
            } else {
              // 没有题号：可见的 `—` 不读，读屏改读「无题目编号」；两者都在这个 id 里，
              // 排查链接的 `aria-describedby` 才读得到。
              view! {
                <span aria-hidden="true">"—"</span>
                <span class="sr-only">{move || t("rpg.dex-no-code")}</span>
              }
                .into_any()
            }}
          </span>
          <span id=topic_id class="md-dex-row-topic">{move || topic_text(topic_key, topic_name)}</span>
          {if due {
            view! {
              <Badge tone=BadgeTone::Accent>{move || t("rpg.monster-due")}</Badge>
            }
              .into_any()
          } else {
            view! { <Badge>{move || tp("rpg.monster-wait", days, &[&days.to_string()])}</Badge> }
              .into_any()
          }}
        </div>
        <p class="md-dex-q">{question}</p>
        <div class="md-dex-meta">
          <span>{move || tp("learning.wrong-times", wrong, &[&wrong.to_string()])}</span>
          <span class="md-dex-left">
            {move || tp("rpg.monster-hits-left", u32::from(left), &[&left.to_string()])}
          </span>
          <ModernSegMeter
            filled=Signal::stored(left)
            total=Signal::stored(target)
            label=meter_label
          />
        </div>
      </div>
      <div class="md-dex-row-action">
        <ButtonLink
          href=href
          variant=Variant::Outline
          size=Size::Sm
          aria_describedby=describedby
        >
          {move || t("rpg.monster-challenge")}
        </ButtonLink>
      </div>
    </li>
  }
}
