//! 现代风页脚：品牌 + 三列站内入口 + 版权底栏（对应设计板 `F.pageFoot`）。

use leptos::prelude::*;

use crate::i18n::t;

use super::BrandMark;

#[component]
pub fn ModernFooter() -> impl IntoView {
  view! {
    <footer class="md-root md-footer print-hide">
      // 版心与左右内边距取 `.md-shell`（= `--md-page-max` / `--md-page-pad`）：
      // 页脚自己写一个 1200 + px-5 的话，左右边缘会比正文各缩一截。
      <div class="md-shell">
        <div class="md-footer-top">
          <div class="md-footer-brand">
            // 站标与顶栏共用 `BrandMark`（天线塔 + 塔顶信标与双侧电波）。
            <BrandMark />
            <div>
              <div class="md-footer-name">{move || t("shell.footer-brand")}</div>
              <p class="md-footer-tagline">{move || t("shell.footer-tagline")}</p>
            </div>
          </div>
          <nav class="md-footer-cols" aria-label=move || t("shell.footer-navigation")>
            <div class="md-footer-col">
              <span class="md-label">{move || t("shell.exam-practice")}</span>
              <a class="md-footer-link" href="/practice">
                {move || t("shell.practice")}
              </a>
              <a class="md-footer-link" href="/exam">
                {move || t("shell.mock-exam")}
              </a>
              <a class="md-footer-link" href="/daily-challenge">
                {move || t("learning.daily-challenge")}
              </a>
              <a class="md-footer-link" href="/mistakes">
                {move || t("shell.mistakes")}
              </a>
            </div>
            <div class="md-footer-col">
              <span class="md-label">{move || t("shell.footer-resources")}</span>
              <a class="md-footer-link" href="/reference">
                {move || t("shell.exam-reference-title")}
              </a>
              <a class="md-footer-link" href="/glossary">
                {move || t("shell.glossary")}
              </a>
              <a class="md-footer-link" href="/prefixes">
                {move || t("shell.callsign-prefixes")}
              </a>
              <a class="md-footer-link" href="/bands">
                {move || t("knowledge.band")}
              </a>
            </div>
            <div class="md-footer-col">
              <span class="md-label">{move || t("shell.footer-about")}</span>
              <a class="md-footer-link" href="/progress">
                {move || t("shell.progress")}
              </a>
              <a class="md-footer-link" href="/achievements">
                {move || t("learning.achievement-wall")}
              </a>
              // GPL-3.0 的解码器 wasm 随站点分发：许可说明与源码出处必须在每页都够得着。
              // 可见文本是「许可」，aria-label 以它开头并展开成完整说明（与像素风页脚同口径）。
              <a
                class="md-footer-link"
                href="/license.html"
                aria-label=move || t("shell.license-notice")
              >
                {move || t("shell.license")}
              </a>
              <a class="md-footer-link" href="/backup">
                {move || t("tools.data-backup")}
              </a>
            </div>
          </nav>
        </div>
        <div class="md-footer-base">
          <span>{move || t("shell.footer-copyright")}</span>
          <span>{move || t("shell.amateur-radio-exams-knowledge")}</span>
          // 题库来源与站点源码是署名 / 合规信息，不能只躲在二级页面里（像素风页脚同样常驻）。
          <a
            class="md-footer-link"
            href="http://www.crac.org.cn/News/List?type=6&y="
            rel="nofollow"
            aria-label=move || t("shell.crac-question-bank-source")
          >
            {move || t("shell.crac-question-bank")}
          </a>
          <a
            class="md-footer-link"
            href="https://github.com/lf-wxp/ham-web"
            rel="nofollow"
          >
            {move || t("shell.github-repository")}
          </a>
        </div>
      </div>
    </footer>
  }
}
