#!/bin/sh
# 让 cargo fmt 自己决定入口、edition 和范围。只把已知的只读调用拆成三组；
# 不自行扫描 .rs 文件，否则会漏掉跨文件模块或误扫未编入的生成物。
set -eu
if [ "${0##*/}" != rustfmt ]; then
  if [ -n "${RUSTFMT:-}" ]; then exec cargo fmt --all --check; fi
  dir=$(mktemp -d "${TMPDIR:-/tmp}/ham-fmt.XXXXXXXX")
  trap 'rm -rf -- "$dir"' EXIT
  cp "$0" "$dir/rustfmt"
  chmod 700 "$dir/rustfmt"
  if [ -x "$dir/rustfmt" ]; then export RUSTFMT="$dir/rustfmt"; fi
  cargo fmt --all --check
  exit 0
fi

unset RUSTFMT
if [ "$#" -lt 4 ] || [ "$1" != --edition ] || [ "$3" != --check ]; then
  exec rustfmt "$@"
fi
edition=$2
shift 3
for file do
  case "$file" in /*.rs) ;; *) exec rustfmt --edition "$edition" --check "$@" ;; esac
done

# 参数逐个出队，保留空格和原始顺序。两个大模块的子模块仍由 rustfmt 自行递归。
app= core=
for file do
  shift
  case "$file" in
    "$PWD/crates/app/src/main.rs") app=$file ;;
    "$PWD/crates/core/src/lib.rs") core=$file ;;
    *) set -- "$@" "$file" ;;
  esac
done
check() { rustfmt --edition "$edition" --check "$@"; }
pids=
if [ -n "$app" ]; then check "$app" & pids="$pids $!"; fi
if [ -n "$core" ]; then check "$core" & pids="$pids $!"; fi
status=0
if [ "$#" -gt 0 ]; then check "$@" || status=1; fi
for pid in $pids; do wait "$pid" || status=1; done
exit "$status"
