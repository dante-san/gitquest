// Scenes for the Easy level: the corner shop, the bakery and the safe.
// scene(S, world, {caught, won, inside}) returns an <svg> string. `world` is the
// saved files, so the picture only changes when something is committed.

import { esc, P, R, C, G, E, ln, thief, cat, svg, bob, spot, sym, pearls, coder } from './parts.js';

const keeper = (x = '') =>
  E(0, 2, 44, 7, '#0004') +
  ln('M-13 -48V-4M13 -48V-4', '#3d4a63', 19) +
  P('M-28 0h26v-8H-18zM28 0H2v-8h16z', '#1c1210') +
  P('M-34 -44Q-38 -122 0 -124Q38 -122 34 -44Z', '#fff4de') +
  P('M0 -124Q38 -122 34 -44H6Z', '#e3d2aa') +
  P('M-22 -44V-98H22V-44Q0 -34 -22 -44Z', '#d8293f') +
  ln('M-22 -98L-14 -120M22 -98L14 -120', '#d8293f', 5) +
  ln('M-30 -106L-44 -66M30 -106L44 -66', '#fff4de', 15) +
  C(-45, -62, 8, '#f0b98d') +
  C(45, -62, 8, '#f0b98d') +
  C(0, -148, 27, '#f0b98d') +
  P('M-27 -144Q-36 -156 -25 -164ZM27 -144Q36 -156 25 -164Z', '#e9e4da') +
  `<circle cx="-10" cy="-149" r="8" fill="#fff8" stroke="#3b2a22" stroke-width="2.5"/><circle cx="11" cy="-149" r="8" fill="#fff8" stroke="#3b2a22" stroke-width="2.5"/>` +
  C(-10, -149, 3, '#111') +
  C(11, -149, 3, '#111') +
  P('M-17 -134Q0 -146 17 -134Q8 -128 0 -132Q-8 -128 -17 -134Z', '#e9e4da');
const jarC = ['#ff7fa8', '#7fe9f2', '#f2c14e', '#ff9a3d', '#c9a2ff'];
const jar = (k = 0, n = 14) => {
  let s = R(-26, -62, 52, 62, '#e9fbff', 9, 'opacity=".45"');
  for (let i = 0; i < n; i++)
    s += C(-16 + (i % 4) * 11 + ((i >> 2) % 2) * 3, -8 - (i >> 2) * 12, 6.5, jarC[(i * 3 + k) % 5]);
  return (
    s +
    R(-20, -74, 40, 13, '#d8293f', 4) +
    `<rect x="-26" y="-62" width="52" height="62" rx="9" fill="none" stroke="#fff" stroke-width="3"/>` +
    ln('M-18 -48V-20', '#fff', 4)
  );
};
function shop(S, w, o) {
  const lit = w.sign == 'on',
    open = w.door == 'unlocked',
    back = !lit;
  let s =
    R(0, 0, 800, 380, '#1a2b52') +
    C(700, 64, 30, '#f6ead2') +
    C(690, 58, 6, '#dcccab') +
    C(710, 74, 4, '#dcccab');
  [
    [60, 40],
    [150, 80],
    [320, 30],
    [520, 46],
    [600, 90],
    [770, 130],
  ].forEach((a) => (s += C(...a, 2.2, '#fff')));
  s +=
    R(0, 150, 120, 230, '#132043') +
    R(690, 170, 110, 210, '#132043') +
    R(714, 200, 20, 26, '#f2c14e') +
    R(30, 190, 22, 28, '#f2c14e');
  s += R(110, 70, 590, 310, '#b04c39');
  for (let y = 0; y < 10; y++)
    for (let x = 0; x < 10; x++)
      if ((x * 3 + y * 5) % 4 < 2) s += R(116 + x * 59 + (y % 2) * 26, 76 + y * 30, 46, 24, '#a04231', 2);
  s += R(100, 58, 610, 16, '#7c2f22') + R(0, 380, 800, 80, '#4a5570') + R(0, 380, 800, 9, '#6b7794');
  for (let i = 0; i < 7; i++) s += ln(`M${i * 130 - 10} 460L${i * 116 + 40} 389`, '#3c4660', 3);
  // upstairs / fuse window
  s +=
    R(560, 92, 92, 62, '#5b2016', 3) +
    R(567, 99, 78, 48, back ? '#ffe9a8' : '#2a1c33', 2) +
    (back
      ? (o.caught ? '' : G(606, 178, `<g transform="scale(.62)">${keeper()}</g>`)) +
        R(560, 147, 92, 8, '#5b2016') +
        R(560, 154, 92, 40, '#b04c39') +
        C(636, 118, 7, '#fff6c9')
      : '') +
    R(604, 99, 4, 48, '#5b2016');
  // sign
  s +=
    R(176, 84, 330, 58, lit ? '#3a0b2a' : '#2b1020', 10) +
    (lit ? R(168, 76, 346, 74, '#ff6fae', 16, 'opacity=".25"') : '') +
    `<text x="341" y="127" text-anchor="middle" font-family="Bowlby One,Impact,sans-serif" font-size="40" fill="${lit ? '#ff9ccb' : '#5d3a50'}">SWEETS</text>`;
  // window
  s +=
    R(150, 188, 330, 162, '#5b2016', 4) +
    R(160, 198, 310, 142, lit ? '#ffdf9c' : '#3a3450') +
    R(160, 300, 310, 40, lit ? '#a4602f' : '#2c2238');
  s +=
    R(176, 232, 130, 7, '#7c4a2a') +
    [0, 1, 2].map((i) => G(198 + i * 42, 232, `<g transform="scale(.42)">${jar(i)}</g>`)).join('');
  if (lit)
    s += `<svg x="160" y="198" width="310" height="142" viewBox="160 198 310 142">${G(400, 352, bob(keeper()), 0.92)}</svg>`;
  if (!o.won) s += G(262, 302, jar(1, 16), 0.8);
  if (!lit) s += R(160, 198, 310, 142, '#0b0f26', 0, 'opacity=".35"');
  s += ln('M176 330L250 206M200 334L262 232', '#fff', 6, 'opacity=".16"');
  for (let i = 0; i < 9; i++)
    s += P(`M${142 + i * 38.5} 166h38.5v26q-19 18 -38.5 0z`, i % 2 ? '#fff4de' : '#d8293f');
  s += R(138, 160, 354, 10, '#7c2f22');
  // door
  s +=
    R(530, 196, 110, 186, '#5b2016', 4) +
    (open || o.won
      ? R(540, 206, 90, 176, lit ? '#ffdf9c' : '#241b33') + P('M540 206L516 220V392L540 382Z', '#2f6f6a')
      : R(540, 206, 90, 176, '#2f6f6a') +
        R(552, 220, 66, 78, lit ? '#ffe9b8' : '#3a3450', 3) +
        R(552, 312, 66, 54, '#285e5a', 3) +
        C(618, 304, 6, '#f2c14e'));
  if (w.chime == 'loud')
    s += `<g>${P('M592 192q0 -18 14 -18t14 18z', '#f2c14e') + C(606, 194, 4, '#a87524')}${ln('M584 178q-6 8 0 16M628 178q6 8 0 16', '#f2c14e', 3)}</g>`;
  else s += P('M592 192q0 -18 14 -18t14 18z', '#8d7a4b') + ln('M588 172L624 198', '#d8293f', 4);
  if (lit) s += P('M150 380H520L600 460H60Z', '#ff9ccb', 'opacity=".16"');
  else s += R(100, 58, 610, 322, '#070b22', 0, 'opacity=".3"');
  const bin =
    R(44, 352, 66, 78, '#55646f', 5) +
    R(38, 342, 78, 14, '#71828e', 4) +
    ln('M60 366V420M77 366V420M94 366V420', '#45525c', 4);
  if (o.caught) s += bin + spot(o.inside ? 585 : 200, keeper, 440);
  else if (o.won) s += bin + G(690, 446, bob(thief(1))) + G(690, 296, jar(1, 16), 0.95);
  else s += G(132, 440, bob(coder())) + bin;
  return svg(s, `A sweet shop at night. Sign ${w.sign}, door ${w.door}, chime ${w.chime}.`);
}

const baker =
  E(0, 2, 46, 7, '#0004') +
  ln('M-14 -48V-4M14 -48V-4', '#55646f', 20) +
  P('M-30 0h28v-8H-20zM30 0H2v-8h18z', '#1c1210') +
  P('M-38 -44Q-42 -126 0 -128Q42 -126 38 -44Z', '#fff') +
  P('M0 -128Q42 -126 38 -44H6Z', '#dfe6ea') +
  ln('M-32 -108L-46 -66M32 -108L46 -66', '#fff', 16) +
  C(-47, -62, 9, '#9a5b38') +
  C(47, -62, 9, '#9a5b38') +
  [-106, -88, -70].map((y) => C(-8, y, 3, '#8698a6') + C(8, y, 3, '#8698a6')).join('') +
  P('M-16 -127L0 -112L16 -127Z', '#d8293f') +
  C(0, -150, 26, '#9a5b38') +
  R(-24, -186, 48, 20, '#fff', 3) +
  C(-16, -194, 15, '#fff') +
  C(16, -194, 15, '#fff') +
  C(0, -202, 17, '#fff') +
  R(-24, -172, 48, 6, '#dfe6ea') +
  C(-9, -150, 3.4, '#111') +
  C(11, -150, 3.4, '#111') +
  ln('M-16 -159q7 -5 12 0M6 -159q7 -5 12 0', '#2b1526', 3) +
  ln('M-7 -136Q2 -130 11 -137', '#4d2313', 3);
const cake =
  R(-70, -8, 140, 8, '#cfd9df', 4) +
  R(-9, -2, 18, 22, '#aebac2') +
  R(-58, -46, 116, 38, '#ffc4d6', 6) +
  R(-42, -80, 84, 36, '#fff4de', 6) +
  R(-25, -110, 50, 32, '#ffc4d6', 6) +
  [
    [-58, 116, -46],
    [-42, 84, -80],
    [-25, 50, -110],
  ]
    .map(([x, w, y]) => {
      let s = '';
      for (let i = 0; i < w / 12 - 0.5; i++) s += C(x + 6 + i * 12, y + 4, 7, '#fff');
      return s;
    })
    .join('') +
  C(0, -116, 9, '#d8293f') +
  ln('M0 -124q2 -10 9 -12', '#3b7a3f', 3) +
  [-40, -14, 14, 40].map((x) => C(x, -24, 4.5, '#d8293f')).join('');
function bakery(S, w, o) {
  const mix = w.mixer == 'on',
    hot = +w.oven > 300,
    wet = w.sprinklers == 'on',
    open = w.backdoor == 'open';
  let s = R(0, 0, 800, 350, '#f0b656');
  for (let x = 0; x < 800; x += 50)
    for (let y = 200; y < 350; y += 50)
      s += R(x + 2, y + 2, 46, 46, (x + y) % 100 ? '#fff4de' : '#8fd0c9', 3);
  s += R(0, 192, 800, 9, '#a85f2a') + R(0, 350, 800, 110, '#a85f2a');
  for (let x = -1; x < 9; x++)
    for (let y = 0; y < 3; y++)
      if ((x + y) % 2) s += P(`M${x * 110 - y * 20} ${350 + y * 37}h110l-20 37h-110z`, '#964f20');
  s +=
    ln('M60 20H740', '#9fb0bd', 8) +
    [150, 330, 510]
      .map((x) => R(x - 5, 20, 10, 18, '#9fb0bd') + P(`M${x - 16} 46h32l-8 -10h-16z`, '#71828e'))
      .join('');
  s +=
    R(330, 70, 190, 84, '#5a3217', 5) +
    `<text x="425" y="104" text-anchor="middle" font-family="Karla,sans-serif" font-weight="700" font-size="19" fill="#fff4de">Open at 6</text><text x="425" y="134" text-anchor="middle" font-family="Karla,sans-serif" font-size="17" fill="#fff4de">Cake is NOT for sale</text>`;
  // oven
  s += P('M14 410V200Q14 96 104 96Q194 96 194 200V410Z', '#a4503c');
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 4; c++) if ((r + c) % 2) s += R(24 + c * 42, 190 + r * 24, 36, 18, '#8c3f2f', 2);
  s +=
    P('M44 330V240Q44 176 104 176Q164 176 164 240V330Z', '#2a100a') +
    `<g class="fl">${P('M62 330Q56 280 84 262Q84 290 98 280Q92 244 112 226Q114 268 132 272Q134 290 128 300Q148 296 146 330Z', hot ? '#fff0a0' : '#ff8a3d') + P('M84 330Q82 300 102 290Q110 310 124 330Z', hot ? '#fff' : '#ffd25c')}</g>` +
    R(66, 346, 76, 30, '#2a100a', 4) +
    `<text x="104" y="368" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="700" font-size="20" fill="${hot ? '#ff6b6b' : '#7fe9f2'}">${esc(w.oven)}°</text>`;
  if (hot)
    for (let i = 0; i < 7; i++)
      s += C(70 + i * 46, 60 + ((i * 37) % 40), 38 + (i % 3) * 10, '#5b5350', 'opacity=".6"');
  // mixer
  s += R(206, 316, 110, 94, '#7a3b1b', 4) + R(200, 306, 122, 14, '#a8653a', 3);
  s += `<g class="${mix ? 'shk' : ''}">${G(262, 306, R(-36, -10, 72, 10, '#3a8f93', 4) + R(18, -76, 18, 70, '#3a8f93', 5) + R(-34, -92, 72, 28, '#4fb0b4', 13) + ln('M-14 -64V-42', '#c9d2d8', 6) + P('M-36 -44H10Q8 -10 -12 -10Q-34 -10 -36 -44Z', '#e6edf1') + C(26, -78, 4, mix ? '#ff4d3d' : '#1c4f52'))}</g>`;
  if (mix)
    s += `<g class="shk">${
      ln('M212 232l-14 -10M206 256l-16 0M316 226l14 -10M322 250l16 0', '#d8293f', 5) +
      [
        [238, 222],
        [252, 206],
        [226, 206],
      ]
        .map((a) => C(...a, 6, '#fff4de'))
        .join('')
    }</g>`;
  // back door
  s += R(628, 120, 134, 290, '#5a3217', 4);
  if (open || o.won)
    s +=
      R(640, 132, 110, 278, '#1a2b52') +
      C(716, 176, 14, '#f6ead2') +
      C(664, 214, 2, '#fff') +
      C(690, 150, 2, '#fff') +
      P('M640 132L606 148V424L640 410Z', '#3a8f93');
  else
    s +=
      R(640, 132, 110, 278, '#3a8f93') +
      R(656, 150, 78, 96, '#1a2b52', 4) +
      `<svg x="656" y="150" width="78" height="96" viewBox="656 150 78 96">${o.caught ? '' : G(696, 302, thief(), 0.95)}</svg>` +
      R(656, 264, 78, 126, '#33807f', 4) +
      C(742, 284, 7, '#f2c14e');
  // table and cake
  s +=
    E(450, 416, 110, 9, '#0004') +
    R(352, 330, 196, 16, '#7a3b1b', 4) +
    R(366, 346, 14, 68, '#5a2812') +
    R(520, 346, 14, 68, '#5a2812');
  if (!o.won) s += G(466, 312, cake, 1);
  if (!o.caught) s += mix ? G(222, 446, bob(baker), -1) : G(362, 440, bob(baker));
  if (wet) {
    s += `<g class="rain">`;
    for (let i = 0; i < 60; i++)
      s += ln(`M${(i * 67) % 800} ${-50 + ((i * 97) % 470)}l-5 24`, '#bfefff', 4, 'opacity=".8"');
    s += '</g>';
  }
  if (o.caught) s += spot(o.inside || open ? 590 : 590, () => baker, 440);
  else if (o.won) s += G(620, 446, bob(thief(1))) + G(620, 284, cake, 0.8);
  else if (open) s += G(590, 442, bob(coder()));
  if (S.ph == 1 && !o.thumb)
    s +=
      R(0, 0, 800, 460, '#1a0d05', 0, 'opacity=".6"') +
      P('M250 400L300 150H560L610 400Z', '#3a4650') +
      R(304, 96, 252, 178, '#c9d2d8', 10) +
      R(316, 108, 228, 150, '#0e3a40', 4) +
      `<text x="330" y="140" font-family="JetBrains Mono,monospace" font-size="17" fill="#7fe9f2"><tspan x="330">oven: 9000</tspan><tspan x="330" dy="26">sprinklers: on</tspan><tspan x="330" dy="26">backdoor: open</tspan><tspan x="330" dy="26" fill="#fff">;;;;;;kkkkkkkk</tspan></text>` +
      P('M276 274H584L640 420H220Z', '#9fb0bd') +
      [0, 1, 2, 3]
        .map((r) =>
          [...Array(10)]
            .map((_, i) => R(288 - r * 10 + i * (29 + r * 2), 286 + r * 28, 24 + r * 2, 20, '#55646f', 3))
            .join(''),
        )
        .join('') +
      G(430, 392, bob(cat()), 3.3);
  return svg(
    s,
    `A bakery before dawn. Oven ${w.oven}, mixer ${w.mixer}, sprinklers ${w.sprinklers}, back door ${w.backdoor}.`,
  );
}

const DS = ['star', 'moon', 'crown'];
function vault(S, w, o) {
  const ok = S.sol ? [1, 2, 3].map((i) => w['dial' + i] == S.sol[i - 1]) : [0, 0, 0],
    all = ok.every(Boolean);
  let s = R(0, 0, 800, 350, '#1f7078');
  for (let x = 0; x < 800; x += 100) s += R(x + 8, 20, 84, 240, '#237c85', 4);
  s += R(0, 286, 800, 64, '#15535a') + R(0, 280, 800, 7, '#f3e1bb') + R(0, 350, 800, 110, '#6b3b22');
  for (let i = 0; i < 5; i++) s += R(0, 350 + i * i * 5 + i * 3, 800, 2.5, '#4a2614');
  [
    [40, 120],
    [40, 220],
  ].forEach(([x, y], j) => {
    s += R(x, y, 170, 10, '#4a2614', 2);
    for (let i = 0; i < 4; i++)
      s +=
        R(
          x + 8 + i * 40,
          y - 26 - ((i * 7 + j * 5) % 16),
          30,
          26 + ((i * 7 + j * 5) % 16),
          ['#d8293f', '#f2c14e', '#fff4de', '#ff9a3d'][(i + j) % 4],
          3,
        ) + R(x + 8 + i * 40, y - 14, 30, 4, '#0003');
  });
  s +=
    R(620, 96, 140, 110, '#4a2614', 4) +
    R(628, 104, 124, 94, '#16233f') +
    C(716, 134, 18, '#f6ead2') +
    P('M628 198V168h20v-20h22v32h24v-16h28v34z', '#0a1120') +
    R(686, 104, 6, 94, '#4a2614');
  s +=
    E(410, 420, 210, 14, '#0004') +
    R(252, 84, 310, 326, '#3a4650', 12) +
    R(264, 96, 286, 302, '#55646f', 8) +
    R(262, 402, 40, 18, '#242c33', 3) +
    R(512, 402, 40, 18, '#242c33', 3);
  if (o.won || all) {
    s += R(284, 116, 246, 262, '#151b20', 6) + R(284, 240, 246, 8, '#55646f');
    if (!o.won) s += E(408, 232, 60, 10, '#8b2635') + G(408, 206, pearls, 1.1);
    s +=
      R(300, 300, 60, 76, '#8a4f2b', 3) +
      R(440, 318, 70, 58, '#f2c14e', 3) +
      P('M530 110L610 78V416L530 384Z', '#6d7e8a') +
      P('M540 122L600 98V396L540 372Z', '#5b6a75') +
      G(572, 246, ln('M-14 0H14M0 -26V26', '#d9dfe3', 7));
  } else {
    s += R(282, 114, 250, 266, '#71828e', 6) + R(290, 122, 234, 250, '#667783', 5);
    [0, 1, 2].forEach((i) => {
      const x = 332 + i * 76,
        v = DS.indexOf(w['dial' + (i + 1)]);
      s +=
        C(x, 148, 8, ok[i] ? '#7fe9f2' : v >= 0 ? '#ff4d3d' : '#1e262c') +
        C(x, 200, 33, '#242c33') +
        C(x, 200, 27, v >= 0 ? '#24466b' : '#9aa7b0') +
        (v >= 0
          ? G(x, 200, sym[v], 0.95)
          : `<text x="${x}" y="212" text-anchor="middle" font-family="Bowlby One,Impact,sans-serif" font-size="32" fill="#242c33">?</text>`);
    });
    s +=
      C(408, 304, 16, '#242c33') +
      [0, 60, 120]
        .map(
          (a) =>
            `<g transform="rotate(${a} 408 304)">${ln('M364 304H452', '#d9dfe3', 8)}${C(364, 304, 8, '#d9dfe3')}${C(452, 304, 8, '#d9dfe3')}</g>`,
        )
        .join('') +
      C(408, 304, 12, '#9aa7b0');
  }
  if (o.caught) s += R(0, 0, 800, 460, '#ff2a2a', 0, 'opacity=".18" class="fl"') + spot(176);
  else s += G(176, 440, bob(o.won ? thief(1) : coder())) + (o.won ? G(176, 258, pearls, 0.9) : '');
  return svg(s, `A big safe with three dials, ${ok.filter(Boolean).length} open.`);
}

export { jar, shop, cake, bakery, DS, vault };
