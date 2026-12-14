/* S9 CONSOLE · data-display/wave.js · F.wave · 模块归属见 docs/design/modern/s9-console-design-structure.md 附录 A */
F.wave = (seed, amp, base, filter, width = 480) => {
  const yAt = (x) => {
    const n = rnd(x / 8, seed);
    return base + Math.sin(x / 34 + seed) * amp * (filter ? .35 : 1) + (n - .5) * amp * .8 * (filter ? .25 : 1);
  };
  const xs = [];
  for (let x = 0; x < width; x += 8) xs.push(x);
  xs.push(width);
  return xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${x} ${yAt(x).toFixed(1)}`).join(' ');
};
