// Small SVG helpers, and the characters and objects that more than one scene uses.
// Every drawing is a function or string that returns SVG markup.

const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`,
  R = (x, y, w, h, f, r = 0, e = '') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`,
  C = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`,
  G = (x, y, s, k = 1, e = '') =>
    `<g transform="translate(${x} ${y}) scale(${k} ${Math.abs(k)})" ${e}>${s}</g>`,
  E = (x, y, a, b, f, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`;
const ln = (d, c, w, e = '') =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;

/* ---------- heist art ---------- */
const skin = '#f0b98d';
const thief = (up) =>
  E(0, 2, 44, 7, '#0004') +
  ln('M-12 -50V-4M12 -50V-4', '#17131a', 17) +
  P('M-26 0h24v-8q-20 -4 -24 8zM26 0h-24v-8q20 -4 24 8z', '#000') +
  P('M-27 -44Q-32 -108 0 -110Q32 -108 27 -44Z', '#17131a') +
  ln('M-27 -84Q0 -76 27 -84M-28 -64Q0 -56 28 -64', '#fff4de', 7) +
  (up
    ? ln('M-24 -96L-32 -150M24 -96L32 -150', '#17131a', 13) +
      C(-33, -155, 8, '#17131a') +
      C(33, -155, 8, '#17131a')
    : ln('M-25 -94L-40 -58M25 -94L42 -66', '#17131a', 13) +
      C(-41, -54, 8, '#17131a') +
      C(44, -62, 8, '#17131a')) +
  C(0, -130, 25, skin) +
  P('M-26 -134Q-26 -162 0 -162Q26 -162 26 -134Z', '#17131a') +
  R(-27, -140, 54, 9, '#2f2833', 4) +
  P('M-25 -131h50v9q-14 8 -25 0q-11 8 -25 0z', '#17131a') +
  C(-10, -125, 4.5, '#fff') +
  C(11, -125, 4.5, '#fff') +
  C(-8, -125, 2.2, '#000') +
  C(13, -125, 2.2, '#000') +
  ln('M-6 -112Q2 -108 9 -113', '#8c4b33', 3);
const head = (s) =>
  C(0, -158, 27, skin) +
  P('M-30 -166Q-30 -192 0 -192Q30 -192 30 -166Z', '#1b3a66') +
  P('M-32 -168H34Q40 -160 30 -160H-30Z', '#0f2442') +
  C(0, -180, 6, '#f2c14e') +
  (s ? ln('M-16 -155h10M6 -155h10', '#3b1d12', 3) : C(-9, -155, 3.5, '#111') + C(11, -155, 3.5, '#111')) +
  P('M-16 -143Q0 -153 16 -143Q0 -137 -16 -143Z', '#5a2c17');
const torso =
  P('M-34 -50Q-38 -130 0 -132Q38 -130 34 -50Z', '#1b3a66') +
  P('M0 -132Q38 -130 34 -50H6Z', '#142d52') +
  R(-35, -66, 70, 9, '#0b1b33') +
  [-116, -98, -80].map((y) => C(0, y, 3.6, '#f2c14e')).join('');
const guard = () =>
  E(0, 2, 48, 7, '#0004') +
  ln('M-14 -50V-4M14 -50V-4', '#142d52', 21) +
  P('M-30 0h28v-9H-20zM30 0H2v-9h18z', '#000') +
  torso +
  ln('M-30 -112L-44 -74', '#1b3a66', 16) +
  ln('M30 -112L54 -88', '#1b3a66', 16) +
  C(58, -86, 9, skin) +
  R(56, -94, 26, 13, '#ddd', 3) +
  head();
const asleep = () =>
  E(0, 2, 58, 8, '#0004') +
  R(-44, -96, 12, 96, '#4a210f', 4) +
  R(-44, -48, 84, 12, '#6b3419', 4) +
  R(28, -40, 10, 40, '#4a210f') +
  ln('M-4 -46H40V-4', '#142d52', 22) +
  P('M28 0h34v-9H28z', '#000') +
  G(0, 6, torso, 0.9) +
  G(8, 6, `<g transform="rotate(16 0 -140)">${head(1)}</g>`) +
  ln('M26 -104L30 -62', '#1b3a66', 16) +
  R(26, -68, 20, 20, '#fff4de', 3) +
  ln('M46 -62q10 4 0 10', '#fff4de', 4) +
  `<g fill="#fff4de" font-family="Bowlby One,Impact,sans-serif"><text x="52" y="-180" font-size="24">z</text><text x="74" y="-206" font-size="34">Z</text></g>`;
const cat = () =>
  P('M-34 -14Q-30 -38 6 -34Q10 -56 20 -42L30 -54Q46 -34 30 -26Q30 -8 16 -14Z', '#ff9a3d') +
  ln('M-32 -20Q-62 -28 -54 -58', '#ff9a3d', 8) +
  ln('M-22 -14L-34 0M-10 -14L-4 0M14 -16L8 0M24 -18L38 -4', '#ff9a3d', 7) +
  C(28, -38, 2.6, '#000') +
  ln('M-14 -34l3 12M-2 -35l2 12', '#c9661b', 4);
const gem =
  P('M-44 -12L-24 -36H24L44 -12L0 42Z', '#57d6e4') +
  P('M-24 -36L-44 -12H-16ZM24 -36L44 -12H16Z', '#a8f3f8') +
  P('M-24 -36H24L16 -12H-16Z', '#e2feff') +
  P('M-16 -12H16L0 42Z', '#8be9f2') +
  P('M44 -12H16L0 42Z', '#2fb0c2');
const checks = (() => {
  let s = '';
  const ys = [336, 352, 376, 410, 460],
    X = (c, y) => 400 + ((c - 9) * 92 * (y - 210)) / 190;
  for (let r = 0; r < 4; r++)
    for (let c = -2; c < 20; c++)
      if ((r + c) % 2 == 0)
        s += P(
          `M${X(c, ys[r])} ${ys[r]}L${X(c + 1, ys[r])} ${ys[r]}L${X(c + 1, ys[r + 1])} ${ys[r + 1]}L${X(c, ys[r + 1])} ${ys[r + 1]}Z`,
          '#2a1014',
        );
  return s;
})();
const frame = (x, y, w, h, s) =>
  R(x + 6, y + 8, w, h, '#0003') +
  R(x, y, w, h, '#d9a441', 3) +
  R(x + 4, y + 4, w - 8, h - 8, '#a87524', 2) +
  R(x + 11, y + 11, w - 22, h - 22, '#f3e1bb') +
  s;
const svg = (s, l) => `<svg viewBox="0 0 800 460" role="img" aria-label="${esc(l)}">${s}</svg>`;
const bob = (s) => `<g class="bob">${s}</g>`;
const notes = (x, y) =>
  [
    [0, 0],
    [44, -26],
    [-40, -18],
  ]
    .map(([a, b]) => G(x + a, y + b, E(0, 0, 8, 6, '#7fe9f2') + ln('M7 0V-28Q16 -24 18 -14', '#7fe9f2', 4)))
    .join('');
function spot(tx, who = guard, ty = 424) {
  const l = tx < 400,
    gx = l ? tx + 150 : tx - 150;
  return (
    R(0, 0, 800, 460, '#1a0207', 0, 'opacity=".55"') +
    E(tx, ty - 4, 92, 18, '#fff7c9', 'opacity=".8"') +
    P(`M${tx - 60} 0H${tx + 60}L${tx + 92} ${ty - 4}H${tx - 92}Z`, '#fff7c9', 'opacity=".4"') +
    G(gx, 436, who(), l ? -1 : 1) +
    G(tx, ty, thief(1))
  );
}
const sym = [
  P('M0 -20L6 -6L21 -5L9 5L13 20L0 11L-13 20L-9 5L-21 -5L-6 -6Z', '#f2c14e'),
  P('M8 -19A20 20 0 1 0 8 19A15 15 0 1 1 8 -19Z', '#cfe9ff'),
  P('M-20 15V-12L-9 0L0 -17L9 0L20 -12V15Z', '#ff9a3d'),
];
const pearls = (() => {
  let s = '';
  for (let i = 0; i < 15; i++) {
    const a = Math.PI * (0.06 + (i * 0.88) / 14);
    s +=
      C(-Math.cos(a) * 44, Math.sin(a) * 42 - 22, i == 7 ? 9 : 6.5, '#fff') +
      C(-Math.cos(a) * 44 - 2, Math.sin(a) * 42 - 24, 2, '#d7c8f0');
  }
  return s;
})();
const hero = () => {
  let s =
    C(905, 170, 118, '#ffd9b0') +
    C(870, 140, 16, '#f5c391') +
    C(940, 205, 24, '#f5c391') +
    C(925, 120, 9, '#f5c391');
  const B = (l, c, win) =>
    l.forEach(([x, w, h], k) => {
      s += R(x, 520 - h, w, h + 40, c);
      if (win)
        for (let i = 0; i < (w - 16) / 26 - 0.5; i++)
          for (let j = 0; j < (h - 20) / 36 - 1; j++)
            if ((i * 5 + j * 3 + k) % 4 < 1)
              s += R(x + 14 + i * 26, 520 - h + 20 + j * 36, 11, 17, '#f2c14e', 1);
    });
  B(
    [
      [-10, 110, 180],
      [90, 80, 250],
      [180, 130, 160],
      [300, 90, 230],
      [400, 120, 190],
      [520, 80, 270],
      [610, 120, 200],
      [730, 90, 250],
      [830, 120, 170],
      [1100, 110, 260],
      [960, 130, 210],
    ],
    '#a81a30',
  );
  s += P('M530 250l30 -60l30 60z', '#a81a30');
  B(
    [
      [-10, 150, 120],
      [150, 110, 175],
      [270, 150, 105],
      [430, 120, 150],
      [560, 110, 95],
      [1060, 150, 140],
    ],
    '#5e0c19',
    1,
  );
  s +=
    R(680, 352, 420, 200, '#24060d') +
    R(668, 340, 444, 16, '#3a0b15') +
    R(1020, 270, 46, 72, '#24060d') +
    R(1014, 262, 58, 12, '#3a0b15') +
    R(700, 300, 70, 42, '#24060d') +
    P('M694 300h82l-41 -26z', '#3a0b15');
  for (let i = 0; i < 7; i++)
    s +=
      R(712 + i * 54, 384, 26, 40, i == 3 ? '#f2c14e' : '#3a0b15', 2) +
      R(712 + i * 54, 448, 26, 40, i == 5 ? '#f2c14e' : '#3a0b15', 2);
  s += ln('M905 340Q905 340 905 340', '#000', 1) + G(890, 342, thief(1), 1.15) + G(890, 128, gem, 0.95);
  return `<svg viewBox="0 0 1200 520" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">${s}</svg>`;
};

const laptop = G(
  0,
  -62,
  P('M-26 -22h52v34h-52z', '#c9d2d8') +
    R(-22, -18, 44, 26, '#0e3a40') +
    ln('M-17 -11h18M-17 -4h28M-17 3h12', '#7fe9f2', 3) +
    P('M-30 12h60l5 8h-70z', '#9fb0bd'),
);
const coder = (up) => thief(up) + (up ? '' : laptop);

export {
  esc,
  P,
  R,
  C,
  G,
  E,
  ln,
  thief,
  guard,
  asleep,
  cat,
  gem,
  checks,
  frame,
  svg,
  bob,
  notes,
  spot,
  sym,
  pearls,
  hero,
  coder,
};
