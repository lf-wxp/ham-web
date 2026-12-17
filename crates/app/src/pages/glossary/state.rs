//! 术语表页面状态：现代风与像素风共用的筛选、防抖、题库统计与分页状态。
//!
//! 两套皮肤只保留各自 DOM 与滚动目标；`?q=`、筛选派生、题库加载与分批统计都只在这里实现一次。

use std::collections::HashMap;

use ham_web_core::glossary::{GlossaryEntry, page_base_indices, page_filtered_indices};
use leptos::prelude::*;
use leptos::task::spawn_local;
use leptos_router::hooks::use_query_map;

use super::hits::{self, HitMap};
use super::{ALL, Haystacks, PAGE, is_countable};

/// 术语表页面共享状态。所有字段都是信号 / Memo，可直接分发给两套皮肤的视图。
#[derive(Clone, Copy)]
pub(super) struct GlossaryState {
  pub kw: RwSignal<String>,
  pub cat: RwSignal<String>,
  pub abbr_only: RwSignal<bool>,
  pub visible: RwSignal<usize>,
  pub hit_map: RwSignal<HitMap>,
  /// 题库加载失败：词条仍可浏览与搜索，但题库读数不应伪装成全零。
  pub banks_unavailable: RwSignal<bool>,
  /// 当前范围（排除「用语」，可叠加只看英文缩写）的原表下标。
  pub base: Memo<Vec<usize>>,
  pub base_len: Memo<usize>,
  pub cat_count: Memo<HashMap<&'static str, usize>>,
  pub filtered: Memo<Vec<usize>>,
  kw_settled: RwSignal<String>,
}

impl GlossaryState {
  pub(super) fn new(entries: &'static [GlossaryEntry]) -> Self {
    let query = use_query_map();

    let kw = RwSignal::new(String::new());
    let cat = RwSignal::new(ALL.to_owned());
    let abbr_only = RwSignal::new(false);
    let visible = RwSignal::new(PAGE);
    let haystacks: RwSignal<Option<Haystacks>> = RwSignal::new(None);
    let hit_map: RwSignal<HitMap> = RwSignal::new(HitMap::new());
    let banks_unavailable = RwSignal::new(false);

    // 搜索框绑 `kw`，筛选按防抖后的副本算（`debounced`）；程序写入（地址、参见跳转）两份一起写。
    let kw_settled = crate::debounced::use_debounced(kw, crate::debounced::SEARCH_DEBOUNCE);

    // 支持 /glossary?q=驻波比 直接定位
    Effect::new(move |_| {
      if let Some(q) = query.with(|q| q.get("q")) {
        kw_settled.set(q.clone());
        kw.set(q);
        cat.set(ALL.to_owned());
        crate::debounced::set_if_changed(visible, PAGE);
      }
    });

    // 题库已在内存里时同步命中缓存（再进来不闪「统计中」）；否则首帧之后再拼检索文本。
    spawn_local(async move {
      let banks = hits::load_banks().await;
      if banks.iter().any(|(_, qs)| qs.is_none()) {
        let _ = banks_unavailable.try_set(true);
        return;
      }
      if let Some((h, cached)) = hits::cached(&banks) {
        let _ = hit_map.try_set(cached);
        let _ = haystacks.try_set(Some(h));
        return;
      }
      crate::after_paint::after_next_paint(move || {
        let _ = haystacks.try_set(Some(hits::build(banks)));
      });
    });

    let base: Memo<Vec<usize>> = Memo::new(move |_| page_base_indices(entries, abbr_only.get()));
    let base_len: Memo<usize> = Memo::new(move |_| base.with(Vec::len));

    let cat_count: Memo<HashMap<&'static str, usize>> = Memo::new(move |_| {
      let mut m: HashMap<&'static str, usize> = HashMap::new();
      base.with(|idx| {
        for &i in idx {
          *m.entry(entries[i].category_key()).or_default() += 1;
        }
      });
      m
    });

    let filtered: Memo<Vec<usize>> = Memo::new(move |_| {
      let q = kw_settled.with(|k| k.trim().to_lowercase());
      let c = cat.get();
      base.with(|base| page_filtered_indices(entries, base, &q, (c != ALL).then_some(c.as_str())))
    });

    // 统计当前显示的词条里还没统计过的术语：首帧之后每帧一批（`hits::BATCH`）。
    // 列表换了就开新一轮，旧一轮在下一帧发现代号不对自行停下。
    let round = StoredValue::new(0u32);
    Effect::new(move |_| {
      let Some(h) = haystacks.get() else { return };
      let shown: Vec<&'static str> = filtered.with(|f| {
        f.iter()
          .take(visible.get())
          .map(|&i| entries[i].term.as_str())
          .filter(|term| is_countable(term))
          .collect()
      });
      let pending: Vec<&'static str> =
        hit_map.with_untracked(|m| shown.into_iter().filter(|t| !m.contains_key(t)).collect());
      if pending.is_empty() {
        return;
      }
      let this = round.get_value().wrapping_add(1);
      round.set_value(this);
      let mut queue = pending.into_iter();
      crate::after_paint::each_frame(move || {
        if round.try_get_value() != Some(this) {
          return false;
        }
        let batch: Vec<_> = queue
          .by_ref()
          .take(hits::BATCH)
          .map(|term| (term, hits::count(&h, term)))
          .collect();
        if batch.is_empty() {
          return false;
        }
        hit_map.try_update(|m| m.extend(batch)).is_some()
      });
    });

    Self {
      kw,
      cat,
      abbr_only,
      visible,
      hit_map,
      banks_unavailable,
      base,
      base_len,
      cat_count,
      filtered,
      kw_settled,
    }
  }

  /// 输入框逐字回写：只重置分页起点，不立即改筛选结果（等防抖副本）。
  pub(super) fn set_keyword(&self, value: String) {
    self.kw.set(value);
    crate::debounced::set_if_changed(self.visible, PAGE);
  }

  /// 分类只筛选当前集合，不改搜索词。
  pub(super) fn set_category(&self, key: String) {
    self.cat.set(key);
    crate::debounced::set_if_changed(self.visible, PAGE);
  }

  /// 「只看英文缩写」开关；分类计数与结果数由派生 Memo 同步更新。
  pub(super) fn set_abbr_only(&self, value: bool) {
    self.abbr_only.set(value);
    crate::debounced::set_if_changed(self.visible, PAGE);
  }

  /// 空态「清空筛选」：一次复位搜索、分类与只看缩写；焦点由调用方交还搜索框。
  pub(super) fn clear_filters(&self) {
    self.kw.set(String::new());
    self.kw_settled.set(String::new());
    self.cat.set(ALL.to_owned());
    self.abbr_only.set(false);
    crate::debounced::set_if_changed(self.visible, PAGE);
  }

  /// 参见跳转：把搜索词设为目标词、回到全部分类并关闭只看缩写，避免目标被筛掉。
  pub(super) fn jump_to(&self, term: String) {
    self.kw_settled.set(term.clone());
    self.kw.set(term);
    self.cat.set(ALL.to_owned());
    self.abbr_only.set(false);
    crate::debounced::set_if_changed(self.visible, PAGE);
  }
}
