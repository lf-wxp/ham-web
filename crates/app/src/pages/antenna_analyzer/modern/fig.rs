//! 仪器卡与要点行的小图（120×72 线框，按容器宽度重绘）：三台仪器的读数形态与
//! 四条要点的本行关系。
//!
//! 七张小图只表示形态 / 关系，不承担真实读数；对读屏 `aria-hidden`（由
//! `ResponsiveGlyph` 默认处理），说明文字在卡片与要点行内。图内文字只用
//! `OPEN / SHORT / 50Ω / METAL / BODY / LONG / SHORT / WEAK / STRONG` 与 `+ / -`，
//! 不随语言翻译。

use leptos::prelude::*;

use crate::kit_modern::ResponsiveGlyph;

/// 本页七张小图的种类：三台仪器（01 测量工具）+ 四条要点（04 使用要点）。
#[derive(Clone, Copy)]
pub(super) enum AnzFigKind {
  ToolNanoVna,
  ToolAnalyzer,
  ToolSwr,
  TipCal,
  TipEnv,
  TipTrim,
  TipNoise,
}

impl AnzFigKind {
  /// 按 `AnalyzerToolMeta::key` 选仪器小图；不认识的键回退第一张。
  pub(super) fn tool(key: &str) -> Self {
    match key {
      "analyzer" => Self::ToolAnalyzer,
      "swr" => Self::ToolSwr,
      _ => Self::ToolNanoVna,
    }
  }

  /// 按 `AnalyzerTipMeta::key` 选要点小图；不认识的键回退第一张。
  pub(super) fn tip(key: &str) -> Self {
    match key {
      "env" => Self::TipEnv,
      "trim" => Self::TipTrim,
      "noise" => Self::TipNoise,
      _ => Self::TipCal,
    }
  }

  fn markup(self) -> &'static str {
    match self {
      Self::ToolNanoVna => NANOVNA_FIG,
      Self::ToolAnalyzer => ANALYZER_FIG,
      Self::ToolSwr => SWR_FIG,
      Self::TipCal => CAL_FIG,
      Self::TipEnv => ENV_FIG,
      Self::TipTrim => TRIM_FIG,
      Self::TipNoise => NOISE_FIG,
    }
  }
}

/// VNA 屏幕：圆图 + 旋钮 + 按键与端口。
const NANOVNA_FIG: &str = concat!(
  r#"<rect x="8" y="10" width="104" height="52" rx="4"></rect>"#,
  r#"<rect class="md-anz-fig-screen" x="16" y="18" width="54" height="36" rx="2"></rect>"#,
  r#"<circle class="md-anz-fig-soft" cx="45" cy="36" r="14"></circle>"#,
  r#"<path class="md-anz-fig-soft" d="M31 36H59"></path>"#,
  r#"<path class="md-anz-fig-trace" d="M31 36C37 28 53 44 59 36"></path>"#,
  r#"<circle class="md-anz-fig-dot" cx="51" cy="31" r="2.4"></circle>"#,
  r#"<circle cx="88" cy="28" r="9"></circle>"#,
  r#"<path d="M88 28l5-3"></path>"#,
  r#"<path d="M78 48h20M78 54h20"></path>"#,
  r#"<path d="M98 20v16"></path>"#,
);

/// 天分仪屏幕：扫频曲线 + 谐振标记 + 旋钮。
const ANALYZER_FIG: &str = concat!(
  r#"<rect x="8" y="10" width="104" height="52" rx="4"></rect>"#,
  r#"<rect class="md-anz-fig-screen" x="16" y="18" width="54" height="36" rx="2"></rect>"#,
  r#"<path class="md-anz-fig-soft" d="M20 30H66"></path>"#,
  r#"<path class="md-anz-fig-trace" d="M20 26C30 28 38 46 42 48C46 46 54 28 66 26"></path>"#,
  r#"<path class="md-anz-fig-dot" d="M42 44V52"></path>"#,
  r#"<circle cx="88" cy="28" r="9"></circle>"#,
  r#"<path d="M88 28l-5-3"></path>"#,
  r#"<path d="M78 48h20M78 54h20"></path>"#,
  r#"<path d="M100 20v16"></path>"#,
);

/// 驻波表：表盘 + 指针 + 正反向功率条。
const SWR_FIG: &str = concat!(
  r#"<rect x="8" y="10" width="104" height="52" rx="4"></rect>"#,
  r#"<path class="md-anz-fig-soft" d="M20 50A18 18 0 0 1 56 50"></path>"#,
  r#"<path class="md-anz-fig-trace" d="M38 50l9-12"></path>"#,
  r#"<circle class="md-anz-fig-dot" cx="38" cy="50" r="2.2"></circle>"#,
  r#"<path class="md-anz-fig-soft" d="M20 58H56"></path>"#,
  r#"<rect class="md-anz-fig-trace" x="72" y="22" width="26" height="8" rx="1"></rect>"#,
  r#"<rect class="md-anz-fig-soft" x="72" y="38" width="18" height="8" rx="1"></rect>"#,
  r#"<path class="md-anz-fig-soft" d="M72 54h26"></path>"#,
);

/// 校准三件套：OPEN / SHORT / 50Ω，只画位置不写步骤。
const CAL_FIG: &str = concat!(
  r#"<circle cx="26" cy="30" r="10"></circle>"#,
  r#"<path d="M26 20v-5M26 45v5"></path>"#,
  r#"<rect x="52" y="22" width="16" height="16" rx="2"></rect>"#,
  r#"<path d="M60 30v6"></path>"#,
  r#"<rect x="86" y="22" width="20" height="16" rx="2"></rect>"#,
  r#"<path d="M90 26v8M94 26v8M98 26v8M102 26v8"></path>"#,
  r#"<text class="md-anz-fig-lab" x="26" y="56" text-anchor="middle">OPEN</text>"#,
  r#"<text class="md-anz-fig-lab" x="60" y="56" text-anchor="middle">SHORT</text>"#,
  r#"<text class="md-anz-fig-lab" x="96" y="56" text-anchor="middle">50Ω</text>"#,
);

/// 远离金属：天线 + 人形 + 金属块 + 斜杠，只画「离开」。
const ENV_FIG: &str = concat!(
  r#"<path class="md-anz-fig-soft" d="M26 58V18M26 26L14 38M26 32L38 20"></path>"#,
  r#"<path class="md-anz-fig-danger" d="M26 12a22 22 0 0 1 22 22"></path>"#,
  r#"<path class="md-anz-fig-danger" d="M26 12a22 22 0 0 0-22 22"></path>"#,
  r#"<circle cx="86" cy="24" r="5"></circle>"#,
  r#"<path d="M86 29v14M86 34l-8 8M86 34l8 8M86 43l-6 12M86 43l6 12"></path>"#,
  r#"<rect x="54" y="48" width="18" height="10" rx="1"></rect>"#,
  r#"<path class="md-anz-fig-danger" d="M52 46l22 14"></path>"#,
  r#"<text class="md-anz-fig-lab" x="26" y="66" text-anchor="middle">METAL / BODY</text>"#,
);

/// 边调边扫：偶极 + 加长 / 剪短箭头 + LONG / SHORT，只画方向。
const TRIM_FIG: &str = concat!(
  r#"<path d="M18 36H102"></path>"#,
  r#"<path class="md-anz-fig-trace" d="M18 36H8M18 36h-1"></path>"#,
  r#"<path class="md-anz-fig-soft" d="M14 30l-6 6 6 6"></path>"#,
  r#"<path class="md-anz-fig-soft" d="M94 30l6 6-6 6"></path>"#,
  r#"<text class="md-anz-fig-lab" x="10" y="24">+</text>"#,
  r#"<text class="md-anz-fig-lab" x="104" y="24" text-anchor="end">-</text>"#,
  r#"<text class="md-anz-fig-lab" x="10" y="58">LONG</text>"#,
  r#"<text class="md-anz-fig-lab" x="104" y="58" text-anchor="end">SHORT</text>"#,
);

/// 选带宽：VNA + 弱信号 / 强干扰，只画「干扰在附近」。
const NOISE_FIG: &str = concat!(
  r#"<rect x="8" y="20" width="34" height="26" rx="3"></rect>"#,
  r#"<path class="md-anz-fig-trace" d="M14 34c3-5 6 5 9 0s6 5 9 0"></path>"#,
  r#"<path class="md-anz-fig-soft" d="M50 12v44"></path>"#,
  r#"<path class="md-anz-fig-danger" d="M62 20l8 8-10 4 10 10-8 8"></path>"#,
  r#"<path class="md-anz-fig-soft" d="M62 16a20 20 0 0 1 0 40"></path>"#,
  r#"<text class="md-anz-fig-lab" x="12" y="58">WEAK</text>"#,
  r#"<text class="md-anz-fig-lab" x="84" y="58" text-anchor="end">STRONG</text>"#,
);

#[component]
pub(super) fn AnzFig(kind: AnzFigKind) -> impl IntoView {
  view! {
    <ResponsiveGlyph
      class="md-anz-fig"
      base_width=120.0
      base_height=72.0
      markup=kind.markup().to_owned()
    />
  }
}
