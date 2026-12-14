use leptos::prelude::*;
use leptos_router::NavigateOptions;

use crate::components::common::{PageContainer, PageHeader, StickyPanel};
use crate::icons::IconKind;
use crate::ui::{Directory, DirectoryGroup, DirectorySubItem, MobileNavDrawer};
use crate::util::{document, scroll_to_element, set_title};

use super::modern::ModernToolsPage;
use super::tool_mount::ToolMount;
use super::tool_switch::ToolSwitch;
use crate::i18n::t;

/// 工具目录（锚点 id + 目录标题词条）。标题必须走 i18n：这里存的是**词条 key** 而不是文字，
/// 否则 en / es 界面会露中文（i18n 检查器扫不到 const 数据）。
pub(super) const TOOL_NAV: &[(&str, &str)] = &[
  ("freq-wavelength", "tools.frequency-wavelength"),
  ("dbm-power", "tools.dbm-power"),
  ("decibel-gain", "tools.decibel-gain"),
  ("dbc", "tools.carrier-relative-dbc"),
  ("ohms-law", "tools.ohm-s-law"),
  ("cw-bandwidth", "tools.cw-required-bandwidth"),
  ("lc-resonance", "tools.lc-resonance"),
  ("reactance", "tools.capacitive-inductive-reactance"),
  ("antenna-length", "tools.antenna-length"),
  ("antenna-matcher", "tools.antenna-matching"),
  ("smith", "tools.smith-chart"),
  ("swr", "tools.swr"),
  ("cascade-gain", "tools.cascaded-gain"),
  ("resistor", "tools.resistors-in-series-parallel"),
  ("freq-units", "tools.frequency-units"),
  ("battery", "tools.battery-runtime"),
  ("off-grid", "tools.offgrid"),
  ("dbm-dbuv", "tools.dbm-db-v"),
  ("feedline-loss", "tools.feedline-loss"),
  ("filter-design", "tools.filter-design"),
  ("callsign-lookup", "tools.callsign-lookup"),
  ("distance-bearing", "tools.distance-bearing"),
  ("propagation-muf", "tools.propagation-muf"),
  ("doppler", "tools.satellite-doppler"),
  ("fspl", "tools.path-loss"),
  ("fresnel-zone", "tools.fresnel-zone"),
  ("path-profile", "tools.path-profile"),
  ("intermod", "tools.intermod"),
  ("parabolic-dish", "tools.parabolic-dish"),
  ("waveguide", "tools.waveguide"),
  ("rain-fade", "tools.rain-fade"),
  ("duty-power", "tools.duty-power"),
  ("ip3-cascade", "tools.ip3-cascade"),
  // 与正文小节标题同一条词条：目录里显示成完整标题（如「EIRP 有效辐射功率」）。
  ("eirp", "tools.eirp-effective-radiated-power"),
  ("link-budget", "tools.link-budget"),
  ("station-link", "tools.station-link"),
  ("external-noise", "tools.external-noise"),
  ("ground-wave", "tools.ground-wave"),
  ("lora", "tools.lora"),
  ("radiogram", "tools.radiogram"),
  ("receiver-sensitivity", "tools.receiver-sensitivity-toc"),
  ("noise-cascade", "tools.noise-cascade"),
  ("gain-conversion", "tools.gain-conversion"),
  ("resistor-code", "tools.resistor-colour-code"),
  ("smd-resistor", "tools.smd-resistor-code"),
  ("capacitor-code", "tools.capacitor-code"),
  ("contest-scorer", "tools.contest-scoring"),
  ("coil-yagi", "tools.coil-yagi-calculator"),
  ("attenuator", "tools.attenuator"),
  ("transformer", "tools.transformer-impedance"),
  ("utc-clock", "tools.utc-time-heading"),
  ("tx-line", "tools.transmission-line-impedance"),
  ("stub-match", "tools.stub-match"),
  ("atu-synth", "tools.atu-synth"),
  ("toroid-winding", "tools.toroid-winding"),
  ("common-mode-choke", "tools.common-mode-choke"),
  ("magnetic-loop", "tools.magloop"),
  ("loading-coil", "tools.loading-coil"),
  ("trap", "tools.trap"),
  ("wire-gauge", "tools.wire-gauge-and-voltage"),
  ("oscillator", "tools.crystal-oscillator"),
  ("rf-exposure", "tools.rf-exposure-evaluation"),
  ("tone-squelch", "tools.tone-squelch-and-repeater"),
  ("aprs-codec", "tools.aprs-codec"),
  ("soft-tnc", "tools.soft-tnc"),
  ("mode-encoder", "tools.digital-mode-encoding"),
];

/// 工具复杂度分档：只定版式契约，不排功能高低。
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub(super) enum ToolTier {
  /// 单值 / 双值：1 个结果，≤4 个输入，无表、无图、无选择器。
  A,
  /// 多参数 / 多结果：结果 ≥2、结果表、≥5 个输入，或带选择器 / 多行文本。
  B,
  /// 图联动：输入驱动图表 / 示意图。
  C1,
  /// 独立工作台：多面板 / 画布编辑 / 指针拖拽；只用于独立路由。
  C2,
}

impl ToolTier {
  /// 索引里按这三档分组；C2 不在 `/tools` 内嵌，另见 [`TOOL_WORKBENCHES`]。
  pub(super) const GROUPS: [Self; 3] = [Self::A, Self::B, Self::C1];

  pub(super) const fn code(self) -> &'static str {
    match self {
      Self::A => "A",
      Self::B => "B",
      Self::C1 => "C1",
      Self::C2 => "C2",
    }
  }

  pub(super) const fn label_key(self) -> &'static str {
    match self {
      Self::A => "tools.tier-a",
      Self::B => "tools.tier-b",
      Self::C1 => "tools.tier-c1",
      Self::C2 => "tools.tier-c2",
    }
  }

  /// 面板头右侧的短标签（设计板 `A 单值 / 双值` 的后半段）。
  pub(super) const fn short_label_key(self) -> &'static str {
    match self {
      Self::A => "tools.tier-a-short",
      Self::B => "tools.tier-b-short",
      Self::C1 => "tools.tier-c1-short",
      Self::C2 => "tools.tier-c2-short",
    }
  }
}

/// 66 个 `/tools` 小节的档位；与 [`TOOL_NAV`] 逐 id 对应，单测保证不重不漏。
///
/// 判定顺序 C2 → C1 → B → A，见 `docs/design/modern/s9-console-data-todo.md` L6。
/// `/tools` 里没有 C2；C2 只列独立工作台路由。
pub(super) const TOOL_TIERS: &[(&str, ToolTier)] = &[
  ("freq-wavelength", ToolTier::A),
  ("dbm-power", ToolTier::B),
  ("decibel-gain", ToolTier::B),
  ("dbc", ToolTier::A),
  ("ohms-law", ToolTier::A),
  ("cw-bandwidth", ToolTier::A),
  ("lc-resonance", ToolTier::A),
  ("reactance", ToolTier::A),
  ("antenna-length", ToolTier::A),
  ("antenna-matcher", ToolTier::A),
  ("smith", ToolTier::C1),
  ("swr", ToolTier::A),
  ("cascade-gain", ToolTier::A),
  ("resistor", ToolTier::A),
  ("freq-units", ToolTier::A),
  ("battery", ToolTier::A),
  ("off-grid", ToolTier::B),
  ("dbm-dbuv", ToolTier::A),
  ("feedline-loss", ToolTier::B),
  ("filter-design", ToolTier::B),
  ("callsign-lookup", ToolTier::A),
  ("distance-bearing", ToolTier::A),
  ("propagation-muf", ToolTier::A),
  ("doppler", ToolTier::A),
  ("fspl", ToolTier::A),
  ("fresnel-zone", ToolTier::B),
  ("path-profile", ToolTier::C1),
  ("intermod", ToolTier::B),
  ("parabolic-dish", ToolTier::B),
  ("waveguide", ToolTier::B),
  ("rain-fade", ToolTier::A),
  ("duty-power", ToolTier::B),
  ("ip3-cascade", ToolTier::B),
  ("eirp", ToolTier::A),
  ("link-budget", ToolTier::B),
  ("station-link", ToolTier::B),
  ("external-noise", ToolTier::B),
  ("ground-wave", ToolTier::B),
  ("lora", ToolTier::B),
  ("radiogram", ToolTier::B),
  ("receiver-sensitivity", ToolTier::A),
  ("noise-cascade", ToolTier::B),
  ("gain-conversion", ToolTier::A),
  ("resistor-code", ToolTier::A),
  ("smd-resistor", ToolTier::A),
  ("capacitor-code", ToolTier::A),
  ("contest-scorer", ToolTier::A),
  ("coil-yagi", ToolTier::A),
  ("attenuator", ToolTier::A),
  ("transformer", ToolTier::A),
  ("utc-clock", ToolTier::B),
  ("tx-line", ToolTier::B),
  ("stub-match", ToolTier::B),
  ("atu-synth", ToolTier::B),
  ("toroid-winding", ToolTier::B),
  ("common-mode-choke", ToolTier::B),
  ("magnetic-loop", ToolTier::B),
  ("loading-coil", ToolTier::A),
  ("trap", ToolTier::B),
  ("wire-gauge", ToolTier::B),
  ("oscillator", ToolTier::B),
  ("rf-exposure", ToolTier::A),
  ("tone-squelch", ToolTier::A),
  ("aprs-codec", ToolTier::A),
  ("soft-tnc", ToolTier::B),
  ("mode-encoder", ToolTier::B),
];

/// 独立工作台（C2）：多面板 / 画布编辑 / 指针拖拽，不做成 `/tools` 内嵌小节。
/// 只列已确认的路由；新工作台先在这里登记，再由索引链接过去。
pub(super) const TOOL_WORKBENCHES: &[&str] = &["/nec", "/smith", "/waveform-lab", "/sdr-waterfall"];

pub(super) fn tier_of(id: &str) -> Option<ToolTier> {
  TOOL_TIERS
    .iter()
    .find(|(key, _)| *key == id)
    .map(|(_, tier)| *tier)
}

/// 滚动到指定工具（让出吸顶页头，见 `util::scroll_to_element`）。
pub(super) fn scroll_to(id: &str) {
  if let Some(el) = document().get_element_by_id(id) {
    scroll_to_element(&el);
    // 落点闪一下：66 个计算器长得一模一样，跳过去之后如果没有任何标记，
    // 用户会怀疑「到底跳到哪了」。属性只写给现代风的 `.md-panel`，像素页没有这条规则。
    let _ = el.set_attribute("data-flash", "true");
    let target = el.clone();
    set_timeout(
      move || {
        let _ = target.remove_attribute("data-flash");
      },
      std::time::Duration::from_millis(900),
    );
  }
}

/// 点目录跳到某个计算器：还有没挂上的就先全部挂上，下一帧按真实高度再滚
/// （否则落点按占位高度算，挂完之后目标已经被挤到别处）。
pub(super) fn jump_to(mount: ToolMount, id: &'static str) {
  if mount.all_mounted() {
    scroll_to(id);
    return;
  }
  mount.mount_all();
  request_animation_frame(move || scroll_to(id));
}

#[component]
pub fn ToolsPage() -> impl IntoView {
  set_title("shell.calculators");
  // 本页渲染 `crates/core` 的中文原文，译文词典要自己挂一次拉取（本页不是 `KnowledgePage`）。
  crate::data::use_knowledge_i18n();
  // 计算器主体分批挂载（见 `tool_mount`）：首屏先出，其余每帧放行一批。
  // 现代风按分组铺开，先挂屏幕上先出现的；像素风仍是 `TOOL_NAV` 的平铺顺序。
  let mount = ToolMount::provide(if crate::kit::is_modern_at_mount() {
    super::tool_groups::PAGE_ORDER.as_slice()
  } else {
    TOOL_NAV
  });
  mount.start();
  // 移动端工具导航抽屉的开关：选中工具后要主动收起。
  let nav_open = RwSignal::new(false);
  // 路由切换后不会自动跳到锚点（如外链 `/tools#parabolic-dish`），挂载后手动滚动
  let hash = leptos_router::hooks::use_location().hash;
  let navigate = leptos_router::hooks::use_navigate();
  Effect::new(move |_| {
    if let Some(id) = hash.get().strip_prefix('#').filter(|id| !id.is_empty()) {
      // 备份已独立成 `/backup`：旧书签与外链 `/tools#backup` 在这里转过去。
      // `replace` 不留历史记录，否则回退键会又被弹回 `/backup`。
      if id == "backup" {
        navigate(
          "/backup",
          NavigateOptions {
            replace: true,
            ..Default::default()
          },
        );
        return;
      }
      // 落点按真实高度算：先把还没挂上的计算器全部挂上（主体在这一帧里写进 DOM），下一帧再滚。
      mount.mount_all();
      let id = id.to_owned();
      request_animation_frame(move || scroll_to(&id));
    }
  });

  if crate::kit::is_modern_at_mount() {
    return view! { <ModernToolsPage mount=mount /> }.into_any();
  }

  // 工具导航列表（像素风的移动端抽屉）：按档位分组的目录行，外面套 `Directory`。
  let tool_nav_items = move || {
    let tier_groups = ToolTier::GROUPS
      .into_iter()
      .map(|tier| {
        let items = TOOL_NAV
          .iter()
          .filter(|(id, _)| tier_of(id) == Some(tier))
          .map(|&(id, key)| {
            view! {
              <DirectorySubItem
                label=Signal::derive(move || crate::data::core_text_tracked(key))
                meta=tier.code()
                on_click=Callback::new(move |_| {
                  jump_to(mount, id);
                  nav_open.set(false);
                })
              />
            }
          })
          .collect_view();
        view! {
          <DirectoryGroup label=Signal::derive(move || t(tier.label_key()))>{items}</DirectoryGroup>
        }
      })
      .collect_view();
    // 链接文案用注册表里的页面标题（走词典拉取），不直接显示原始路径：
    // `/nec`、`/waveform-lab` 这类路径读屏念出来不是名字，en/es 也翻不了。
    // 工作台是跨页跳转，保留 `<a href>`（中键新开 / 右键复制地址），不塞进按钮式的 `DirectorySubItem`。
    let workbenches = TOOL_WORKBENCHES
      .iter()
      .filter_map(|path| {
        ham_web_core::registry::MODULES
          .iter()
          .find(|m| m.path == *path)
          .map(|m| (*path, m.title))
      })
      .map(|(path, title)| {
        view! {
          <a
            href=path
            class="block px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            {move || crate::data::core_text_tracked(title)}
          </a>
        }
      })
      .collect_view();
    view! {
      {tier_groups}
      <DirectoryGroup label=Signal::derive(move || t(ToolTier::C2.label_key()))>
        {workbenches}
      </DirectoryGroup>
    }
  };
  // 像素风：按 `TOOL_NAV` 顺序平铺，每个小节的外壳与主体分两段（见 `ToolSection`）。
  let sections = move || {
    view! {
      <div class="space-y-6">
        {TOOL_NAV
          .iter()
          .map(|&(id, _)| view! { <ToolSwitch id=id /> })
          .collect_view()}
      </div>
    }
  };

  view! {
    <div class="min-h-svh animate-in fade-in slide-in-from-bottom-2 duration-(--motion-normal) ease-out">
      <PageHeader
        title=move || t("shell.calculators")
        subtitle=move || t("tools.frequency-wavelength-power-gain")
      />

      <PageContainer class="space-y-0">
        <MobileNavDrawer
          open=nav_open
          title=Signal::derive(move || t("tools.tool-catalogue"))
          button_label=Signal::derive(move || t("tools.tool-catalogue"))
          icon=IconKind::SlidersHorizontal
          class="lg:hidden"
        >
          <Directory bare=true aria_label=Signal::derive(move || t("tools.tool-catalogue"))>
            {tool_nav_items()}
          </Directory>
        </MobileNavDrawer>

        <div class="grid gap-6 lg:grid-cols-[14rem_1fr]">
          <aside class="hidden lg:block">
            <StickyPanel class=crate::kit::card_class_with("p-3")>
              <div class="mb-2 px-2 text-xs text-muted-foreground">{move || t("tools.tool-navigation")}</div>
              <Directory
                bare=true
                aria_label=Signal::derive(move || t("tools.tool-catalogue"))
                class="max-h-[calc(100svh-var(--sticky-top)-70px)] overflow-y-auto overscroll-contain pr-1"
              >
                {tool_nav_items()}
              </Directory>
            </StickyPanel>
          </aside>

          {sections()}
        </div>
      </PageContainer>
    </div>
  }
  .into_any()
}

#[cfg(test)]
mod tests {
  use std::collections::HashSet;

  use super::{TOOL_NAV, TOOL_TIERS, TOOL_WORKBENCHES, ToolTier, tier_of};

  #[test]
  fn every_tool_has_exactly_one_tier() {
    let ids: HashSet<&str> = TOOL_NAV.iter().map(|(id, _)| *id).collect();
    assert_eq!(ids.len(), TOOL_NAV.len(), "TOOL_NAV 有重复 id");
    let mut tiered = HashSet::new();
    for (id, tier) in TOOL_TIERS {
      assert!(ids.contains(id), "档位表里有未知工具：{id}");
      assert!(tiered.insert(*id), "工具 {id} 被分了多档");
      assert_ne!(*tier, ToolTier::C2, "/tools 小节不可能是 C2：{id}");
    }
    assert_eq!(tiered.len(), ids.len(), "有工具没有分档");
    for (id, _) in TOOL_NAV {
      assert!(tier_of(id).is_some(), "tier_of 漏了 {id}");
    }
    let count = |t: ToolTier| TOOL_TIERS.iter().filter(|(_, x)| *x == t).count();
    assert_eq!(
      (count(ToolTier::A), count(ToolTier::B), count(ToolTier::C1)),
      (34, 30, 2)
    );
  }

  #[test]
  fn workbench_paths_are_registered_routes() {
    for path in TOOL_WORKBENCHES {
      assert!(
        ham_web_core::registry::MODULES
          .iter()
          .any(|m| m.path == *path),
        "C2 工作台路径未在注册表登记：{path}"
      );
    }
  }
}
