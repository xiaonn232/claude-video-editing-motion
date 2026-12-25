import type {ReactNode} from 'react';
import {AbsoluteFill, Audio, random, staticFile, useCurrentFrame} from 'remotion';
import {Arm, Crab, Eyes} from './Crab';
import {Editor, flashV, Phone, satV, Sticker, T, TextCard, TransIcon, zoomV} from './Editor';
import {BOLD, HAND, useFonts} from './fonts';
import {camera, clamp01, ez, GOLD, INK, keys, lin, mix, PAPER, pop, TEAL, tx} from './lib';
import {Gradients, SceneName, Spark, Thumb} from './scenes';

const L = {stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

/* ---------- character blocking ---------- */
/** start, end, x0, y0, x1, y1, hop height */
const HOPS = [
  [417, 425, 190, 484, 346, 507, 90], [456, 467, 346, 507, 520, 484, 70], [467, 476, 520, 484, 549, 484, 18], [598, 608, 549, 484, 549, 565, 45],
  [660, 668, 549, 565, 629, 622, 60], [675, 684, 629, 622, 737, 622, 85], [688, 697, 737, 622, 838, 622, 85], [698, 710, 838, 622, 932, 484, 170],
  [782, 789, 932, 484, 932, 484, 40], [800, 811, 932, 484, 1023, 582, 40],
];
const crabPos = (f: number) => {
  if (f < 54) return {x: 200, y: mix(-10, 484, lin(f, 45, 54) ** 1.6), air: 1};
  let x = f < 60 ? 200 - 10 * lin(f, 54, 60) : 190, y = 484, air = 0;
  for (const [a, b, x0, y0, x1, y1, h] of HOPS) if (f >= a) {const p = lin(f, a, b); x = mix(x0, x1, p); y = mix(y0, y1, p) - Math.sin(p * Math.PI) * h; air = p < 1 ? 1 : 0;}
  if (f >= 769 && f < 780) {const p = Math.sin(lin(f, 769, 780) * Math.PI); x += 26 * p; y -= 62 * p;}
  return {x, y, air};
};
const LANDINGS: [number, number, number][] = [[54, 200, 484], [425, 346, 507], [467, 520, 484], [608, 549, 565], [668, 629, 622], [684, 737, 622], [697, 838, 622], [710, 932, 484], [780, 932, 484], [789, 932, 484], [811, 1023, 582]];
const eyesAt = (f: number): Eyes => {
  const r: [number, number, Eyes][] = [[46, 54, 'big'], [54, 62, 'blink'], [62, 75, 'star'], [120, 146, 'happy'], [178, 213, 'angry'], [225, 230, 'blink'], [240, 258, 'happy'], [291, 294, 'blink'], [345, 356, 'happy'], [380, 411, 'angry'], [411, 418, 'big'], [442, 450, 'happy'], [477, 497, 'angry'], [497, 503, 'star'], [503, 511, 'angry'], [511, 526, 'dizzy'], [555, 566, 'happy'], [566, 584, 'angry'], [586, 600, 'star'], [643, 648, 'star'], [725, 747, 'star'], [747, 769, 'angry'], [770, 780, 'hurt'], [780, 860, 'happy'], [878, 884, 'blink'], [886, 900, 'happy']];
  return r.find(([a, b]) => f >= a && f < b)?.[2] ?? (f % 71 < 3 ? 'blink' : 'open');
};
/** reach start, contact, release, retracted, target path [frame, x, y], options */
type Reach = {t: [number, number, number, number]; p: number[][]; bend?: number; ring?: boolean; knife?: boolean};
const sl = (v: (f: number) => number, row: number) => (f: number) => [1020 + 213 * v(f), 156.5 + 60 * row];
const REACH: Reach[] = [
  {t: [60, 64, 72, 75], p: [[64, 94, 143], [67, 100, 200], [70, 150, 400], [73, 130, 470]], bend: -8},
  {t: [73, 76, 85, 88], p: [[76, 212, 143], [79, 236, 390], [82, 262, 330], [85, 300, 340]], bend: 10},
  {t: [86, 89, 98, 100], p: [[89, 94, 232], [92, 150, 330], [95, 160, 380], [98, 260, 330]], bend: 6},
  {t: [100, 103, 110, 113], p: [[103, 212, 232], [106, 230, 345], [110, 270, 330]], bend: 6},
  {t: [145, 148, 151, 154], p: [[148, 92, 404]]},
  {t: [177, 184, 212, 224], p: [[184, 295, 398], [190, 345, 450], [193, 356, 420], [197, 366, 577], [203, 474, 440], [206, 490, 430], [209, 496, 580], [212, 498, 580], [215, 300, 470], [220, 270, 440]], bend: -26, knife: true},
  {t: [251, 255, 257, 262], p: [[255, 154, 90]], bend: -10},
  {t: [262, 265, 270, 273], p: [[265, 95, 138], [268, 138, 330], [270, 190, 300]]},
  {t: [300, 304, 311, 314], p: [[304, 213, 138], [308, 240, 300], [311, 280, 250]]},
  {t: [326, 329, 334, 337], p: [[329, 95, 229], [331, 112, 290], [334, 240, 290]]},
  {t: [355, 359, 360, 363], p: [[359, 235, 90]]},
  {t: [362, 364, 372, 378], p: [[364, 150, 146], [367, 205, 200], [369, 260, 300], [372, 500, 455]], bend: 18},
  {t: [641, 645, 648, 656], p: [[645, 1201, 585]], bend: 14},
  {t: [706, 713, 747, 752], p: [[713, 1152, 36]], bend: 0},
];
const SLIDERS: {t: [number, number, number, number]; at: (f: number) => number[]}[] = [{t: [476, 480, 585, 590], at: (f) => {
  const a = sl(flashV, 0)(f), b = sl(satV, 1)(f), c = sl(zoomV, 2)(f);
  if (f < 500) return a;
  if (f < 556) {const k = ez(f, 500, 505); return [mix(a[0], b[0], k), mix(a[1], b[1], k)];}
  const k = ez(f, 558, 563); return [mix(b[0], c[0], k), mix(b[1], c[1], k)];
}}];
const CrabRig = ({f}: {f: number}) => {
  if (f < 45) return null;
  const {x, y, air} = crabPos(f), scale = mix(1, 1.48, ez(f, 801, 812));
  const land = LANDINGS.map((l) => f - l[0]).filter((d) => d >= 0 && d < 9)[0], q = land === undefined ? 0 : Math.cos((land / 9) * Math.PI * 1.5) * (1 - land / 9);
  const idle = air ? 0.05 : Math.sin(f / 7) * 0.015, sy = 1 - 0.38 * q + idle, sx = 1 + 0.26 * q - idle;
  let rot = 0; if (f >= 769 && f < 780) rot = -24 * Math.sin(lin(f, 769, 780) * Math.PI); if (f >= 814) rot = Math.sin(f / 9) * 2;
  const glasses = f >= 526 && f < 556 ? 'on' as const : f >= 556 ? 'head' as const : null;
  const r = REACH.find((q2) => f >= q2.t[0] && f < q2.t[3]), s = SLIDERS.find((q2) => f >= q2.t[0] && f < q2.t[3]), act = r ?? s;
  let arm: ReactNode = null, pose: 'side' | 'up' | 'wave' | 'none' | 'left' | 'right' = 'side';
  if (act) {
    const tgt = r ? [keys(f, r.p, 1), keys(f, r.p, 2)] : s!.at(f), k = f < act.t[1] ? ez(f, act.t[0], act.t[1]) : 1 - ez(f, act.t[2], act.t[3]);
    const side = tgt[0] < x - 10 ? -1 : 1, x0 = x + side * 40 * scale, y0 = y - 44, hx = mix(x0 + side * 10, tgt[0], k), hy = mix(y0, tgt[1], k);
    pose = side < 0 ? 'left' : 'right';
    arm = <g><Arm x0={x0} y0={y0} x1={hx} y1={hy} bend={(r?.bend ?? 0) * k} ring={!!s && k > 0.95 && f % 40 < 38} />
      {r?.knife && <g transform={`translate(${hx} ${hy}) rotate(${keys(f, [[184, -62], [192, -48], [197, 30], [203, -40], [209, 28], [216, -30]])})`}><rect x={2} y={-5} width={20} height={10} rx={3} fill={GOLD} {...L} strokeWidth={2} /><path d="M22-5H46L58 5H22Z" fill="#e8ebee" {...L} strokeWidth={2} /></g>}</g>;
  } else if ((f >= 45 && f < 54) || (f >= 133 && f < 145) || (f >= 346 && f < 355) || (f >= 780 && f < 799)) pose = 'up';
  else if ((f >= 588 && f < 598) || (f >= 290 && f < 300) || f >= 874) pose = 'wave';
  const body = <Crab x={x} y={y} scale={scale} rot={rot} sx={sx} sy={sy} eyes={eyesAt(f)} pose={pose} wave={f} glasses={glasses} />;
  return <g>
    {f < 54 && [-28, -10, 12, 30].map((d) => <path key={d} d={`M${x + d} ${y - 95}V${y - 185 + Math.abs(d)}`} stroke={INK} strokeWidth={1.600} />)}
    {body}{arm}
    {LANDINGS.map(([a, lx, ly]) => <Dust key={a} f={f} a={a} x={lx} y={ly} />)}
  </g>;
};
const Dust = ({f, a, x, y, w = 34}: {f: number; a: number; x: number; y: number; w?: number}) => {
  const p = lin(f, a, a + 14); if (f < a || p >= 1) return null;
  return <g opacity={1 - p ** 3}>{[-1, -0.6, 0.6, 1].map((s, i) => <circle key={i} cx={x + s * (w * 0.6 + p * w)} cy={y - 4 - (i % 2) * 5 - p * 5} r={(i % 2 ? 9 : 12) * (0.6 + 0.6 * Math.sin(p * 2.6))} fill="#fffdf8" {...L} strokeWidth={1.800} />)}</g>;
};
const Bubble = ({f, a, b, x, y, text, s = 21}: {f: number; a: number; b: number; x: number; y: number; text: string; s?: number}) => {
  if (f < a || f >= b) return null;
  const w = [...text].reduce((n, c) => n + (c.charCodeAt(0) > 255 ? s : s * 0.5), 0) + 22, k = pop(f, a, 6) * (1 - ez(f, b - 4, b));
  return <g transform={`translate(${x} ${y}) scale(${k})`}><path d={`M${-w / 2 + 8}-46H${w / 2 - 8}q8 0 8 8v18q0 8-8 8H8L0 0L-4-12H${-w / 2 + 8}q-8 0-8-8v-18q0-8 8-8Z`} fill="#fffdf8" {...L} /><T x={0} y={-22} s={s} a="middle">{text}</T></g>;
};

/* ---------- props that fly around ---------- */
const CARDS: {n: SceneName; k: number[][]; land: number}[] = [
  {n: 'night', land: 75, k: [[64, 94, 143, 0], [67, 100, 200, -6], [70, 150, 390, -14], [73, 140, 480, -8], [75, 175, 517, 0]]},
  {n: 'ramen', land: 91, k: [[76, 212, 143, 0], [79, 250, 380, 8], [82, 290, 310, -22], [85, 318, 290, -45], [88, 420, 360, 14], [91, 427, 517, 0]]},
  {n: 'dog', land: 106, k: [[91, 100, 250, 0], [95, 165, 360, -6], [98, 290, 300, -26], [100, 440, 270, -80], [103, 560, 400, 10], [106, 680, 517, 0]]},
  {n: 'dance', land: 122, k: [[103, 212, 232, 0], [106, 232, 340, -4], [110, 300, 290, -18], [112, 430, 240, 4], [118, 760, 380, 10], [122, 867, 517, 0]]},
];
const Flying = ({f}: {f: number}) => <g>{CARDS.map(({n, k, land}) => {
  if (f < k[0][0] || f >= land + 14) return null;
  const x = keys(f, k, 1, false), y = keys(f, k, 2, false), r = keys(f, k, 3, false), last = k[k.length - 1];
  if (f >= land) return <Dust key={n} f={f} a={land} x={last[1]} y={550} w={45} />;
  return <g key={n}>
    {f > k[k.length - 4][0] && [2, 4, 6].map((d) => <rect key={d} x={-26} y={-20} width={52} height={40} rx={8} fill="#8d857a" opacity={0.2 - d * 0.02} transform={`translate(${keys(f - d, k, 1, false)} ${keys(f - d, k, 2, false)}) rotate(${r * 1.5 + d * 9})`} />)}
    <g transform={`translate(${x} ${y}) rotate(${r})`}><Thumb name={n} x={-52} y={-31} w={104} h={62} t={f} /><rect x={-52} y={-31} width={104} height={62} rx={5} fill="none" {...L} /></g>
  </g>;
})}</g>;
const BALLS: {i: number; k: number[][]}[] = [
  {i: 0, k: [[265, 95, 138], [268, 138, 330], [270, 190, 300], [274, 221, 190], [277, 250, 200], [280, 270, 247], [286, 310, 350], [291, 262, 517]]},
  {i: 1, k: [[304, 213, 138], [308, 240, 300], [311, 280, 250], [314, 330, 185], [318, 383, 215], [321, 430, 340], [324, 463, 517]]},
  {i: 2, k: [[329, 95, 229], [331, 112, 290], [334, 240, 290], [336, 300, 187], [339, 400, 175], [342, 495, 228], [345, 590, 390], [347, 636, 517]]},
];
const Balls = ({f}: {f: number}) => <g>{BALLS.map(({i, k}) => {
  const end = k[k.length - 1];
  if (f < k[0][0] || f > end[0] + 16) return null;
  if (f >= end[0]) {const p = f - end[0]; return <g key={i}>{Array.from({length: 9}, (_, j) => {const a = -2.8 + j * 0.31, v = 4 + random(`b${i}${j}`) * 5; return <Spark key={j} x={end[1] + Math.cos(a) * v * p} y={517 + Math.sin(a) * v * p + 0.55 * p * p} r={7} fill={j % 2 ? GOLD : '#fff'} o={1 - p / 17} />;})}</g>;}
  return <g key={i}>{Array.from({length: 9}, (_, j) => f - j * 1.300 > k[2][0] && <circle key={j} cx={keys(f - j * 1.300, k, 1, false)} cy={keys(f - j * 1.300, k, 2, false)} r={2} fill="#8d857a" opacity={0.7 - j * 0.07} />)}
    <g transform={`translate(${keys(f, k, 1, false)} ${keys(f, k, 2, false)}) rotate(${(f - k[0][0]) * 24})`}><circle r={16} fill="#fff" {...L} /><TransIcon i={i} x={0} y={0} s={0.78} /></g></g>;
})}</g>;
const Trash = ({f}: {f: number}) => {
  if (f < 212 || f > 248) return null;
  const y = 575 + 190 * (1 - pop(f, 212, 7)) + 190 * ez(f, 239, 247), lid = -112 * (ez(f, 214, 218) - ez(f, 223, 226)), sh = f > 225 && f < 233 ? Math.sin(f * 2.500) * 3 : 0;
  const p = lin(f, 214, 224), gx = mix(tx(5.1), 458, p), gy = 517 - Math.sin(Math.min(1, p * 1.15) * Math.PI) * 50 + 95 * p * p, gs = 1 - 0.65 * ez(f, 219, 224);
  return <g>
    {f < 225 && <g transform={`translate(${gx} ${gy}) rotate(${p * 26}) scale(${gs})`}><rect x={-62} y={-33} width={124} height={66} rx={5} fill="#8d8981" /><rect x={-62} y={-33} width={124} height={66} rx={5} fill="url(#hatch)" stroke={GOLD} strokeWidth={4} /></g>}
    <g transform={`translate(${458 + sh} ${y})`}>
      {f < 225 && <ellipse cx={0} cy={6} rx={37} ry={8} fill="#2b2523" {...L} />}
      <path d="M-37 7Q0 19 37 7L31 100Q0 110-31 100Z" fill="#b9bdbc" {...L} /><path d="M-22 22l4 74M-8 25l2 76M8 25l-2 76M22 22l-4 74" stroke="#7d8382" strokeWidth={3} />
      <g transform={`rotate(${-lid} 38 4)`}><path d="M-42 5Q0-16 42 5Q0 15-42 5Z" fill="#cdd1d0" {...L} /><path d="M-9-7q9-10 18 0" fill="none" {...L} /></g>
    </g>
  </g>;
};
const Slash = ({f, a, x}: {f: number; a: number; x: number}) => f >= a && f < a + 6 ? <g opacity={1 - lin(f, a + 2, a + 6)}><path d={`M${x + 6} 455Q${x - 34} 515 ${x + 4} 578Q${x - 16} 515 ${x + 6} 455Z`} fill="#fff" {...L} strokeWidth={1.800} /><Spark x={x + 16} y={480} r={9} fill={GOLD} /><Spark x={x + 12} y={560} r={7} /></g> : null;
const Key = ({f}: {f: number}) => {
  if (f < 415 || f > 474) return null;
  const y = 500 + 240 * (1 - pop(f, 415, 7)) + 260 * ez(f, 467, 474), d = f >= 425 && f < 429 ? 7 : 0;
  return <g transform={`translate(262 ${y})`}><rect width={169} height={98} rx={13} fill="#b5afa2" {...L} strokeWidth={3} /><path d="M4 90L18 74M165 90L151 74" {...L} /><rect x={14} y={5 + d} width={141} height={72} rx={9} fill="#fffdf8" {...L} /><T x={84.500} y={53 + d} s={33} b a="middle">Ctrl+Z</T></g>;
};
const Stamp = ({f}: {f: number}) => {
  if (f < 442 || f > 474) return null;
  const k = mix(2, 1, ez(f, 442, 447));
  return <g transform={`translate(841 218) rotate(-9) scale(${k})`} opacity={lin(f, 441, 444) * (1 - lin(f, 466, 474)) * 0.9} stroke="#58a36c" fill="none"><rect x={-61} y={-28} width={122} height={56} rx={5} strokeWidth={4} /><rect x={-55} y={-22} width={110} height={44} rx={3} strokeWidth={1.600} /><text textAnchor="middle" y={11} fontFamily={BOLD} fontWeight={900} fontSize={30} fill="#58a36c" stroke="none">已修正</text></g>;
};
const Burst = ({f, a, x, y}: {f: number; a: number; x: number; y: number}) => f >= a && f < a + 10 ? <g>{Array.from({length: 12}, (_, i) => {const an = i * 0.5236, p = (f - a) / 10; return <path key={i} d={`M${x + Math.cos(an) * (14 + p * 22)} ${y + Math.sin(an) * (14 + p * 22)}l${Math.cos(an) * 12 * (1 - p)} ${Math.sin(an) * 12 * (1 - p)}`} {...L} />;})}<Spark x={x} y={y} r={14 * (1 - (f - a) / 10)} fill={GOLD} /></g> : null;
const Confetti = ({f}: {f: number}) => f < 780 ? null : <g>{Array.from({length: 42}, (_, i) => {
  const t = f - 780, r = (s: string) => random(`c${s}${i}`), vx = (r('x') - 0.66) * 19, vy = -3 - r('y') * 7, d = Math.min(t, 16), x = 1152 + vx * d + Math.sin(t / 9 + i) * 7, y = 35 + vy * d * 0.5 + 0.12 * d * d + Math.max(0, t - 8) * (1.6 + r('f') * 3.2);
  return y < 720 && <rect key={i} x={-4} y={-2.500} width={8} height={5} fill={['#d9574a', GOLD, TEAL, '#8278d0', '#58a36c'][i % 5]} stroke={INK} strokeWidth={0.900} transform={`translate(${x} ${y}) rotate(${t * (r('r') * 16 - 8) + i * 40}) scale(1 ${0.3 + 0.7 * Math.abs(Math.sin(t / 5 + i))})`} />;
})}</g>;

/* ---------- opening terminal & closing note ---------- */
const CODE: [string, string][][] = [[['const ', '#5b62c9'], ['剪辑软件', TEAL], [' = ', INK], ['小克', '#d0523f'], ['.写代码()', INK]], [['剪辑软件', TEAL], ['.画出(', INK], ['时间轴, 预览, 面板', '#cf9a22'], [')', INK]], [['小克', '#d0523f'], ['.钻进去()', INK]]];
const Terminal = ({f}: {f: number}) => {
  if (f > 30) return null;
  const e = ez(f, 16, 27), chars = Math.floor(lin(f, 0, 17) * 49);
  let n = 0;
  return <g transform={`translate(${mix(640, 110, e)} ${mix(347, 34, e) + (f >= 18 ? -50 * Math.sin(lin(f, 18, 28) * Math.PI) : 0)}) scale(${mix(pop(f + 5, 0, 6), 0.2, e)}) rotate(${-7 * Math.sin(e * Math.PI)})`} opacity={1 - lin(f, 27, 30)}>
    {f > 19 && [-60, -20, 30, 60].map((d) => <path key={d} d={`M${140 + d} ${118 + Math.abs(d) / 3}l${70 + d / 2} 70`} {...L} strokeWidth={5} />)}
    <rect x={-324} y={-94} width={654} height={200} rx={10} fill={INK} opacity={0.1} /><rect x={-327} y={-99} width={654} height={198} rx={10} fill="#fffdf8" {...L} strokeWidth={2.800} /><path d="M-326-62V-89Q-326-98-317-98H317Q326-98 326-89V-62Z" fill="#ebe6da" /><path d="M-327-62H327" stroke="#c9c2b3" strokeWidth={1.500} />
    {['#d9574a', GOLD, '#58a36c'].map((c, i) => <circle key={c} cx={-304 + i * 16} cy={-80} r={5} fill={c} {...L} strokeWidth={1.500} />)}<T x={0} y={-75} s={16} a="middle" c="#6f675f">小克.js — 终端</T>
    {CODE.map((ln, i) => {
      const y = -17 + i * 48; let last = false;
      const spans = ln.map(([s, c], j) => {const vis = s.slice(0, Math.max(0, chars - n)); const before = n; n += s.length; if (chars >= before && chars < n) last = true; return <tspan key={j} fill={c}>{vis}</tspan>;});
      if (i === 2 && chars >= n) last = true;
      return <g key={i}><T x={-300} y={y} s={17} c="#aaa294">{i + 1}</T><text x={-264} y={y} fontFamily={HAND} fontSize={28} xmlSpace="preserve">{spans}{last && <tspan fill="#c9583f">▌</tspan>}</text></g>;
    })}
  </g>;
};
const Write = ({f, a, b, x, y, s, text, w}: {f: number; a: number; b: number; x: number; y: number; s: number; text: string; w: number}) => {
  const p = lin(f, a, b), id = `w${a}`;
  return p > 0 ? <g><clipPath id={id}><rect x={x - 5} y={y - s * 1.200} width={(w + 10) * p} height={s * 1.800} /></clipPath><g clipPath={`url(#${id})`}><T x={x} y={y} s={s}>{text}</T></g></g> : null;
};
const Note = ({f}: {f: number}) => {
  const p = pop(f, 799, 11); if (p <= 0) return null;
  return <g transform={`translate(${mix(-420, 44, p)} 166) rotate(${mix(-9, -1.300, clamp01(p))} 180 160)`}>
    <rect x={5} y={6} width={361} height={322} rx={5} fill={INK} opacity={0.13} /><rect width={361} height={322} rx={5} fill="#fffdf8" {...L} strokeWidth={2.800} />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M24 ${96 + i * 47}H338`} stroke="#e8e2d4" strokeWidth={1.500} strokeDasharray="60 9" />)}
    <rect x={132} y={-9} width={96} height={20} fill={GOLD} opacity={0.72} transform="rotate(1 180 0)" />
    <Write f={f} a={813} b={829} x={28} y={82} s={38} w={185} text="30 秒剪完," />
    <Write f={f} a={840} b={865} x={26} y={200} s={96} w={312} text="Opus 5.5" />
    <path d="M22 221Q120 208 200 213T332 217" fill="none" stroke="#c9583f" strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ez(f, 856, 869)} opacity={f > 856 ? 1 : 0} />
    <Write f={f} a={871} b={886} x={132} y={286} s={35} w={180} text="— 小克 收工" />{f > 885 && <Spark x={328} y={274} r={13 * pop(f, 885, 7)} fill={GOLD} />}
  </g>;
};

/* ---------- assembly ---------- */
const World = ({f}: {f: number}) => {
  const c = camera(f), shake = f >= 770 && f < 778 ? Math.sin(f * 3) * (778 - f) * 0.9 : 0, crab = crabPos(f), dim = 0.74 * ez(f, 801, 812);
  return <g transform={`translate(${c.ox + shake} ${c.oy + shake * 0.6}) scale(${c.z})`}>
    <Editor f={f} />
    {f < 799 && <Phone f={f} />}
    <Trash f={f} /><Key f={f} />
    <Slash f={f} a={195} x={tx(4.2)} /><Slash f={f} a={207} x={tx(6)} />
    {dim > 0 && <rect x={-20} y={-20} width={1320} height={760} fill={PAPER} opacity={dim} />}
    {f >= 799 && <Phone f={f} />}
    {f >= 364 && f < 373 && <g transform={`translate(${keys(f, [[364, 40, 106], [367, 100, 160], [369, 190, 290], [372, 440, 430]], 1, false)} ${keys(f, [[364, 0, 106], [367, 0, 160], [369, 0, 290], [372, 0, 430]], 2, false)}) rotate(${lin(f, 366, 370) * 5}) scale(${1 - 0.25 * lin(f, 368, 372)})`}><TextCard i={0} x={0} y={0} /></g>}
    <CrabRig f={f} /><Flying f={f} /><Balls f={f} /><Note f={f} />
    <Bubble f={f} a={61} b={87} x={205} y={404} text="开工！" /><Bubble f={f} a={181} b={198} x={tx(5.1)} y={492} s={18} text="这段在发呆 zzz" /><Bubble f={f} a={230} b={240} x={515} y={592} s={17} text="拜拜~" /><Bubble f={f} a={240} b={254} x={205} y={402} text="清爽！" />
    <Bubble f={f} a={533} b={551} x={549} y={402} s={20} text="……太亮了" /><Bubble f={f} a={593} b={605} x={crab.x} y={crab.y - 84} text="稳了" /><Bubble f={f} a={751} b={769} x={932} y={398} text="···" />
    <Sticker f={f} a={195} b={229} text="唰!" x={tx(4.2) + 40} y={392} s={37} c="#f0a9bd" /><Sticker f={f} a={207} b={234} text="唰!" x={tx(6) + 40} y={394} s={33} c="#f0a9bd" rot={6} />
    <Sticker f={f} a={225} b={249} text="哐当!" x={580} y={670} s={34} c={GOLD} /><Sticker f={f} a={290} b={317} text="空心入网!" x={350} y={325} s={33} c="#4fb3a4" />
    <Sticker f={f} a={412} b={428} text="?" x={crab.x + 10} y={crab.y - 108} s={36} c={GOLD} rot={6} /><Sticker f={f} a={424} b={453} text="撤销!" x={362} y={362} s={38} c="#4fb3a4" />
    <Sticker f={f} a={512} b={552} text="饱和度:拉满" x={872} y={92} s={50} c="#e8468f" rot={-3} from={1.35} /><Sticker f={f} a={653} b={681} text="卡点!" x={225} y={420} s={33} c="#4fb3a4" />
    <Sticker f={f} a={770} b={799} text="BONK!" x={885} y={318} s={56} c={GOLD} from={1.8} /><Sticker f={f} a={781} b={811} text="叮!" x={935} y={118} s={42} c="#5fb56f" />
    <Sticker f={f} a={854} b={910} text="拿捏了!" x={576} y={288} s={48} c={GOLD} from={1.6} />
    <Burst f={f} a={497} x={1169} y={156} /><Burst f={f} a={780} x={1152} y={36} /><Stamp f={f} /><Confetti f={f} />
  </g>;
};
const glitchBands = (f: number) => {let y = 0; const out: {y: number; h: number; dx: number}[] = []; for (let i = 0; y < 720; i++) {const h = 24 + random(`gh${f}${i}`) * 120; out.push({y, h, dx: random(`gd${f}${i}`) > 0.4 ? (random(`ge${f}${i}`) - 0.5) * 260 : 0}); y += h;} return out;};
export const EditingMotion = () => {
  const f = useCurrentFrame(); useFonts();
  const sat = ez(f, 508, 514) * (1 - ez(f, 550, 552)), dark = f >= 551 && f < 559 ? 0.62 * (1 - lin(f, 554, 559)) : 0, white = f >= 779 && f < 789 ? 0.62 * (1 - lin(f, 781, 789)) : 0, glitch = f >= 347 && f < 353, seed = Math.floor(f / 5) % 5;
  return (
    <AbsoluteFill style={{backgroundColor: PAPER}}>
      <Audio src={staticFile('audio/soundtrack.wav')} />
      <svg width={1280} height={720} viewBox="0 0 1280 720" style={{filter: sat > 0 ? `saturate(${1 + 1.6 * sat}) contrast(${1 + 0.1 * sat})` : undefined}}>
        <Gradients />
        <defs>
          <filter id="boil" x="0" y="0" width="1280" height="720" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={2} seed={seed + 2} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={5} xChannelSelector="R" yChannelSelector="G" /></filter>
          <filter id="rgb" x="0" y="0" width="1280" height="720" filterUnits="userSpaceOnUse"><feColorMatrix in="SourceGraphic" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r" /><feOffset in="r" dx={-13} result="r2" /><feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="g" /><feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="b" /><feOffset in="b" dx={14} result="b2" /><feBlend in="r2" in2="g" mode="screen" result="rg" /><feBlend in="rg" in2="b2" mode="screen" /></filter>
        </defs>
        <g filter={glitch ? 'url(#rgb)' : 'url(#boil)'}>
          <rect width={1280} height={720} fill={PAPER} />
          {glitch ? glitchBands(f).map((b, i) => <g key={i}><clipPath id={`gb${i}`}><rect x={-200} y={b.y} width={1700} height={b.h} /></clipPath><g clipPath={`url(#gb${i})`}><g transform={`translate(${b.dx} 0)`}><World f={f} /></g></g></g>) : <World f={f} />}
          <Terminal f={f} />
        </g>
        {dark > 0 && <rect width={1280} height={720} fill="#1b1716" opacity={dark} />}{white > 0 && <rect width={1280} height={720} fill="#fff" opacity={white} />}
      </svg>
    </AbsoluteFill>
  );
};
