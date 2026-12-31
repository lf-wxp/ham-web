#!/bin/sh
# prune-cache 按份数保留，clean-stale 按天数回收。两者共用归属判断、目录锁和删除路径。
# incremental/ 的名字无法反推出所属包（不同项目的 build、test 等会同名），一律保留。
# macOS 的旧调试目标文件见 rust-lang/rust#161824；只有能核对全部引用时才回收。
set -eu
export LC_ALL=C CDPATH=
umask 077
cd -P "$(dirname "$0")/.."
workspace=$PWD
dry_run=${DRY_RUN:-0}
case "$dry_run" in 0 | 1) ;; *) echo "DRY_RUN 只能是 0 或 1" >&2; exit 1 ;; esac
main=${CARGO_TARGET_DIR:-target}
dev=${DEV_TARGET_DIR:-$main/dev}
# agent 的编译目录（见 Makefile.toml）。刻意不读环境变量：隔离测试会继承外层环境，读了就会扫到真实目录。
agent=target/agent
mode=${1:-}
case "$mode" in
  --stale) limit=${CLEAN_STALE_DAYS-14}; setting=CLEAN_STALE_DAYS ;;
  --preview) limit=${KEEP_BUILDS-2}; setting=KEEP_BUILDS; dry_run=1 ;;
  '' | --background) limit=${KEEP_BUILDS-2}; setting=KEEP_BUILDS ;;
  *) echo "未知参数：$mode" >&2; exit 1 ;;
esac
valid=0
case "$limit" in
  '' | *[!0-9]*) ;;
  *[1-9]*) valid=1 ;;
esac
if [ "$valid" != 1 ]; then
  echo "$setting 必须是正整数，当前：$limit" >&2
  exit 1
fi

# 只锁已经用只读描述符打开的目录或文件。即使预览、缺锁、竞争失败也不会创建锁文件。
lock() {
  rc=0
  if command -v lockf >/dev/null 2>&1; then
    lockf -s -t 0 "$1" || rc=$?
  elif command -v flock >/dev/null 2>&1; then
    flock -n -E 75 "$1" || rc=$?
  else
    echo "没有 lockf / flock，无法安全回收" >&2
    exit 1
  fi
  case "$rc" in
    0) return 0 ;;
    75) echo "$2：锁忙，跳过" >&2; return 1 ;;
    *) echo "$2：加锁失败（$rc）" >&2; exit "$rc" ;;
  esac
}

# 每个可执行文件都要有能与本目录实物对上的 OSO 记录。不能用第一份成功掩盖后面的失败。
stale_objects() {
  out=$1
  find "$out" -maxdepth 1 -type f -perm -100 ! -name '*.o' ! -name '*.rlib' >"$tmp/bins"
  [ -s "$tmp/bins" ] || return 0
  find "$out" -maxdepth 1 -type f -name "$2.*.rcgu.o" ! -path "*$newline*" >"$tmp/present"
  # 倒数第三段是编译批次，只有一批就省去较慢的 nm。
  batches=$(awk -F. '!seen[$(NF-2)]++ { n++ } END { print n+0 }' "$tmp/present")
  [ "$batches" -gt 1 ] || return 0
  : >"$tmp/refs"
  while IFS= read -r binary; do
    case "$binary" in "$out"/*) ;; *) return 0 ;; esac
    nm -ap "$binary" >"$tmp/nm"
    awk -F/ '
      FILENAME == ARGV[1] { present[$NF] = 1; next }
      / OSO .*\.rcgu\.o$/ && ($NF in present) { print $NF }
    ' "$tmp/present" "$tmp/nm" >"$tmp/one"
    if [ ! -s "$tmp/one" ]; then
      echo "$binary：无法核对调试引用，保留本目录目标文件" >&2
      return 0
    fi
    cat "$tmp/one" >>"$tmp/refs"
  done <"$tmp/bins"
  [ -s "$tmp/refs" ] || return 0
  awk -F/ '
    FILENAME == ARGV[1] { used[$0] = 1; next }
    $NF ~ /^[a-zA-Z0-9_.-]+\.rcgu\.o$/ && !($NF in used) { print }
  ' "$tmp/refs" "$tmp/present" >>"$tmp/objects"
}

# find 和 ls 均先检查退出码，再使用完整输出；POSIX sh 管道只能看到最后一条命令的状态。
scan() {
  set --
  while IFS= read -r pkg; do
    [ -d "build/$pkg" ] && [ ! -L "build/$pkg" ] || continue
    set -- "$@" "build/$pkg"
  done <"$tmp/members"
  [ "$#" -gt 0 ] || return 0
  find "$@" -mindepth 3 -maxdepth 3 -type f ! -path "*$newline*" >"$tmp/files"
  : >"$tmp/recent"
  if [ "$mode" = --stale ]; then
    find "$@" -mtime "-$limit" >"$tmp/recent"
  fi

  # 只认本工作区包对应的 Cargo 指纹、rustc 依赖文件和源码路径。缺件或歧义都不猜。
  awk -F/ '
    NF != 5 || length($3) != 16 || $3 !~ /^[0-9a-f]+$/ { next }
    {
      d = $1 "/" $2 "/" $3
      if ($4 == "fingerprint") {
        if ($5 ~ /\.json$/) { fp[d] = $5; count[d]++ }
        if ($5 ~ /^[a-zA-Z0-9_.-]+\.timestamp$/) { ts[d] = $0; stamps[d]++ }
      } else if ($4 == "out") {
        if ($5 ~ /\.d$/) { dep[d] = $0; deps[d]++ }
        if ($5 ~ /\.rmeta$/) meta[d] = 1
        if ($5 ~ /\.rlib$/) rlib[d] = 1
        if ($5 ~ /\.rcgu\.o$/) obj[d] = 1
      }
    }
    END {
      for (d in ts) {
        if (count[d] != 1 || deps[d] != 1 || stamps[d] != 1) continue
        split(d, path, "/")
        pkg = path[2]; crate = pkg; gsub(/-/, "_", crate)
        src = "crates/" substr(pkg, 9)
        stem = dep[d]; sub(/^.*\//, "", stem); sub(/\.d$/, "", stem)
        file = stem
        sub("-" path[3] "$", "", file)
        if (file !~ /^[a-zA-Z0-9_]+$/) continue
        name = fp[d]; sub(/^test-/, "", name)
        if (file == crate && name == "lib-" crate ".json") entry = "src/lib.rs"
        else if (file == crate && name == "bin-" pkg ".json") entry = "src/main.rs"
        else if (name == "integration-test-" file ".json") entry = "tests/" file ".rs"
        else if (name == "example-" file ".json") entry = "examples/" file ".rs"
        else continue
        ok = 0; line_no = 0
        while ((rc = getline line < dep[d]) > 0) {
          if (++line_no == 1) {
            gsub(/\\ /, " ", line)
            ok = index(line " ", ENVIRON["PWD"] "/" dep[d] ": " src "/" entry " ") == 1
          }
          if (line ~ /^# env-dep:CARGO_MANIFEST_DIR=/ &&
              line != "# env-dep:CARGO_MANIFEST_DIR=" ENVIRON["workspace"] "/" src) ok = 0
        }
        close(dep[d])
        if (rc < 0) exit 1
        kind = pkg ":" fp[d] ":" (meta[d] && !rlib[d] ? "check" : "build")
        if (ok) print ts[d], kind, (obj[d] ? stem : "")
      }
    }
  ' "$tmp/files" >"$tmp/known"
  [ -s "$tmp/known" ] || return 0
  set --
  while read -r stamp _; do set -- "$@" "$stamp"; done <"$tmp/known"
  ls -1td "$@" >"$tmp/order"
  : >"$tmp/out"
  awk -v mode="$mode" -v limit="$limit" -v out="$tmp/out" '
    FILENAME == ARGV[1] { kind[$1] = $2; objects[$1] = $3; next }
    FILENAME == ARGV[2] { split($0, p, "/"); recent[p[1] "/" p[2] "/" p[3]] = 1; next }
    $0 in kind {
      dir = $0; sub(/\/fingerprint\/.*$/, "", dir)
      if (mode == "--stale") { if (!(dir in recent)) print dir }
      else if (++seen[kind[$0]] > limit) print dir
      else if (objects[$0]) print dir "/out", objects[$0] >out
    }
  ' "$tmp/known" "$tmp/recent" "$tmp/order" >"$tmp/drop"
  while read -r out stem; do stale_objects "$out" "$stem"; done <"$tmp/out"
}

# 共享 target 不能只凭目录名认领。标记绑定实际工作区和批次的完整位置，路径之间用 NUL 分隔。
batch_owner() {
  printf 'ham-web-prune/v1\000%s\000%s\000' "$workspace" "$PWD/$1"
}

owned_batch() {
  case "${1#.ham-web-prune.}" in *[!a-zA-Z0-9]*) return 1 ;; esac
  [ ! -L "$1" ] && [ -d "$1" ] && [ -r "$1" ] || return 1
  for file in "$1/.owner" "$1/.entries"; do
    [ ! -L "$file" ] && [ -f "$file" ] && [ -s "$file" ] || return 1
  done
  batch_owner "$1" >"$tmp/owner" && cmp -s "$tmp/owner" "$1/.owner" || return 1

  # 移动中断后实物可以少于原计划，但不能多出未知条目。名单只用来比对，绝不作为删除路径。
  [ ! -L "$1/objects" ] || return 1
  for item in "$1"/* "$1"/.[!.]* "$1"/..?* \
    "$1"/objects/* "$1"/objects/.[!.]* "$1"/objects/..?*; do
    [ ! -L "$item" ] || return 1
    [ -e "$item" ] || continue
    entry=${item#"$1"/}
    case "$entry" in
      .owner | .entries) continue ;;
      *[!a-zA-Z0-9_./-]*) return 1 ;;
      objects) [ -d "$item" ] && [ -r "$item" ] || return 1 ;;
      objects/*.rcgu.o) [ -f "$item" ] || return 1 ;;
      ham-web-*)
        for dir in "$item" "$item/fingerprint" "$item/out"; do
          [ ! -L "$dir" ] && [ -d "$dir" ] || return 1
        done ;;
      *) return 1 ;;
    esac
    printf '%s\n' "$entry" || return 1
  done >"$tmp/seen" || return 1
  awk '
    FILENAME == ARGV[1] { members[$0] = 1; next }
    FILENAME == ARGV[2] {
      if ($0 != "objects" && $0 !~ /^objects\/[a-zA-Z0-9_.-]+\.rcgu\.o$/) {
        pkg = $0; sub(/-[0-9a-f]+$/, "", pkg)
        if (length($0) - length(pkg) != 17 || !(pkg in members)) exit 1
      }
      planned[$0] = 1; next
    }
    !($0 in planned) { exit 1 }
  ' "$tmp/members" "$1/.entries" "$tmp/seen"
}

preview() {
  cat "$tmp/drop" "$tmp/objects" "$tmp/batches" >"$tmp/candidates"
  [ -s "$tmp/candidates" ] || return 0
  # 仅统计磁盘块；硬链接或写时复制会让实际释放量更小。候选均为校验过的相对路径。
  xargs du -sk <"$tmp/candidates" >"$tmp/sizes"
  kib=$(awk '{ sum += $1 } END { printf "%.0f", sum }' "$tmp/sizes")
  printf '%s：变体 %d 份、旧目标文件 %d 个、遗留批次 %d 个，预计 %s KiB\n' "$PWD" \
    "$(wc -l <"$tmp/drop")" "$(wc -l <"$tmp/objects")" "$(wc -l <"$tmp/batches")" "$kib"
  echo "$kib" >>"$tmp/totals"
  if [ "$mode" != --preview ]; then
    cat "$tmp/candidates"
  fi
}

move_candidates() {
  [ -s "$tmp/drop" ] || [ -s "$tmp/objects" ] || return 0
  # 持锁期间只移动。CodeBuddy 沙箱里逐个删文件每个约 2.5 秒，会让等锁的编译像卡死一样；
  # 目标文件名带所属变体的指纹，移到同一目录不会重名。
  batch=$(mktemp -d .ham-web-prune.XXXXXXXX)
  awk -F/ '
    FILENAME == ARGV[1] { print $2 "-" $3; next }
    FNR == 1 { print "objects" }
    { print "objects/" $NF }
  ' "$tmp/drop" "$tmp/objects" >"$batch/.entries"
  batch_owner "$batch" >"$batch/.owner"
  while IFS= read -r dir; do
    pkg=${dir%/*}
    mv "$dir" "$batch/${pkg##*/}-${dir##*/}"
  done <"$tmp/drop"
  if [ -s "$tmp/objects" ]; then
    mkdir "$batch/objects"
    xargs sh -c 'mv -- "$@" "$0"' "$batch/objects" <"$tmp/objects"
  fi
  printf '%s\n' "$batch" >>"$tmp/batches"
  printf '%s：回收旧变体 %d 份、旧目标文件 %d 个\n' "$PWD" \
    "$(wc -l <"$tmp/drop")" "$(wc -l <"$tmp/objects")"
}

locked_profile() {
  # 锁忙必须退出整个 profile 子进程，不能落入放锁后的删除阶段。
  lock 5 "$PWD" && lock 6 "$PWD" && lock 7 "$PWD" || { : >"$tmp/skipped"; exit 0; }
  : >"$tmp/drop"
  : >"$tmp/objects"
  : >"$tmp/batches"
  scan
  for batch in .ham-web-prune.????????; do
    if owned_batch "$batch"; then printf '%s\n' "$batch" >>"$tmp/batches"; fi
  done
  if [ "$dry_run" = 1 ]; then preview; else move_candidates; fi
}

# Cargo 1.100 的三个锁必须齐全。描述符仅在函数调用期间打开，移出的整目录在放锁后删。
# 根目录锁仍在；只复核持锁时选中的批次，绝不重扫或按原路径删除可能已被重建的文件。
profile() (
  cd "$1"
  [ ! -L build ] || exit 0
  if [ ! -d build ]; then
    # 空 profile 不应阻止后台写日戳，但 build/ 已被移走时仍可能有待回收的批次。
    set -- .ham-web-prune.????????
    [ "$1" != '.ham-web-prune.????????' ] || exit 0
  fi
  for file in .cargo-lock .cargo-build-lock .cargo-artifact-lock; do
    if [ ! -f "$file" ] || [ -L "$file" ]; then
      echo "$PWD：缺少可靠的 $file，跳过" >&2
      : >"$tmp/skipped"
      exit 0
    fi
  done
  locked_profile 5<.cargo-lock 6<.cargo-build-lock 7<.cargo-artifact-lock
  if [ "$dry_run" = 1 ]; then exit 0; fi
  while IFS= read -r batch; do
    owned_batch "$batch" || { echo "$PWD/$batch：批次复核失败，保留" >&2; exit 1; }
    rm -rf -- "$PWD/$batch"
  done <"$tmp/batches"
)

prune_root() (
  cd "$1"
  shift
  lock 8 "$PWD" || exit 0
  if [ "$mode" = --background ]; then
    [ ! -L .ham-web-prune.stamp ] || exit 1
    if [ -f .ham-web-prune.stamp ]; then
      recent=$(find .ham-web-prune.stamp -mmin -1440 -print)
      if [ -n "$recent" ]; then echo "$PWD：24 小时内已扫描，跳过"; exit 0; fi
    fi
    echo "$(date) 开始回收 $PWD"
  fi
  rm -f "$tmp/skipped"
  for base in . wasm32-unknown-unknown; do
    [ -d "$base" ] && [ ! -L "$base" ] || continue
    # 自定义开发根目录也可能正好是另一根目录的交叉编译子目录。
    for previous in "$@"; do
      if [ "$base" = . ] && [ "$PWD" = "$previous/wasm32-unknown-unknown" ]; then continue 2; fi
      if [ "$PWD/$base" = "$previous" ]; then continue 2; fi
    done
    for name in debug release wasm-release; do
      [ -d "$base/$name" ] && [ ! -L "$base/$name" ] || continue
      profile "$base/$name"
    done
  done
  if [ "$mode" = --background ] && [ ! -e "$tmp/skipped" ]; then touch .ham-web-prune.stamp; fi
)

run() (
  export workspace
  newline='
'
  tmp=$(mktemp -d)
  tmp=$(cd -P "$tmp" && pwd -P)
  trap '
    status=$?
    rm -rf -- "$tmp"
    if [ "$mode" = --background ]; then echo "$(date) 回收结束，退出码 $status"; fi
  ' EXIT
  : >"$tmp/totals"
  # 目录约定只是线索，成员清单和包自己的 name 必须一致。
  awk -F'"' '
    FILENAME == "Cargo.toml" {
      if (/^members = \[/) members = 1
      if (/^]/) members = 0
      if (members && $2 ~ /^crates\/[a-z0-9-]+$/) expected[$2 "/Cargo.toml"] = "ham-web-" substr($2, 8)
      next
    }
    /^\[/ { package = ($0 == "[package]") }
    package && /^name = / && (FILENAME in expected) && $2 == expected[FILENAME] { print $2 }
  ' Cargo.toml crates/*/Cargo.toml >"$tmp/members"
  [ -s "$tmp/members" ] || { echo "无法确认工作区成员" >&2; exit 1; }
  # 用位置参数保存所有已处理的实际路径，带空格的目录和不相邻的别名也能正确去重。
  set --
  for path in "$dev" "$main" "$agent"; do
    case "$path" in /*) ;; *) path=$workspace/$path ;; esac
    [ -d "$path" ] || continue
    root=$(cd -P "$path" && pwd -P)
    for previous in "$@"; do
      if [ "$root" = "$previous" ]; then continue 2; fi
    done
    prune_root "$root" "$@" 8<"$root"
    set -- "$@" "$root"
  done
  if [ "$dry_run" = 1 ]; then
    awk '{ sum += $1 } END { printf "已扫描目录预计可回收 %.0f KiB（仅预览，不删除）\n", sum }' "$tmp/totals"
  fi
)

# 工作区锁覆盖整个任务（包括放开 Cargo 锁后的删除），共享 target 另按实际目录互斥。
exec 9<.
lock 9 "缓存回收任务" || exit 0
if [ "$mode" = --background ] && [ "$dry_run" != 1 ]; then
  log_dir=$main
  if [ ! -d "$log_dir" ]; then log_dir=$dev; fi
  [ -d "$log_dir" ] || exit 0
  log=$log_dir/.ham-web-prune.log
  [ ! -L "$log" ] && { [ ! -e "$log" ] || [ -f "$log" ]; } || exit 1
  run </dev/null >>"$log" 2>&1 &
else
  if [ "$mode" = --background ]; then mode=; fi
  run
fi
