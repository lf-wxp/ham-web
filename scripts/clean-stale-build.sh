#!/bin/sh
# 清理 target/ 中过期的构建产物（按「最近 N 天内没有任何条目被更新」判定）。
#
# 用法：cargo make clean-stale
#       DRY_RUN=1 cargo make clean-stale            # 只列出将删除的条目
#       CLEAN_STALE_DAYS=30 cargo make clean-stale  # 调高/调低过期阈值（默认 14 天）
#
# 清理范围：
#   - target/ 下除 Cargo 默认 profile 目录与 Trunk 产物/开发产物之外的历史自定义目录与旧日志；
#   - 各 profile 的 build/<pkg>/<hash>/ 里整体已过期（全部条目都超过阈值未更新）的 hash 目录；
#   - target/debug|release/incremental 下过期的增量编译会话（s-*）。
#
# 为什么不并进 check / ci：过期缓存被删后，下次构建要把对应依赖/测试重新编译一遍；
# 这是「闲时清磁盘、下次冷一次」的权衡，不能每次门禁都触发。建议磁盘吃紧或长时间
# 没清理时手动跑，且不要在 cargo / trunk 正在构建时跑。
set -eu

cd "$(dirname "$0")/.." || exit 1

days=${CLEAN_STALE_DAYS:-14}
dry_run=${DRY_RUN:-0}
root=${CARGO_TARGET_DIR:-target}

case "$days" in
  '' | *[!0-9]*)
    echo "CLEAN_STALE_DAYS 必须是正整数，当前：$days" >&2
    exit 1
    ;;
esac
if [ "$days" -lt 1 ]; then
  echo "CLEAN_STALE_DAYS 必须 >= 1，当前：$days" >&2
  exit 1
fi
if [ ! -d "$root" ]; then
  echo "没有 $root 目录，跳过"
  exit 0
fi

tmp_dir=$(mktemp -d)
trap 'rm -rf "$tmp_dir"' EXIT INT TERM

removed=0
remove() {
  if [ "$dry_run" = "1" ]; then
    printf '  [dry-run] %s\n' "$1"
  else
    rm -rf -- "$1"
    printf '  removed %s\n' "$1"
  fi
  removed=$((removed + 1))
}

# 单次 find 扫出最近 $days 天内被更新过的条目，归并成「活跃单元」集合：
#   - build/<pkg>/<hash>  Hash 缓存目录（含 target/wasm32-*/<profile>/build 的嵌套布局）
#   - incremental/<crate>/s-*  增量编译会话
# 用一次全树遍历 + awk 归并，而不是对几千个 hash 目录逐个 fork find（后者要 ~90s）。
# macOS BSD find 与 Linux GNU find 都支持 -mtime -N。
active="$tmp_dir/active"
find "$root" -mtime "-$days" -print 2>/dev/null | awk '
  {
    n = split($0, parts, "/")
    for (i = 1; i <= n; i++) {
      if ((parts[i] == "build" || parts[i] == "incremental") && i + 2 <= n) {
        p = parts[1]
        for (j = 2; j <= i + 2; j++) p = p "/" parts[j]
        print p
        break
      }
    }
  }
' | LC_ALL=C sort -u >"$active"

# 顶层目录：Cargo 默认 profile 目录（Trunk 也把下载工具放在 target/wasm-*）与
# 开发服务器产物 target/dev-dist 永远保留；其余历史自定义 target / 旧日志按过期规则清理。
# 顶层条目很少，逐个 find 判定的开销可忽略。
is_stale() {
  [ -z "$(find "$1" -mtime "-$days" -print -quit 2>/dev/null)" ]
}
for entry in "$root"/* "$root"/.[!.]*; do
  [ -e "$entry" ] || continue
  case "$(basename "$entry")" in
    debug | release | wasm-release | wasm32-unknown-unknown | wasm-bindgen | wasm-opt | dev-dist | tmp)
      continue
      ;;
  esac
  if [ -d "$entry" ] || [ "${entry##*.}" = "log" ]; then
    if is_stale "$entry"; then
      remove "$entry"
    fi
  fi
done

# Cargo 各 profile 的 build/<pkg>/<hash>/ 缓存：候选目录减去活跃集合即过期目录。
# 仍会被下次构建直接命中的旧依赖也可能被判定过期——这是任务的定义：
# 超过 N 天没动过的缓存当作过期回收，下次构建把对应依赖 / 测试重编一次。
candidates="$tmp_dir/hash-candidates"
stale_hash="$tmp_dir/stale-hash"
: >"$candidates"
for build_dir in "$root"/*/build "$root"/*/*/build; do
  [ -d "$build_dir" ] || continue
  find "$build_dir" -mindepth 2 -maxdepth 2 -type d >>"$candidates" 2>/dev/null
done
grep -vxF -f "$active" "$candidates" >"$stale_hash" || true
while IFS= read -r dir; do
  [ -n "$dir" ] || continue
  remove "$dir"
done <"$stale_hash"

# 增量编译会话：目录名 s-*；过期会话删掉（rustc 下次构建会重建自己的会话），
# .lock 等文件保留。会话删空后 crate 目录用 rmdir 顺手收掉。
for inc_root in "$root/debug/incremental" "$root/release/incremental"; do
  [ -d "$inc_root" ] || continue
  candidates="$tmp_dir/session-candidates"
  stale_sessions="$tmp_dir/stale-sessions"
  find "$inc_root" -mindepth 2 -maxdepth 2 -type d -name 's-*' >"$candidates" 2>/dev/null
  grep -vxF -f "$active" "$candidates" >"$stale_sessions" || true
  while IFS= read -r session; do
    [ -n "$session" ] || continue
    remove "$session"
  done <"$stale_sessions"
  for crate_dir in "$inc_root"/*; do
    [ -d "$crate_dir" ] || continue
    rmdir "$crate_dir" 2>/dev/null || true
  done
done

if [ "$removed" = "0" ]; then
  echo "✓ $root/ 下没有超过 $days 天未更新的过期构建产物"
elif [ "$dry_run" = "1" ]; then
  echo "将清理 $removed 项超过 $days 天未更新的构建产物（未删除，去掉 DRY_RUN=1 执行）"
else
  echo "✓ 已清理 $removed 项超过 $days 天未更新的过期构建产物"
fi
