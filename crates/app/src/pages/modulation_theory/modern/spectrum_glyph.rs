//! 频谱示意条：载波 / 抑制载波、边带块与占宽括号。
//!
//! 配置与设计板 `S9.MDT_SPECS` 一致：只表达边带数量与相对位置，不按同一频率轴
//! 换算，也不标具体 Hz；整块是装饰（`aria-hidden`），语义由公式与说明承担。
//! 同一组件用于方式行的 DSB / SSB 小频谱（`size="mini"`）与带宽行的整幅频谱
//! （`size="row"`）。

use leptos::prelude::*;

use super::SpectrumKind;

pub(super) enum SpectrumSize {
  Mini,
  Row,
}

impl SpectrumKind {
  pub(super) fn as_str(self) -> &'static str {
    match self {
      Self::Am => "am",
      Self::Dsb => "dsb",
      Self::Ssb => "ssb",
      Self::Fm => "fm",
      Self::Nbfm => "nbfm",
    }
  }
}

/// 示意图只用固定百分比，不随视口或译文换算。
struct SpecLayout {
  carrier: bool,
  sides: &'static [&'static str],
  bracket: Option<&'static str>,
}

fn layout(kind: SpectrumKind) -> SpecLayout {
  const BOTH: &[&str] = &[
    "left:24%;width:18%;opacity:1",
    "left:58%;width:18%;opacity:1",
  ];
  match kind {
    SpectrumKind::Am => SpecLayout {
      carrier: true,
      sides: BOTH,
      bracket: Some("left:24%;right:24%"),
    },
    SpectrumKind::Dsb => SpecLayout {
      carrier: false,
      sides: BOTH,
      bracket: None,
    },
    SpectrumKind::Ssb => SpecLayout {
      carrier: false,
      sides: &["left:58%;width:24%;opacity:1"],
      bracket: Some("left:58%;right:18%"),
    },
    SpectrumKind::Fm => SpecLayout {
      carrier: true,
      sides: &[
        "left:42%;width:4%;opacity:1",
        "left:54%;width:4%;opacity:1",
        "left:34%;width:3%;opacity:.72",
        "left:63%;width:3%;opacity:.72",
        "left:27%;width:2%;opacity:.45",
        "left:71%;width:2%;opacity:.45",
      ],
      bracket: Some("left:27%;right:27%"),
    },
    SpectrumKind::Nbfm => SpecLayout {
      carrier: true,
      sides: &["left:42%;width:3%;opacity:1", "left:55%;width:3%;opacity:1"],
      bracket: Some("left:42%;right:42%"),
    },
  }
}

#[component]
pub(super) fn SpectrumGlyph(kind: SpectrumKind, size: SpectrumSize) -> impl IntoView {
  let spec = layout(kind);
  let size = match size {
    SpectrumSize::Mini => "mini",
    SpectrumSize::Row => "row",
  };
  let carrier_state = if spec.carrier { "on" } else { "off" };
  let sides = spec
    .sides
    .iter()
    .map(|&style| view! { <i class="md-mdt-spec-sb" style=style></i> })
    .collect_view();
  let bracket = spec.bracket.map(|style| {
    view! {
      <span class="md-mdt-spec-bracket" style=style></span>
    }
  });

  view! {
    <div class="md-mdt-spec" data-kind=kind.as_str() data-size=size aria-hidden="true">
      <span class="md-mdt-spec-axis"></span>
      {sides}
      <i class="md-mdt-spec-carrier" data-state=carrier_state style="left:50%"></i>
      {bracket}
    </div>
  }
}
