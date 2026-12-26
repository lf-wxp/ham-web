//! 表格与数据：表格全族、排序 / 密度、空表、分页、结果计数与分批加载。

use leptos::prelude::*;

use crate::components::common::{LoadMore, ResultCount, SectionCard};
use crate::i18n::t;
use crate::ui::{
  Chip, ChipGroup, Pagination, Separator, SortOrder, Table, TableBody, TableCell, TableDensity,
  TableEmpty, TableHead, TableHeader, TableRow,
};

const ROWS: &[(&str, &str, &str)] = &[
  ("20m", "14.000", "CW"),
  ("40m", "7.000", "SSB"),
  ("2m", "144.000", "FM"),
];

const TOTAL: usize = 24;

#[component]
pub fn DataGallery() -> impl IntoView {
  let page = RwSignal::new(1_u32);
  let visible = RwSignal::new(6_usize);
  let density = RwSignal::new(String::from("standard"));
  let selected = RwSignal::new(0_usize);
  let sort_col = RwSignal::new(0_usize);
  let sort_desc = RwSignal::new(false);
  let modern = crate::kit::is_modern_at_mount();
  let sorted_rows = move || {
    let mut rows: Vec<(&str, &str, &str)> = ROWS.to_vec();
    match sort_col.get() {
      1 => rows.sort_by(|a, b| a.1.cmp(b.1)),
      2 => rows.sort_by(|a, b| a.2.cmp(b.2)),
      _ => rows.sort_by(|a, b| a.0.cmp(b.0)),
    }
    if sort_desc.get() {
      rows.reverse();
    }
    rows
  };
  let count = Signal::derive(move || visible.get().min(TOTAL));
  let shown = Memo::new(move |_| (0..visible.get().min(TOTAL)).collect::<Vec<usize>>());

  view! {
    <SectionCard title=Signal::derive(move || t("design.comp-data"))>
      <div class="space-y-4 p-4">
        <p class="text-xs leading-relaxed text-muted-foreground">
          {move || t("design.comp-data-hint")}
        </p>

        // 密度是现代专属（像素表格的行高固定，`TableDensity` 不产出类名）；
        // 像素风不摆一排点了没反应的胶囊。
        {modern
          .then(|| {
            view! {
              <div class="flex flex-wrap items-center gap-2">
                <code class="text-xs text-muted-foreground">{move || t("log.density")}</code>
                <ChipGroup
                  value=density
                  on_change=Callback::new(move |v: String| density.set(v))
                  aria_label=Signal::derive(move || t("log.density"))
                >
                  <Chip value="compact">{move || t("design.comp-density-compact")}</Chip>
                  <Chip value="standard">{move || t("design.comp-density-standard")}</Chip>
                  <Chip value="loose">{move || t("design.comp-density-loose")}</Chip>
                </ChipGroup>
              </div>
            }
          })}

        <div class="grid gap-3 lg:grid-cols-2">
          <div class="space-y-2 min-w-0">
            <code class="block text-xs text-muted-foreground">"TableDensity / SortOrder / selected"</code>
            {move || {
              let cls = if modern {
                match density.get().as_str() {
                  "compact" => "min-w-[640px] md-table-compact",
                  "loose" => "min-w-[640px] md-table-loose",
                  _ => "min-w-[640px]",
                }
              } else {
                "min-w-[640px]"
              };
              // 排序状态是纯值 prop，必须在闭包体里先读成局部变量：
              // 直接写在 `sort=` 表达式里的 `.get()` 会被一次性求值（组件属性
              // 不在追踪上下文里），点击表头后 aria-sort 与行序都不会更新。
              let sort = move |col: usize| {
                if sort_col.get() == col {
                  if sort_desc.get() { SortOrder::Descending } else { SortOrder::Ascending }
                } else {
                  SortOrder::None
                }
              };
              let band_sort = sort(0);
              let freq_sort = sort(1);
              let mode_sort = sort(2);
              view! {
              <Table
                aria_label=crate::ui::TextValue::i18n("design.comp-table-title")
                class=cls
              >
                <TableHead>
                  <TableRow>
                    <TableHeader
                      sort=band_sort
                      on_click=Callback::new(move |_| {
                        if sort_col.get_untracked() == 0 {
                          sort_desc.update(|v| *v = !*v);
                        } else {
                          sort_col.set(0);
                          sort_desc.set(false);
                        }
                      })
                    >
                      {move || t("design.comp-table-band")}
                    </TableHeader>
                    <TableHeader
                      sort=freq_sort
                      on_click=Callback::new(move |_| {
                        if sort_col.get_untracked() == 1 {
                          sort_desc.update(|v| *v = !*v);
                        } else {
                          sort_col.set(1);
                          sort_desc.set(false);
                        }
                      })
                    >
                      {move || t("design.comp-table-freq")}
                    </TableHeader>
                    <TableHeader
                      sort=mode_sort
                      on_click=Callback::new(move |_| {
                        if sort_col.get_untracked() == 2 {
                          sort_desc.update(|v| *v = !*v);
                        } else {
                          sort_col.set(2);
                          sort_desc.set(false);
                        }
                      })
                    >
                      {move || t("design.comp-table-mode")}
                    </TableHeader>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {move || {
                    sorted_rows()
                      .into_iter()
                      .enumerate()
                      .map(|(i, (band, freq, mode))| {
                        view! {
                          <TableRow
                            selected=selected.get() == i
                            on_click=Callback::new(move |_| selected.set(i))
                          >
                            <TableHeader scope="row">{band}</TableHeader>
                            <TableCell numeric=true>{freq}</TableCell>
                            <TableCell>{mode}</TableCell>
                          </TableRow>
                        }
                      })
                      .collect_view()
                  }}
                </TableBody>
              </Table>
              }
                .into_any()
            }}
          </div>
          <div class="space-y-2 min-w-0">
            // 像素风的密度固定，这张表在像素风只承担「空表」样张。
            <code class="block text-xs text-muted-foreground">
              {if modern { "TableDensity::Compact" } else { "TableEmpty" }}
            </code>
            <Table
              aria_label=crate::ui::TextValue::i18n("design.comp-table-compact")
              density=TableDensity::Compact
              class="min-w-[640px]"
            >
              <TableHead>
                <TableRow>
                  <TableHeader>{move || t("design.comp-table-band")}</TableHeader>
                  <TableHeader>{move || t("design.comp-table-freq")}</TableHeader>
                  <TableHeader>{move || t("design.comp-table-mode")}</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableEmpty
                  cols=3
                  label=Signal::derive(move || t("design.comp-table-empty"))
                />
              </TableBody>
            </Table>
          </div>
        </div>

        <Separator />

        <div class=crate::kit::tile_class("space-y-3 p-3")>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <code class="text-xs text-muted-foreground">"Pagination"</code>
            <span class=crate::kit::stat_text_class("text-xs")>
              {move || format!("{} / 8", page.get())}
            </span>
          </div>
          <Pagination
            page=page
            total_pages=Signal::derive(|| 8_u32)
            on_change=Callback::new(move |p: u32| page.set(p))
            aria_label=Signal::derive(move || t("design.comp-pagination"))
          />
        </div>

        <div class=crate::kit::tile_class("space-y-3 p-3")>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <code class="text-xs text-muted-foreground">"ResultCount / LoadMore"</code>
            <ResultCount
              count=count
              class="text-xs text-muted-foreground"
            />
          </div>
          <div class="grid grid-cols-4 gap-1 sm:grid-cols-8">
            <For each=move || shown.get() key=|i| *i let:i>
              <code class=crate::kit::tag_class("text-center text-xs")>
                {move || format!("{:02}", i + 1)}
              </code>
            </For>
          </div>
          <LoadMore
            visible=visible
            total=Signal::derive(|| TOTAL)
            step=6
            class="w-full"
          />
        </div>
      </div>
    </SectionCard>
  }
}
