//! 长录音由 libtest 直接调度，避免每个并发用例再开一组线程，也让单线程调试生效。

macro_rules! for_each {
  ($name:ident, $modes:expr, $check:expr) => {
    mod $name {
      use super::*;

      // 子模式全部来自解码器清单。慢速模式的采样点更多，轮转比连续分块均衡。
      fn run(index: usize) {
        $modes.iter().skip(index).step_by(4).for_each($check);
      }

      #[test]
      fn group_0() {
        run(0);
      }
      #[test]
      fn group_1() {
        run(1);
      }
      #[test]
      fn group_2() {
        run(2);
      }
      #[test]
      fn group_3() {
        run(3);
      }
    }
  };
}

pub(crate) use for_each;
