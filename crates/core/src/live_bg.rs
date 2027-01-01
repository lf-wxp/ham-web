//! 现代风动态背景（静默频段）的档位解析：纯逻辑，不依赖浏览器环境。
//!
//! 产品侧（`kit_modern::LiveBackground`）只负责采集环境并把结果写到
//! `<html data-live-bg>`；「什么环境落在哪一档」全在这里判定，由单元测试钉住
//! （规则说明见 `docs/ui/modern.md` §3「动态背景（静默频段）」）。

/// 用户在设置里选的动态背景偏好。
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum LiveBgPref {
  /// 按设备、电量与环境自动选档（缺省）。
  #[default]
  Auto,
  /// 尽可能完整（仍让位于系统减弱动效、站内动效降级与省流）。
  Full,
  /// 关闭动态背景（只剩静态底光）。
  Off,
}

impl LiveBgPref {
  /// 从存储里的字符串解析；不认识的值回退 `Auto`。
  #[must_use]
  pub fn parse(raw: &str) -> Self {
    match raw {
      "full" => Self::Full,
      "off" => Self::Off,
      _ => Self::Auto,
    }
  }

  /// 存储与设置控件用的一档字符串。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Auto => "auto",
      Self::Full => "full",
      Self::Off => "off",
    }
  }
}

/// 实际生效的档位，写到 `<html data-live-bg>`，CSS 只认这个属性。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum LiveBgTier {
  /// 静层（星空 + 地球地平线）+ 3 条电离层弧线 + 轨道卫星 + 瀑布扫描 + 两圈信标脉冲。
  Full,
  /// 静层 + 2 条电离层弧线（更慢、更淡），没有轨道、扫描与脉冲。
  Lite,
  /// 整层不画（`display: none`）：与没有动态背景时完全一致。
  Static,
}

impl LiveBgTier {
  /// 写到 `<html data-live-bg>` 的值。
  #[must_use]
  pub const fn as_str(self) -> &'static str {
    match self {
      Self::Full => "full",
      Self::Lite => "lite",
      Self::Static => "static",
    }
  }
}

/// 采集到的运行环境。由 `crates/app` 从浏览器读取后传进来。
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub struct LiveBgEnv {
  /// 系统「减少动态效果」（`prefers-reduced-motion: reduce`）。
  pub reduced_motion: bool,
  /// 站内「动效降级」开关（`ui:pixelMotion` = `off`）。
  pub motion_off: bool,
  /// 浏览器「省流量」（`navigator.connection.saveData`）。
  pub save_data: bool,
  /// 有效连接类型在 3g 及以下。
  pub slow_network: bool,
  /// 电池供电且电量 ≤ 20%。
  pub battery_low: bool,
  /// 电池供电（未插电）：够不上低电量阈值时的「在电池上」。
  pub battery_powered: bool,
  /// 移动 / 平板：粗指针或窄视口（`width < 768px`）。
  pub handheld: bool,
}

/// 哪些有效连接类型按「慢网」处理：与省流同一档，降为静默。
///
/// 4g 及以上的桌面网络不算；读不到（Safari / Firefox 没有 `connection`）传空串，不算慢网。
#[must_use]
pub fn is_slow_network(effective_type: &str) -> bool {
  matches!(effective_type, "slow-2g" | "2g" | "3g")
}

/// 电池电量阈值：不高于它且未充电时降到静默档。
pub const LOW_BATTERY_LEVEL: f64 = 0.2;

/// 由偏好与环境解析实际档位。
///
/// 优先级：
/// 1. 用户选关闭、系统减弱动效、站内动效降级、省流、慢网 → 一律静默（无障碍与省流不被「完整」覆盖）；
/// 2. 用户选完整 → 完整（可覆盖自动档对移动端 / 电池的降档）；
/// 3. 自动：低电量且未充电 → 静默；移动端或电池供电 → 轻动；其余 → 完整。
#[must_use]
pub fn resolve_tier(pref: LiveBgPref, env: LiveBgEnv) -> LiveBgTier {
  if pref == LiveBgPref::Off
    || env.reduced_motion
    || env.motion_off
    || env.save_data
    || env.slow_network
  {
    return LiveBgTier::Static;
  }
  if pref == LiveBgPref::Full {
    return LiveBgTier::Full;
  }
  if env.battery_low {
    return LiveBgTier::Static;
  }
  if env.handheld || env.battery_powered {
    return LiveBgTier::Lite;
  }
  LiveBgTier::Full
}

#[cfg(test)]
mod tests {
  use super::*;

  fn desktop() -> LiveBgEnv {
    LiveBgEnv::default()
  }

  #[test]
  fn pref_parses_known_values_and_falls_back_to_auto() {
    assert_eq!(LiveBgPref::parse("auto"), LiveBgPref::Auto);
    assert_eq!(LiveBgPref::parse("full"), LiveBgPref::Full);
    assert_eq!(LiveBgPref::parse("off"), LiveBgPref::Off);
    assert_eq!(LiveBgPref::parse(""), LiveBgPref::Auto);
    assert_eq!(LiveBgPref::parse("FULL"), LiveBgPref::Auto);
    for pref in [LiveBgPref::Auto, LiveBgPref::Full, LiveBgPref::Off] {
      assert_eq!(LiveBgPref::parse(pref.as_str()), pref);
    }
  }

  #[test]
  fn desktop_auto_is_full_and_handheld_auto_is_lite() {
    assert_eq!(resolve_tier(LiveBgPref::Auto, desktop()), LiveBgTier::Full);
    let env = LiveBgEnv {
      handheld: true,
      ..desktop()
    };
    assert_eq!(resolve_tier(LiveBgPref::Auto, env), LiveBgTier::Lite);
  }

  #[test]
  fn battery_powered_drops_one_tier_and_low_battery_is_static() {
    let powered = LiveBgEnv {
      battery_powered: true,
      ..desktop()
    };
    assert_eq!(resolve_tier(LiveBgPref::Auto, powered), LiveBgTier::Lite);
    let low = LiveBgEnv {
      battery_powered: true,
      battery_low: true,
      ..desktop()
    };
    assert_eq!(resolve_tier(LiveBgPref::Auto, low), LiveBgTier::Static);
  }

  #[test]
  fn accessibility_motion_and_data_saving_always_win() {
    for env in [
      LiveBgEnv {
        reduced_motion: true,
        ..desktop()
      },
      LiveBgEnv {
        motion_off: true,
        ..desktop()
      },
      LiveBgEnv {
        save_data: true,
        ..desktop()
      },
      LiveBgEnv {
        slow_network: true,
        handheld: true,
        ..desktop()
      },
    ] {
      assert_eq!(resolve_tier(LiveBgPref::Auto, env), LiveBgTier::Static);
      assert_eq!(resolve_tier(LiveBgPref::Full, env), LiveBgTier::Static);
    }
  }

  #[test]
  fn off_is_static_even_on_a_plugged_in_desktop() {
    assert_eq!(resolve_tier(LiveBgPref::Off, desktop()), LiveBgTier::Static);
  }

  #[test]
  fn full_overrides_auto_downgrades_for_device_and_battery() {
    let mobile_on_battery = LiveBgEnv {
      handheld: true,
      battery_powered: true,
      battery_low: true,
      ..desktop()
    };
    assert_eq!(
      resolve_tier(LiveBgPref::Full, mobile_on_battery),
      LiveBgTier::Full
    );
  }

  #[test]
  fn slow_network_only_matches_3g_and_below() {
    for kind in ["slow-2g", "2g", "3g"] {
      assert!(is_slow_network(kind), "{kind}");
    }
    for kind in ["4g", "", "unknown"] {
      assert!(!is_slow_network(kind), "{kind}");
    }
  }

  #[test]
  fn tiers_round_trip_their_attribute_values() {
    assert_eq!(LiveBgTier::Full.as_str(), "full");
    assert_eq!(LiveBgTier::Lite.as_str(), "lite");
    assert_eq!(LiveBgTier::Static.as_str(), "static");
  }
}
