// Scenes for the Medium level, and `model`, which draws any scene as a scale
// model on a desk. That is how a branch looks in the game.

import {
  P,
  R,
  C,
  G,
  E,
  ln,
  thief,
  guard,
  asleep,
  gem,
  checks,
  frame,
  svg,
  bob,
  notes,
  spot,
  coder,
} from './parts.js';

/* ---------- Medium art ---------- */
// a branch is drawn as a scale model on your desk
const model = (s) => {
  const inner = s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, ''),
    lab = (s.match(/aria-label="([^"]*)"/) || [])[1] || '';
  let d = R(0, 0, 800, 460, '#c98a4b');
  for (let i = 0; i < 8; i++)
    d += ln(`M0 ${30 + i * 58}Q400 ${14 + i * 58 + (i % 3) * 12} 800 ${34 + i * 58}`, '#b97a3d', 3);
  d +=
    R(66, 34, 676, 398, '#0004', 8) +
    R(58, 24, 676, 398, '#2c7a6b', 8) +
    [...Array(16)].map((_, i) => ln(`M${76 + i * 43} 24V422`, '#398c7c', 1)).join('') +
    R(88, 42, 612, 354, '#e8d3a2', 4) +
    `<svg x="98" y="52" width="592" height="334" viewBox="0 0 800 460" preserveAspectRatio="none">${inner}</svg>` +
    R(88, 386, 612, 20, '#d0b57c', 3);
  d +=
    G(
      742,
      300,
      `<g transform="rotate(14)">${R(-9, -120, 18, 120, '#f2c14e', 2) + P('M-9 0H9L0 26Z', '#e8d3a2') + P('M-3 17H3L0 26Z', '#222') + R(-9, -134, 18, 16, '#ff7fa8', 3)}</g>`,
    ) +
    R(20, 120, 26, 190, '#f2e3b5', 2) +
    [...Array(12)].map((_, i) => ln(`M46 ${130 + i * 15}h${i % 3 ? -8 : -14}`, '#a87524', 2)).join('');
  d += `<g transform="rotate(-4 640 40)">${R(560, 14, 170, 40, '#fff4de', 3)}<text x="645" y="42" text-anchor="middle" font-family="Karla,sans-serif" font-weight="700" font-size="22" fill="#24110f">only a copy</text></g>`;
  return `<svg viewBox="0 0 800 460" role="img" aria-label="A model: ${lab}">${d}</svg>`;
};
const DB = '#9a6234',
  DL = '#d9a06b',
  DD = '#6e421f';
const dogLie = (aw) =>
  E(0, 2, 74, 8, '#0004') +
  ln('M-58 -22Q-86 -26 -84 -46', DB, 11) +
  E(-8, -26, 60, 28, DB) +
  E(-22, -36, 20, 12, DD) +
  R(26, -13, 50, 13, DL, 6) +
  E(50, -34, 31, 24, DB) +
  E(74, -26, 19, 14, DL) +
  C(91, -31, 6, '#1c1210') +
  P('M36 -54Q18 -46 22 -14Q38 -12 46 -42Z', DD) +
  (aw
    ? C(60, -40, 4, '#111')
    : ln('M54 -38q6 5 12 0', '#1c1210', 3) +
      `<g fill="#fff4de" font-family="Bowlby One,Impact,sans-serif"><text x="92" y="-54" font-size="20">z</text><text x="108" y="-74" font-size="28">Z</text></g>`);
const dogStand = (eat) =>
  E(0, 2, 66, 7, '#0004') +
  ln('M-38 -46V-5M-22 -44V-5M26 -46V-5M42 -44V-5', DB, 14) +
  ln('M-50 -66Q-76 -78 -70 -104', DB, 10) +
  E(0, -62, 58, 27, DB) +
  E(-14, -72, 20, 11, DD) +
  (eat
    ? ln('M44 -62L64 -38', DB, 30) +
      E(74, -28, 25, 20, DB) +
      E(88, -16, 15, 12, DL) +
      P('M60 -44Q44 -34 52 -8Q66 -10 70 -32Z', DD) +
      ln('M74 -32q5 4 10 0', '#1c1210', 3)
    : ln('M44 -66L60 -92', DB, 28) +
      E(68, -104, 28, 22, DB) +
      P('M78 -112L112 -112L96 -102L110 -90L78 -88Z', DL) +
      C(110, -114, 6, '#1c1210') +
      P('M56 -124Q34 -114 42 -84Q58 -86 64 -108Z', DD) +
      C(74, -112, 4, '#111'));
const dogHowl =
  E(0, 2, 46, 7, '#0004') +
  ln('M-34 -12Q-60 -6 -64 -26', DB, 10) +
  P('M-38 0Q-46 -56 -4 -88L22 -70Q34 -30 26 0Z', DB) +
  ln('M16 -44V-6', DL, 13) +
  ln('M6 -78L16 -104', DB, 30) +
  E(18, -112, 24, 24, DB) +
  P('M16 -130L34 -168L44 -140L60 -160L44 -112Z', DL) +
  C(36, -168, 6, '#1c1210') +
  P('M2 -118Q-20 -104 -12 -78Q6 -80 10 -104Z', DD) +
  ln('M14 -120q5 -5 10 0', '#1c1210', 3) +
  ln('M58 -172q12 -8 8 -22M76 -160q18 -8 16 -28', '#7fe9f2', 5);
const owner =
  E(0, 2, 40, 6, '#0004') +
  ln('M-12 -46V-4M12 -46V-4', '#8fb4e8', 18) +
  R(-26, -9, 24, 9, '#d8293f', 4) +
  R(2, -9, 24, 9, '#d8293f', 4) +
  P('M-32 -40Q-36 -118 0 -120Q36 -118 32 -40Z', '#8fb4e8') +
  [-22, -8, 6, 20].map((x) => ln(`M${x} ${-112 + Math.abs(x) * 0.5}V-42`, '#fff', 3)).join('') +
  ln('M-28 -104L-42 -64M28 -104L42 -64', '#8fb4e8', 14) +
  C(-43, -60, 8, '#e8ab7c') +
  C(43, -60, 8, '#e8ab7c') +
  C(0, -142, 25, '#e8ab7c') +
  P('M-27 -146Q-24 -176 6 -178Q48 -180 54 -140Q38 -152 27 -146Z', '#d8293f') +
  R(-29, -152, 58, 11, '#fff', 5) +
  C(54, -138, 8, '#fff') +
  C(-9, -138, 3.4, '#111') +
  C(10, -138, 3.4, '#111') +
  C(1, -124, 5, '#7b2d2d');
const trophy =
  P('M-22 -62H22Q24 -26 0 -24Q-24 -26 -22 -62Z', '#f2c14e') +
  P('M4 -62H22Q24 -26 0 -24Z', '#d9a032') +
  ln('M-22 -56Q-40 -54 -34 -40Q-30 -32 -18 -34M22 -56Q40 -54 34 -40Q30 -32 18 -34', '#f2c14e', 5) +
  R(-5, -26, 10, 14, '#d9a032') +
  R(-20, -14, 40, 14, '#5a2812', 3) +
  G(
    -2,
    -40,
    C(0, 0, 8, '#a87524') +
      [
        [-8, -9],
        [0, -12],
        [8, -9],
      ]
        .map((a) => C(...a, 3.5, '#a87524'))
        .join(''),
    0.8,
  );
const J4 = (w) =>
  w.robot == 'clean'
    ? 'fight'
    : w.lights == 'off' && w.feeder != 'drop'
      ? 'howl'
      : w.feeder == 'drop'
        ? 'eat'
        : 'lie';
function house(S, w, o) {
  const dog = J4(w),
    lit = w.lights == 'on',
    woke = dog == 'fight' || dog == 'howl';
  let s =
    R(0, 0, 800, 460, '#22315c') +
    C(64, 70, 30, '#f6ead2') +
    C(54, 62, 6, '#dcccab') +
    [
      [130, 30],
      [30, 150],
      [120, 120],
      [780, 60],
      [700, 24],
    ]
      .map((a) => C(...a, 2.4, '#fff'))
      .join('');
  s += R(0, 420, 800, 40, '#33452f') + R(0, 416, 800, 8, '#4b6343');
  s +=
    P('M130 74L455 4L780 74Z', '#7a2b3a') +
    R(640, 8, 34, 50, '#5b2030') +
    R(148, 70, 614, 350, '#e9dcc2') +
    R(160, 82, 290, 138, '#5f74a8') +
    R(462, 82, 288, 138, '#7a5b8c') +
    R(160, 236, 340, 172, lit ? '#f0c987' : '#4a4468') +
    R(512, 236, 238, 172, '#9ccfc4');
  // bedroom
  s +=
    R(186, 176, 150, 26, '#7a4a2a', 5) +
    R(182, 138, 14, 76, '#5a3217', 3) +
    R(200, 160, 134, 24, '#fff', 8) +
    (woke
      ? ''
      : C(222, 154, 17, '#e8ab7c') +
        P('M206 148Q214 124 244 136L236 148Z', '#d8293f') +
        ln('M214 156h8M228 156h8', '#3b1d12', 2.5) +
        R(238, 154, 98, 32, '#3d57a0', 10) +
        `<g fill="#fff" font-family="Bowlby One,Impact,sans-serif"><text x="250" y="140" font-size="18">z</text><text x="266" y="122" font-size="24">Z</text></g>`) +
    (woke && !o.caught
      ? G(390, 216, owner, 0.72) +
        `<text x="330" y="120" font-family="Bowlby One,Impact,sans-serif" font-size="34" fill="#fff4de">?!</text>`
      : '') +
    R(160, 212, 290, 8, '#3d4c75');
  // study
  for (let r = 0; r < 2; r++) {
    s += R(486, 132 + r * 50, 120, 6, '#4a2f5a');
    for (let i = 0; i < 9; i++)
      s += R(
        490 + i * 13,
        100 + r * 50 + ((i * 7) % 9),
        10,
        32 - ((i * 7) % 9),
        ['#d8293f', '#f2c14e', '#7fe9f2', '#fff4de'][(i + r) % 4],
        1,
      );
  }
  s += R(640, 166, 84, 46, '#4a2f5a', 3) + R(660, 130, 44, 32, '#2a1c33', 3) + R(462, 212, 288, 8, '#513a61');
  // hall
  s +=
    R(160, 392, 340, 16, lit ? '#a4602f' : '#2f2a45') +
    R(296, 288, 130, 104, lit ? '#b4684a' : '#40395a', 4) +
    R(286, 278, 150, 14, lit ? '#8a4a30' : '#353050', 3) +
    R(322, 314, 78, 78, '#1c1222', 4) +
    (lit
      ? `<g class="fl">${P('M340 392Q336 362 356 350Q358 368 368 362Q366 346 378 338Q386 366 384 392Z', '#ff9d3d')}</g>`
      : '');
  if (!o.won) s += G(360, 278, trophy, 0.9);
  s +=
    ln('M456 392V300', lit ? '#5a3217' : '#241f38', 6) +
    P('M432 306L444 272H468L480 306Z', lit ? '#fff0b0' : '#57507a') +
    (lit ? P('M432 306H480L520 392H392Z', '#fff0b0', 'opacity=".3"') : '');
  s +=
    R(168, 272, 10, 96, '#6b4a30') +
    (w.window == 'open'
      ? R(150, 276, 20, 88, '#22315c') + P('M170 276L206 288V352L170 364Z', '#bfe3f5', 'opacity=".8"')
      : R(150, 276, 20, 88, '#bfe3f5') + ln('M160 276V364', '#fff4de', 3));
  // kitchen
  s +=
    R(512, 392, 238, 16, '#5f9488') +
    R(524, 330, 60, 62, '#fff4de', 3) +
    C(540, 344, 3, '#a87524') +
    R(690, 272, 50, 120, '#dfe6ea', 4) +
    ln('M698 300v22M698 346v26', '#8698a6', 4) +
    R(612, 262, 46, 62, '#3a8f93', 5) +
    R(620, 270, 30, 26, w.feeder == 'drop' ? '#bfe3f5' : '#a4602f', 2) +
    P('M622 324h26l-5 14h-16z', '#2c6d70') +
    P('M610 380h52l-7 14h-38z', '#d8293f') +
    (w.feeder == 'drop'
      ? E(636, 380, 22, 6, '#a4602f') + C(634, 350, 4, '#a4602f') + C(641, 362, 4, '#a4602f')
      : '');
  // robot
  const rb =
    R(-26, -16, 52, 13, '#dfe6ea', 6) +
    R(-26, -9, 52, 5, '#55646f', 2) +
    C(0, -15, 5, w.robot == 'clean' ? '#ff4d3d' : '#7fe9f2') +
    C(-16, -2, 4, '#222') +
    C(16, -2, 4, '#222');
  s +=
    R(222, 372, 40, 20, '#55646f', 3) +
    (w.robot == 'clean' ? `<g class="shk">${G(424, 398, rb)}</g>` : G(242, 396, rb, 0.9));
  if (dog == 'lie') s += G(346, 404, dogLie(), 0.95);
  if (dog == 'eat') s += G(556, 404, dogStand(1), 0.86);
  if (dog == 'howl') s += G(330, 404, dogHowl, 0.9);
  if (dog == 'fight')
    s += `<g class="shk">${G(322, 404, dogStand(), 0.86)}</g><text x="330" y="276" font-family="Bowlby One,Impact,sans-serif" font-size="40" fill="#fff4de" stroke="#24110f" stroke-width="2">WOOF!</text>`;
  if (o.caught) s += spot(o.inside ? 250 : 90, () => owner, 440);
  else if (o.won) s += G(78, 440, bob(thief(1)), 0.95) + G(78, 290, trophy, 0.95);
  else s += G(86, 440, bob(coder()), 0.9);
  return svg(
    s,
    `A smart home cut open. Lights ${w.lights}, robot ${w.robot}, feeder ${w.feeder}, window ${w.window}. Dog: ${dog}.`,
  );
}

const J5 = (w) =>
  w.coffee == 'on'
    ? 'coffee'
    : w.radio == 'rock'
      ? 'dance'
      : w.radio == 'lullaby' && w.heating == 'warm'
        ? 'sleep'
        : w.radio == 'lullaby' || w.heating == 'warm'
          ? 'yawn'
          : 'watch';
function museum(S, w, o) {
  const g = J5(w),
    off = w.lasers == 'off',
    op = w.case == 'open',
    warm = w.heating == 'warm';
  let s = R(0, 0, 800, 340, '#c9283c');
  for (let x = 0; x < 800; x += 80) s += R(x, 0, 40, 340, '#be2236');
  s +=
    R(0, 0, 800, 16, '#f3e1bb') +
    R(0, 16, 800, 6, '#a87524') +
    R(0, 282, 800, 54, '#8f1628') +
    R(0, 278, 800, 7, '#f3e1bb') +
    R(0, 336, 800, 124, '#f3e1bb') +
    checks;
  s += frame(
    610,
    64,
    120,
    92,
    P('M621 75h98v70h-98z', '#f6c07a') +
      C(690, 98, 12, '#fff4de') +
      P('M621 145v-22l26 -24 24 22 18 -14 30 26v12z', '#3c6f78'),
  );
  // camera
  s +=
    R(700, 22, 8, 26, '#2a1014') +
    G(
      704,
      56,
      R(-34, -12, 54, 24, '#2a1014', 5) +
        C(-24, 0, 5, w.camera == 'on' ? '#ff4d3d' : '#7fe9f2') +
        R(18, -7, 12, 14, '#111', 2),
    );
  // radio, heater, coffee
  s +=
    R(30, 214, 150, 9, '#4a210f', 2) +
    R(44, 168, 74, 46, '#a8653a', 6) +
    C(64, 192, 14, '#3b1d12') +
    C(64, 192, 8, '#6b3419') +
    R(86, 178, 24, 10, '#fff0b0', 2) +
    C(92, 202, 4, '#f2c14e') +
    C(104, 202, 4, '#f2c14e') +
    ln('M108 168L124 138', '#d9dfe3', 3) +
    (w.radio == 'rock'
      ? `<g class="shk">${ln('M36 176l-10 -8M34 194h-12M126 176l10 -8M128 194h12', '#ffef5c', 5)}</g>`
      : w.radio == 'lullaby'
        ? G(142, 166, ln('M0 0V-24Q9 -20 10 -12', '#7fe9f2', 4) + E(-5, 0, 7, 5, '#7fe9f2'))
        : '');
  s +=
    R(130, 176, 38, 38, '#2f2833', 4) +
    R(136, 182, 26, 10, w.coffee == 'on' ? '#7fe9f2' : '#55646f', 2) +
    R(140, 198, 18, 16, '#fff4de', 2) +
    (w.coffee == 'on' ? ln('M146 194q-5 -8 0 -14M154 194q-5 -8 0 -14', '#fff', 2.5) : '');
  s +=
    [0, 1, 2, 3, 4, 5].map((i) => R(40 + i * 18, 288, 13, 46, warm ? '#ff9a6b' : '#fff4de', 5)).join('') +
    R(36, 300, 112, 5, warm ? '#e8703f' : '#d9c396') +
    (warm
      ? `<g class="fl">${ln('M52 276q-7 -9 0 -18t0 -18M88 276q-7 -9 0 -18t0 -18M124 276q-7 -9 0 -18t0 -18', '#ffb08a', 4)}</g>`
      : '');
  // case
  s +=
    P('M424 22H456L530 400H350Z', '#fff', 'opacity=".17"') +
    P('M350 400H530L546 424H334Z', '#0003') +
    R(362, 388, 156, 16, '#fff4de', 2) +
    R(378, 252, 124, 138, '#fff4de') +
    R(458, 252, 44, 138, '#d9c396') +
    R(366, 240, 148, 16, '#fff4de', 2) +
    R(470, 240, 44, 16, '#d9c396');
  if (!o.won) s += G(440, 198, gem, 1.05);
  s +=
    (op ? `<g transform="translate(0 -44) rotate(-10 440 180)">` : '<g>') +
    R(380, 128, 120, 112, '#e9ffff', 4, 'opacity=".2"') +
    `<rect x="380" y="128" width="120" height="112" rx="4" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/></g>`;
  if (!off)
    s += `<g class="fl">${ln('M332 150L548 224M332 224L548 150M332 300H548M332 352H548', '#ffef5c', 3.5)}</g>`;
  s +=
    R(326, 130, 10, 250, '#2a1014', 3) +
    R(544, 130, 10, 250, '#2a1014', 3) +
    R(566, 190, 34, 60, '#d4d0c8', 4) +
    C(583, 206, 8, off ? '#4b4641' : '#ff4d3d') +
    R(573, 222, 20, 5, '#4b4641', 2) +
    R(573, 232, 20, 5, '#4b4641', 2);
  if (o.caught) s += spot(610);
  else {
    const x = 240;
    if (g == 'watch' || g == 'coffee')
      s +=
        P(`M${x + 72} 342L${x + 230} 402H${x + 40}Z`, '#fff7c9', 'opacity=".3"') +
        G(x, 436, guard()) +
        (g == 'coffee'
          ? G(
              x - 44,
              360,
              R(-9, -18, 18, 18, '#fff4de', 3) + ln('M-4 -24q-4 -7 0 -12M4 -24q-4 -7 0 -12', '#fff', 2.5),
            )
          : '');
    if (g == 'dance') s += G(x, 436, `<g class="sway">${guard()}</g>`) + notes(x, 214);
    if (g == 'yawn')
      s +=
        G(x, 436, guard()) +
        C(x + 2, 294, 7, '#3b1210') +
        `<text x="${x + 40}" y="250" font-family="Bowlby One,Impact,sans-serif" font-size="24" fill="#fff4de">aaah…</text>`;
    if (g == 'sleep') s += G(x - 10, 432, asleep());
    s += G(o.won ? 690 : 690, 440, bob(o.won ? thief(1) : coder())) + (o.won ? G(690, 252, gem, 0.8) : '');
  }
  return svg(
    s,
    `A museum. Radio ${w.radio}, heating ${w.heating}, coffee ${w.coffee}, lasers ${w.lasers}, case ${w.case}. Guard: ${g}.`,
  );
}

const tiara =
  P(
    'M-52 16Q-50 -14 -40 -26Q-34 -6 -24 -2Q-22 -30 -14 -38Q-8 -14 -6 -12L0 -56L6 -12Q8 -14 14 -38Q22 -30 24 -2Q34 -6 40 -26Q50 -14 52 16Q0 2 -52 16Z',
    '#e6edf1',
  ) +
  P('M0 -56L6 -12Q8 -14 14 -38Q22 -30 24 -2Q34 -6 40 -26Q50 -14 52 16Q26 9 0 9Z', '#c3ced6') +
  C(0, -56, 6, '#57d6e4') +
  C(-14, -39, 5, '#ff7fa8') +
  C(14, -39, 5, '#ff7fa8') +
  C(-40, -27, 4.5, '#57d6e4') +
  C(40, -27, 4.5, '#57d6e4') +
  P('M0 -16l8 11l-8 10l-8 -10z', '#57d6e4') +
  C(-26, 6, 4, '#ff7fa8') +
  C(26, 6, 4, '#ff7fa8');
function jewels(S, w, o) {
  const dim = w.lights == 'dim',
    op = w.case == 'open',
    un = w.door == 'unlocked';
  let s = R(0, 0, 800, 350, '#7db6d8');
  for (let x = 0; x < 800; x += 200)
    s +=
      R(x + 14, 40, 172, 220, '#8cc2e1', 3) +
      `<rect x="${x + 14}" y="40" width="172" height="220" rx="3" fill="none" stroke="#fff" stroke-width="4"/>`;
  s +=
    R(0, 0, 800, 18, '#fff') +
    R(0, 272, 800, 78, '#5c97bd') +
    R(0, 268, 800, 8, '#fff') +
    R(0, 350, 800, 110, '#e9e2f2');
  for (let i = 0; i < 9; i++)
    s += P(`M${i * 110 - 60} 460L${i * 84 + 50} 350h40L${i * 110 - 6} 460Z`, '#d5cbe4');
  if (dim)
    s +=
      R(0, 0, 800, 460, '#1a1f5c', 0, 'opacity=".42"') +
      P('M600 18H720L800 350H520Z', '#ffe9a8', 'opacity=".22"');
  // door
  s += R(28, 112, 136, 294, '#fff', 4);
  if (un || o.won)
    s +=
      R(40, 124, 112, 270, '#1a2b52') +
      C(70, 166, 14, '#f6ead2') +
      [
        [120, 150],
        [100, 210],
        [130, 240],
      ]
        .map((a) => C(...a, 2.2, '#fff'))
        .join('') +
      P('M152 124L182 140V404L152 394Z', '#a7d3ea');
  else
    s +=
      R(40, 124, 112, 270, '#1a2b52') +
      `<svg x="40" y="124" width="112" height="270" viewBox="40 124 112 270">${o.caught ? '' : G(98, 408, coder(), 1.05)}</svg>` +
      R(40, 124, 112, 270, '#bfe3f5', 0, 'opacity=".25"') +
      R(132, 258, 16, 30, '#f2c14e', 3) +
      (w.door == 'double-locked' ? R(132, 214, 16, 30, '#f2c14e', 3) + ln('M44 300H148', '#55646f', 7) : '');
  // clock
  s +=
    C(256, 92, 38, '#fff') +
    `<circle cx="256" cy="92" r="38" fill="none" stroke="#3b5f7a" stroke-width="5"/>` +
    ln('M256 92L243 74M256 92V64', '#24110f', 5) +
    C(256, 92, 4, '#d8293f');
  // small cases
  s += [[214, 330, 88]]
    .map(
      ([x, y, ww]) =>
        R(x, y - 34, ww, 34, '#e9ffff', 3, 'opacity=".5"') +
        R(x, y, ww, 70, '#fff', 3) +
        R(x + ww - 20, y, 20, 70, '#dcd3ea') +
        [0, 1, 2]
          .map(
            (i) =>
              C(x + 20 + i * 24, y - 10, 8, 'none', `stroke="#f2c14e" stroke-width="4"`) +
              C(x + 20 + i * 24, y - 21, 5, ['#57d6e4', '#ff7fa8', '#c9a2ff'][i]),
          )
          .join(''),
    )
    .join('');
  // main case
  s +=
    P('M396 18H444L510 396H330Z', '#fff', 'opacity=".3"') +
    E(420, 410, 100, 10, '#0002') +
    R(350, 262, 140, 144, '#fff', 3) +
    R(450, 262, 40, 144, '#dcd3ea', 3) +
    R(340, 250, 160, 16, '#fff', 3);
  if (!o.won)
    s +=
      P('M392 250Q394 206 410 196V180H430V196Q446 206 448 250Z', '#3b2a5d') +
      E(420, 168, 22, 27, '#3b2a5d') +
      G(420, 154, tiara, 0.78);
  s +=
    (op ? '<g transform="translate(0 -52) rotate(9 420 170)">' : '<g>') +
    R(356, 96, 128, 154, '#e9ffff', 5, 'opacity=".3"') +
    `<rect x="356" y="96" width="128" height="154" rx="5" fill="none" stroke="#fff" stroke-width="4"/></g>` +
    (op ? '' : R(408, 252, 24, 18, '#f2c14e', 3));
  // desk, guard, log book
  if (!o.caught)
    s +=
      `<svg x="540" y="130" width="240" height="220" viewBox="540 130 240 220">${G(660, 404, bob(guard()), 1.05)}</svg>` +
      (o.won ? '' : '');
  s +=
    R(560, 330, 210, 18, '#7a4a2a', 4) +
    R(570, 346, 190, 62, '#5f3719', 3) +
    R(586, 302, 60, 28, '#fff4de', 2) +
    ln('M616 302V330', '#a87524', 2) +
    (w.logbook != 'empty' ? ln('M592 310h18M592 317h14', '#55646f', 2) : '') +
    (w.logbook.length > 25 ? ln('M622 310h18M622 317h16', '#55646f', 2) : '') +
    R(704, 310, 46, 20, '#fff', 6) +
    P('M700 312Q726 284 754 312Z', '#e8b45c') +
    R(702, 311, 50, 6, '#8fae5d', 3) +
    R(702, 316, 50, 5, '#d8293f', 2);

  if (o.caught) s += spot(300);
  else if (o.won) s += G(250, 442, bob(thief(1))) + G(250, 262, tiara, 0.9);
  else if (un) s += G(246, 444, bob(coder()));
  return svg(s, `A jewellery shop at ten at night. Door ${w.door}, case ${w.case}, patrol ${w.patrol}.`);
}

export { model, trophy, J4, house, J5, museum, tiara, jewels };
