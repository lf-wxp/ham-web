#!/bin/sh
# 查看可包含自定义目录，整目录清理则只允许仓库内的固定专用路径。
set -eu
export LC_ALL=C CDPATH=
cd -P "$(dirname "$0")/.."

# 锁忙时立即返回非零，不排队。lockf 锁描述符时没有文件可保留，不接受 -k。
find_locker() {
  if command -v lockf >/dev/null 2>&1; then
    locker="lockf -k -s -t 0"
    fd_locker="lockf -s -t 0"
  elif command -v flock >/dev/null 2>&1; then
    locker="flock -n -E 75"
    fd_locker=$locker
  else
    echo "缺少 lockf / flock，无法安全清理" >&2
    exit 1
  fi
}

case "$1" in
  status)
    echo "模式 ${HAM_MODE:-human}；Cargo ${CARGO_TARGET_DIR:-target}；开发 ${DEV_TARGET_DIR:-target/dev}；增量 ${CARGO_INCREMENTAL:-默认}"
    echo "各目录磁盘占用（KiB，父目录包含子目录，不可相加）："
    set --
    for path in target target/dev target/dev-dist target/agent target/agent-dist dist \
      "${CARGO_TARGET_DIR:-target}" "${DEV_TARGET_DIR:-target/dev}"; do
      case "$path" in /*) ;; *) path=$PWD/$path ;; esac
      [ -d "$path" ] || continue
      root=$(cd -P "$path" && pwd -P)
      for previous in "$@"; do
        if [ "$previous" = "$root" ]; then continue 2; fi
      done
      du -sk "$root"
      set -- "$@" "$root"
    done
    exit 0 ;;
  fresh-dist)
    # CodeBuddy 沙箱会拦截程序内部的删除，Trunk 换产物时每个旧文件约等 2.5 秒，几百个文件
    # 看起来就像卡死；改名和整目录 rm 不受影响。只处理两个 Agent 专用产物目录，其余原样交给 Trunk。
    [ "${HAM_MODE:-}" = agent ] && [ -n "${CODEBUDDY_SAFE_DELETE_SANDBOX+x}" ] || exit 0
    dir=$(cd -P "${2:?}" 2>/dev/null && pwd -P) || exit 0
    case "$dir" in "$PWD/target/agent/release-dist" | "$PWD/target/agent-dist") ;; *) exit 0 ;; esac
    find_locker
    mkdir -p target/agent
    old=$(mktemp -d target/agent/.old-dist.XXXXXXXX)
    lock=$dir/.trunk-lock
    set -- mv -- "$dir" "$old/dist"
    # shellcheck disable=SC2086 # 只有固定的锁命令按空格分词。
    if [ -f "$lock" ] && [ ! -L "$lock" ]; then set -- $locker "$lock" "$@"; fi
    if ! "$@"; then
      rm -rf -- "$old"
      echo "$dir 正被另一个 Trunk 使用或无法移走，请先停止对应的构建或开发服务" >&2
      exit 1
    fi
    # 旧产物已经让开，删不掉也不影响本次构建；残留在 target/agent 内，由 clean-agent 一并清理。
    rm -rf -- "$old" || echo "旧产物未能删除：$old" >&2
    exit 0 ;;
  agent) cache=target/agent; dist=target/agent-dist ;;
  dev) cache=target/dev; dist=target/dev-dist ;;
  *) echo "只支持 status、fresh-dist、agent 或 dev" >&2; exit 1 ;;
esac

for dir in target "$cache" "$dist"; do
  if [ -L "$dir" ] || { [ -e "$dir" ] && [ ! -d "$dir" ]; }; then
    echo "拒绝清理符号链接或非目录：$dir" >&2
    exit 1
  fi
done
case "${DRY_RUN:-0}" in
  1) echo "仅预览：${cache}、${dist}（不删除）"; exit 0 ;;
  0) ;;
  *) echo "DRY_RUN 只能是 0 或 1" >&2; exit 1 ;;
esac

# 与自动回收互斥。先拿齐正在使用的 Cargo / Trunk 锁，任一忙则两处都不清理。
find_locker
exec 9<.
if ! $fd_locker 9; then
  echo "缓存回收正在运行或无法加锁，请稍后再试" >&2
  exit 1
fi
set -- rm -rf -- "$cache" "$dist"
for lock in "$cache"/*/.cargo*lock "$cache"/*/*/.cargo*lock \
  "$cache"/ham-workers/.publish-lock "$cache"/release-dist/.trunk-lock "$dist"/.trunk-lock; do
  [ -f "$lock" ] && [ ! -L "$lock" ] || continue
  # shellcheck disable=SC2086 # 只有固定的锁命令按空格分词，路径始终作为独立参数。
  set -- $locker "$lock" "$@"
done
if ! "$@"; then
  echo "缓存正被使用或清理失败，请先停止对应的构建或开发服务" >&2
  exit 1
fi
echo "已清理 ${cache}、${dist}；其他编译目录与自定义目录未改动。"
