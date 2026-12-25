import type {ReactNode} from 'react';
import {random} from 'remotion';
import {BOLD, HAND} from './fonts';
import {CARD, clamp01, ez, GOLD, INK, isPlaying, lin, mix, playhead, pop, TEAL, tx} from './lib';
import {Scene, SceneName, Spark, Thumb} from './scenes';

const L = {stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
export const T = ({x, y, s = 14, c = INK, a = 'start', b, children, o = 1}: {x: number; y: number; s?: number; c?: string; a?: 'start' | 'middle' | 'end'; b?: boolean; children: ReactNode; o?: number}) => (
  <text x={x} y={y} fontSize={s} fill={c} textAnchor={a} opacity={o} fontFamily={b ? BOLD : HAND} fontWeight={b ? 700 : 400}>{children}</text>
);
/** Rounded panel whose outline is drawn on by a little pencil between frames a and b */
const Panel = ({f, a, b, x, y, w, h, r = 9}: {f: number; a: number; b: number; x: number; y: number; w: number; h: number; r?: number}) => {
  const p = lin(f, a, b);
  if (p <= 0) return null;
  const d = p * 2 * (w + h), q = d < w ? [x + d, y] : d < w + h ? [x + w, y + d - w] : d < 2 * w + h ? [x + w - (d - w - h), y + h] : [x, y + h - (d - 2 * w - h)];
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={r} fill={CARD} opacity={p} />
      <rect x={x} y={y} width={w} height={h} rx={r} fill="none" {...L} strokeWidth={2.8} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} strokeLinecap="butt" />
      {p < 1 && <path d={`M${q[0]} ${q[1]}l5-12 14-14 7 7-14 14Z`} fill={GOLD} {...L} strokeWidth={1.8} />}
    </g>
  );
};
const btn = (x: number, y: number, w: number, h: number, fill: string, key?: string) => <rect key={key} x={x} y={y} width={w} height={h} rx={6} fill={fill} {...L} />;

export const captionText = (f: number) => {
  const n = [383, 386, 390, 395, 401, 407].filter((k) => f >= k).length;
  if (f < 429) return '前方高能预瞥'.slice(0, n);
  return f < 434 ? '前方高能预' : '前方高能预警';
};
export const Sticker = ({text, x, y, s, c, f, a, b, rot = -5, from = 1.7}: {text: string; x: number; y: number; s: number; c: string; f: number; a: number; b: number; rot?: number; from?: number}) => {
  if (f < a || f > b) return null;
  const out = lin(f, b - 7, b), k = mix(from, 1, ez(f, a, a + 6)) * (1 - 0.55 * out), jig = Math.max(0, 1 - (f - a) / 12) * Math.sin(f * 2.4) * 4;
  return (
    <g transform={`translate(${x} ${y + out * 14}) rotate(${rot + jig}) scale(${k})`} opacity={lin(f, a - 1, a + 2) * (1 - out)} style={{filter: out > 0 ? `grayscale(${out})` : undefined}}
      fontFamily={BOLD} fontWeight={900} fontSize={s} textAnchor="middle" strokeLinejoin="round">
      <text x={s * 0.08} y={s * 0.45} stroke={INK} strokeWidth={s * 0.34} fill={INK}>{text}</text>
      <text y={s * 0.36} stroke={INK} strokeWidth={s * 0.26} fill={INK}>{text}</text>
      <text y={s * 0.36} fill={c}>{text}</text>
      {f - a > 3 && f - a < 18 && Array.from({length: 12}, (_, i) => {const an = (i / 12) * 6.283, w = text.length * s * 0.5 + 12, h = s * 0.85, g = 1 + (f - a - 3) * 0.02; return <path key={i} d={`M${Math.cos(an) * w * g} ${Math.sin(an) * h * g}l${Math.cos(an) * 11} ${Math.sin(an) * 11}`} stroke={INK} strokeWidth={2.4} strokeLinecap="round" />;})}
    </g>
  );
};

/* ---------- left panel ---------- */
const MEDIA: [SceneName, string, string][] = [['night', '夜景.mp4', '2.4s'], ['ramen', '拉面.mp4', '4.6s'], ['dog', '柴犬.mov', '2.4s'], ['dance', '小克蹦迪.mp4', '2.8s']];
const TRANS: [string, string][] = [['旋转', '#cfc9ef'], ['翻页', '#bfe8da'], ['故障', '#f3cfe0'], ['缩放', '#c4e2f3'], ['滑动', '#f7e6b4'], ['溶解', '#dcd8cc']];
export const TransIcon = ({i, x, y, s = 1}: {i: number; x: number; y: number; s?: number}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" {...L} strokeWidth={1.8}>
    {i === 0 && <><circle r={11} fill={TEAL} /><path d="M0 0q4-5 6 1t-7 6-8-7 9-8" stroke={INK} /><path d="M-13-10l6 2-2 6" /></>}
    {i === 1 && <><path d="M-6-11H11V9H-6Z" fill="#fff" /><path d="M-10-7H6V12H-10Z" fill="#fff" /><path d="M-7-2H3M-7 3H3M-7 7H0" /></>}
    {i === 2 && <path d="M-11-8H8V-3H12V4H8V9H-9V4H-13V-2H-11Z" fill="#9c93dc" />}
    {i === 3 && <><circle cx={-2} cy={-2} r={8.500} fill="#fff" /><path d="M-6-2h8M-2-6v8" /><path d="M4 4l8 8" strokeWidth={5} /><path d="M5 5l7 7" stroke="#d8574a" strokeWidth={2.500} /></>}
    {i === 4 && <><rect x={-3} y={-9} width={17} height={18} rx={2} fill={TEAL} /><path d="M3-4l5 4-5 4" stroke="#fff" /><path d="M-14-6h7M-14 0h7M-14 6h7" /></>}
    {i === 5 && <><rect x={-11} y={-11} width={15} height={15} fill="#8278d0" /><rect x={-3} y={-3} width={14} height={14} strokeDasharray="2 3" /></>}
  </g>
);
const LeftPanel = ({f}: {f: number}) => {
  const o = pop(f, 32, 6), tab = f < 257 ? 0 : f < 360 ? 1 : 2;
  const cell = (i: number) => ({x: i % 2 ? 157 : 40, y: 111 + Math.floor(i / 2) * 89});
  return (
    <g>
      <Panel f={f} a={28} b={34} x={27} y={67} w={253} h={313} />
      {o > 0 && <g opacity={clamp01(o)}>
        {['素材', '转场', '文字'].map((n, i) => <g key={n}>{btn(37 + i * 80, 75, 75, 26, i === tab ? GOLD : '#efebdf')}<T x={74.5 + i * 80} y={94} s={17} a="middle" c={i === tab ? INK : '#77706a'}>{n}</T></g>)}
        {tab === 0 && <>
          {MEDIA.map(([n, label, len], i) => {
            const {x, y} = cell(i), hot = (i === 1 && f > 74 && f < 90) || (i === 2 && f > 87 && f < 101) || (i === 3 && f > 101 && f < 114) || (i === 0 && f > 62 && f < 73);
            return <g key={n} transform={`translate(${x + 54} ${y + 32}) scale(${pop(f, 32 + i, 6)}) translate(${-x - 54} ${-y - 32})`}>
              {hot && <rect x={x - 5} y={y - 5} width={119} height={74} rx={9} fill={GOLD} opacity={0.75} />}
              <Thumb name={n} x={x} y={y} w={109} h={64} t={f} /><rect x={x} y={y} width={109} height={64} rx={5} fill="none" {...L} />
              <rect x={x + 75} y={y + 46} width={30} height={14} rx={3} fill={INK} opacity={0.75} /><T x={x + 90} y={y + 57.500} s={12} c="#fff" a="middle">{len}</T><T x={x + 54} y={y + 79} s={14} a="middle">{label}</T>
            </g>;
          })}
          {[0, 1].map((i) => <g key={i} opacity={0.6}><rect x={cell(i).x} y={292} width={109} height={60} rx={6} fill="none" stroke="#8d857a" strokeWidth={1.800} strokeDasharray="5 5" /><path d={`M${cell(i).x + 46} 322h17M${cell(i).x + 54.500} 313.500v17`} stroke="#8d857a" strokeWidth={2} /><T x={cell(i).x + 54} y={366} s={13} a="middle" c="#8d857a">导入素材</T></g>)}
        </>}
        {tab === 1 && TRANS.map(([n, c], i) => {
          const {x, y: y0} = cell(i), y = y0 - 4, k = ez(f, 257 + i, 263 + i), used = (i === 0 && f > 266 && f < 291) || (i === 1 && f > 304 && f < 324) || (i === 2 && f > 330 && f < 347);
          return <g key={n} transform={`translate(${x + 54} 0) scale(${k} 1) translate(${-x - 54} 0)`} opacity={used ? 0.32 : 1}>{btn(x, y, 109, 63, c)}<TransIcon i={i} x={x + 54} y={y + 32} s={1.25} /><T x={x + 54} y={y + 79} s={15} a="middle">{n}</T></g>;
        })}
        {tab === 2 && [0, 1, 2].map((i) => <TextCard key={i} i={i} x={40} y={106 + i * 92} k={ez(f, 360 + i, 365 + i)} />)}
      </g>}
    </g>
  );
};
export const TextCard = ({i, x, y, k = 1}: {i: number; x: number; y: number; k?: number}) => (
  <g transform={`translate(${x} ${y + 40}) scale(1 ${k}) translate(0 -40)`}>
    <rect width={218} height={82} rx={7} fill={['#fdf0c4', '#fbd9e6', '#2b2440'][i]} {...L} />
    <T x={9} y={17} s={12} c={i === 2 ? '#aaa0c4' : '#8d857a'}>{['花字', '气泡', '霓虹'][i]}</T>
    <g fontFamily={BOLD} fontWeight={900} fontSize={29} textAnchor="middle" strokeLinejoin="round">
      {i === 0 && <><text x={112} y={55} stroke={INK} strokeWidth={9} fill={INK}>前方高能</text><text x={110} y={52} fill={GOLD} stroke={INK} strokeWidth={5} paintOrder="stroke">前方高能</text></>}
      {i === 1 && <><rect x={42} y={21} width={136} height={42} rx={21} fill="#fff" stroke="#de7ba0" strokeWidth={2} /><text x={110} y={52} fontSize={27} fill="#e0668f">好耶～</text></>}
      {i === 2 && <><text x={110} y={53} fontSize={26} fill="none" stroke="#a478e8" strokeWidth={9} opacity={0.45}>霓虹 NEON</text><text x={110} y={53} fontSize={26} fill="#f4e8ff">霓虹 NEON</text></>}
    </g>
  </g>
);

/* ---------- right panel ---------- */
export const flashV = (f: number) => 0.7 * ez(f, 480, 497);
export const satV = (f: number) => (f < 508 ? 1 / 3 : f < 551 ? mix(1 / 3, 1, ez(f, 507, 514)) : mix(1, 0.367, ez(f, 551, 559)));
export const zoomV = (f: number) => 0.6 * ez(f, 564, 583);
const RightPanel = ({f}: {f: number}) => {
  const o = lin(f, 41, 45), max = f >= 512 && f < 552;
  const rows: [string, number, string][] = [['闪光', flashV(f), `${Math.round(flashV(f) * 100)}%`], ['饱和度', satV(f), max ? '爆表!!' : `${Math.round(satV(f) * 300)}%`], ['缩放冲击', zoomV(f), `${Math.round(zoomV(f) * 100)}%`], ['速度', 0.5, '1.0x']];
  return (
    <g>
      <Panel f={f} a={36} b={43} x={1000} y={67} w={253} h={313} />
      <g opacity={o}>
        <T x={1016} y={101} s={24}>调整</T><Spark x={1077} y={94} r={9} fill={GOLD} /><path d="M1016 113H1236" stroke="#bdb6a8" strokeWidth={1.500} />
        {rows.map(([n, v, val], i) => <g key={n}>
          <T x={1016} y={136 + i * 60} s={18}>{n}</T><T x={1237} y={136 + i * 60} s={max && i === 1 ? 21 : 17} a="end" c={max && i === 1 ? '#d3202b' : '#6f675f'}>{val}</T>
          <rect x={1020} y={153 + i * 60} width={213} height={7} rx={3.500} fill="#dcd7ca" {...L} strokeWidth={1.800} /><rect x={1020} y={153 + i * 60} width={213 * v} height={7} rx={3.500} fill={max && i === 1 ? '#d3202b' : TEAL} {...L} strokeWidth={1.800} />
          <circle cx={1020 + 213 * v} cy={156.500 + i * 60} r={9.500} fill="#fff" {...L} strokeWidth={2} /><circle cx={1020 + 213 * v} cy={156.500 + i * 60} r={1.600} fill="#999" />
        </g>)}
        {f > 510 && f < 575 && [0, 1, 2].map((i) => {const p = ((f + i * 6) % 18) / 18; return <circle key={i} cx={1232 + Math.sin(f / 4 + i) * 4} cy={204 - p * 34} r={5 + p * 7} fill="#8d857a" opacity={0.4 * (1 - p)} />;})}
      </g>
    </g>
  );
};

/* ---------- top bar ---------- */
const TopBar = ({f}: {f: number}) => {
  const o = lin(f, 23, 29), pct = f < 721 ? 0 : f < 744 ? 98 * (1 - (1 - lin(f, 721, 743)) ** 2.4) : 99, done = f >= 780, busy = f >= 719 && !done;
  const label = f < 744 ? `${Math.round(pct)}%` : f < 755 ? '99%' : f < 762 ? '99.9%' : f < 770 ? '99.99%' : '99.999%';
  const p2 = (n: number) => String(n).padStart(2, '0'), press = f > 712 && f < 719 ? 2 : 0;
  return (
    <g opacity={o}>
      <path d="M14 56H1266" {...L} fill="none" />
      {['#d9574a', '#e8b93f', '#58a36c'].map((c, i) => <circle key={c} cx={44 + i * 16} cy={34} r={5} fill={c} {...L} strokeWidth={1.500} />)}
      <rect x={95} y={30} width={24} height={15} fill="#d8574a" {...L} strokeWidth={1.800} /><path d="M95 29l23-8 2 6-23 7Z" fill={INK} /><path d="M101 27l4 4M109 24l4 4" stroke="#fff" strokeWidth={2} />
      <T x={129} y={40} s={22}>小克剪辑_最终版_打死不改(3).mp4</T>
      <rect x={565} y={17} width={150} height={34} rx={6} fill={INK} /><T x={640} y={41} s={22} c="#fff" a="middle">{`00:00:${p2(Math.floor(f / 30))}:${p2(f % 30)}`}</T><T x={734} y={39} s={13} c="#8d857a">· 已自动保存</T>
      {btn(991, 21, 62, 27, '#f0ecdf')}<T x={1022} y={41} s={17} a="middle">1080p</T>
      <g transform={`translate(0 ${press})`}>
        {btn(1063, 19, 178, 32, done ? '#5fb56f' : busy ? '#fff' : '#4fa99c')}
        {busy && <><rect x={1065} y={21} width={174 * (pct / 100)} height={28} rx={5} fill={GOLD} /><path d={Array.from({length: Math.floor((160 * pct) / 1400)}, (_, i) => `M${1072 + i * 14 + ((f / 2) % 14)} 48l8-26`).join('')} stroke="#f7d983" strokeWidth={4} opacity={0.6} /></>}
        <T x={1152} y={41} s={16} b a="middle" c={busy ? INK : '#fff'}>{done ? '完成 ✓' : busy ? `渲染中 ${label}` : '⇪ 导出'}</T>
      </g>
    </g>
  );
};

/* ---------- timeline ---------- */
type Clip = {n: SceneName; s: number; e: number; label?: string; a: number; edge: string};
const cutShift = (f: number) => 1.8 * ez(f, 234, 242);
const clipsAt = (f: number): Clip[] => {
  const d = cutShift(f), A = f >= 197, B = f >= 209, gone = f >= 214;
  const c: Clip[] = [{n: 'night', s: 0, e: 2.4, label: '夜景.mp4', a: 75, edge: INK}, {n: 'ramen', s: 2.4, e: A ? 4.17 : 4.2, label: '拉面.mp4', a: 91, edge: INK}];
  if (!gone) c.push({n: 'blur', s: A ? 4.24 : 4.2, e: B ? 5.95 : 6, a: 91, edge: A ? GOLD : INK});
  c.push({n: 'ramen', s: 6.02 - d, e: 7 - d, a: 91, edge: INK}, {n: 'dog', s: 7 - d, e: 9.4 - d, label: '柴犬.mov', a: 106, edge: INK}, {n: 'dance', s: 9.4 - d, e: 12.2 - d, label: '小克蹦迪.mp4', a: 122, edge: '#a63f6b'});
  return c;
};
export const ClipBox = ({n, x, w, f, label, edge = INK}: {n: SceneName; x: number; w: number; f: number; label?: string; edge?: string}) => {
  const k = Math.max(1, Math.round(w / 56)), cw = w / k;
  return (
    <g>
      {n === 'blur' ? <><rect x={x} y={484} width={w} height={66} fill="#8d8981" /><rect x={x} y={484} width={w} height={66} fill="url(#hatch)" opacity={0.6} /></> :
        Array.from({length: k}, (_, i) => <g key={i}><Thumb cell name={n} x={x + i * cw} y={484} w={cw} h={66} t={f + i * 9} />{i > 0 && <path d={`M${x + i * cw} 484V550`} stroke={INK} strokeWidth={1.200} opacity={0.6} />}</g>)}
      <rect x={x} y={484} width={w} height={66} rx={5} fill="none" {...L} stroke={edge} strokeWidth={3} />
      {label && <><rect x={x + 5} y={489} width={label.length * 8 + 6} height={16} rx={4} fill={CARD} {...L} strokeWidth={1.200} /><T x={x + 9} y={502} s={13}>{label}</T></>}
    </g>
  );
};
const Timeline = ({f}: {f: number}) => {
  const o = lin(f, 45, 50), ph = tx(playhead(f)), aw = 1055 * ez(f, 121, 137), capW = 180 * pop(f, 372, 7), beat = lin(f, 640, 646);
  return (
    <g>
      <Panel f={f} a={39} b={47} x={15} y={389} w={1252} h={315} />
      <g opacity={o}>
        <rect x={76} y={440} width={1186} height={36} fill="#efebe0" /><rect x={76} y={482} width={1186} height={70} fill="#efebe0" /><rect x={76} y={562} width={1186} height={42} fill="#efebe0" />
        <path d={`M76 431H1262${Array.from({length: 33}, (_, i) => `M${tx(i / 2)} 431v${i % 4 ? -5 : -12}`).join('')}`} stroke="#6f675f" strokeWidth={1.500} fill="none" />
        {Array.from({length: 9}, (_, i) => <T key={i} x={tx(i * 2)} y={412} s={15} a="middle" c="#6f675f">{`0:${String(i * 2).padStart(2, '0')}`}</T>)}
        {btn(25, 440, 42, 31, '#fbe9b5')}{btn(25, 481, 42, 69, '#bfe8da')}{btn(25, 560, 42, 42, '#d6d0f2')}
        <T x={46} y={461} s={17} b a="middle">T</T><path d="M40 507l14 9-14 9Z" fill={INK} /><path d="M43 589v-15l10-3v14" fill="none" {...L} /><ellipse cx={40} cy={589} rx={4} ry={3} fill={INK} /><ellipse cx={50} cy={586} rx={4} ry={3} fill={INK} />
        <path d="M34 680h9M150 680h9M154.500 675.500v9M54 680H142" stroke="#8d857a" strokeWidth={1.600} /><circle cx={82} cy={680} r={5} fill="#fff" stroke="#8d857a" strokeWidth={1.600} />
        <T x={1256} y={684} s={13} a="end" c="#a39b8e">{`片段 ${[75, 91, 106, 122].filter((k) => f >= k).length} · 总时长 0:${f < 238 ? '12.2' : '10.4'}`}</T>
        {clipsAt(f).filter((c) => f >= c.a).map((c, i) => {
          const land = f - c.a, sq = land < 7 ? 1 + 0.16 * Math.sin((land / 7) * Math.PI * 2) * (1 - land / 7) : 1, x = tx(c.s), w = tx(c.e) - x;
          return <g key={i} transform={`translate(${x + w / 2} 550) scale(${2 - sq} ${sq}) translate(${-x - w / 2} -550)`}><ClipBox n={c.n} x={x} w={w} f={f} label={c.label} edge={c.edge} /></g>;
        })}
        {f >= 372 && <g><rect x={452} y={446} width={Math.max(1, capW)} height={27} rx={5} fill={GOLD} {...L} /><T x={461} y={465} s={13} b c="#8a6512">T</T><T x={477} y={465} s={14} b>{captionText(f)}</T></g>}
        {aw > 2 && <g>
          <rect x={89} y={565} width={aw} height={37} rx={6} fill="#d9d4f4" {...L} />
          <path d={Array.from({length: 256}, (_, i) => {const x = 96 + i * 4.080, h = i < 34 ? 3 : (0.35 + 0.65 * random(`a${i}`)) * (i % 9 === 0 ? 14 : 10); return x < 89 + aw - 5 ? `M${x} ${586 - h}V${586 + h}` : '';}).join('')} stroke="#8f86d6" strokeWidth={1.900} />
          <rect x={94} y={568} width={78} height={13} rx={3} fill={CARD} opacity={0.9} /><T x={97} y={579} s={12}>♪ bgm_小克.wav</T>
          {f < 137 && <g transform={`translate(${89 + aw} 584) rotate(${f * 40})`}><circle r={17} fill="#b9b1ea" {...L} /><path d="M0 0q5-6 8 1t-9 8-10-9 12-10" fill="none" {...L} strokeWidth={1.800} /></g>}
        </g>}
        {f >= 291 && <Junction i={0} x={tx(2.4)} f={f} a={291} />}{f >= 324 && <Junction i={1} x={tx(5.2)} f={f} a={324} />}{f >= 347 && <Junction i={2} x={tx(7.6)} f={f} a={347} />}
        {Array.from({length: 33}, (_, i) => {const a = i < 13 ? 612 + i * 2 : 638 + (i - 13) * 0.5, k = pop(f, a, 6), hit = f > 655 && Math.abs(tx(i / 2) - ph) < 20 ? 1.35 : 1; return k > 0 && <path key={i} transform={`translate(${tx(i / 2)} 620) scale(${k * hit})`} d="M-7-6H7L0 7Z" fill={GOLD} {...L} strokeWidth={1.800} />;})}
        {beat > 0 && <g transform={`translate(1201 584) scale(${pop(f, 640, 7)})`}><rect x={-48} y={-17} width={96} height={34} rx={6} fill={GOLD} {...L} /><path d="M-35-6h13l-6.500 12Z" fill="#c9583f" {...L} strokeWidth={1.500} /><T x={12} y={7} s={19} b a="middle">卡点</T></g>}
        {f > 646 && f < 675 && <rect x={tx(mix(0, 11, lin(f, 646, 674))) - 30} y={478} width={60} height={78} fill="#ffe9a3" opacity={0.6} filter="url(#soft)" />}
        <path d={`M${ph} 410V627`} stroke="#d9414f" strokeWidth={2.500} /><path d={`M${ph - 9} 396h18v12l-9 9-9-9Z`} fill="#d9414f" {...L} strokeWidth={2} />
      </g>
    </g>
  );
};
const Junction = ({i, x, f, a}: {i: number; x: number; f: number; a: number}) => <g transform={`translate(${x} 517) scale(${pop(f, a, 8)})`}><circle r={13} fill="#fff" {...L} strokeWidth={2} /><TransIcon i={i} x={0} y={0} s={0.62} /></g>;

/* ---------- phone ---------- */
const finalScene = (f: number): SceneName => (f < 815 ? 'night' : f < 829 ? 'ramen' : f < 845 ? 'dog' : 'dance');
export const sceneAt = (f: number): SceneName => {
  if (f >= 800) return finalScene(f);
  const p = playhead(f);
  if (f >= 282 && f < 295) return 'night';
  if (f >= 295 && f < 330) return 'ramen';
  if (f >= 330 && f < 350) return 'dog';
  if (p < 2.4) return 'night';
  if (f < 215) return p < 4.2 ? 'ramen' : 'blur';
  return p < 5.2 ? 'ramen' : p < 7.6 ? 'dog' : 'dance';
};
export const Phone = ({f}: {f: number}) => {
  const z = ez(f, 798, 810), x = mix(543, 449, z), y = mix(67, 129, z), k = mix(1, 303 / 194, z), a = pop(f, 30, 8), bob = z > 0 && z < 1 ? Math.sin(z * Math.PI) * 5 : 0;
  if (a <= 0) return null;
  const n = sceneAt(f), t = f, flash = f > 480 ? flashV(f) / 0.7 : 0, spin = f >= 288 && f < 302 ? lin(f, 288, 302) : 0, curl = f >= 324 && f < 338 ? ez(f, 324, 338) : 0;
  const punch = zoomV(f) > 0.3 && f < 800 ? 1 + 0.05 * Math.max(0, 1 - (f % 15) / 6) : 1, c = mix(290, -30, curl), cap = captionText(f);
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) translate(97 148) rotate(${bob}) scale(${a}) translate(-97 -148)`}>
      <rect x={4} y={6} width={190} height={296} rx={24} fill={INK} opacity={0.12} />
      <path d="M-1 62v22M-1 94v34M195 78v44" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <rect x={0} y={0} width={194} height={296} rx={24} fill="#2a2523" stroke="#17120f" strokeWidth={2} />
      <clipPath id="screen"><rect x={8} y={8} width={178} height={280} rx={17} /></clipPath>
      <g clipPath="url(#screen)">
        {f < 75 ? <><rect width={194} height={296} fill="#1a1716" /><path d="M20 0H100L20 170Z" fill="#fff" opacity={0.035} /></> : (
          <g transform="translate(7 5)">
            <rect width={180} height={290} fill="#15142a" />
            <g transform={`translate(90 145) rotate(${spin ? 360 * ez(f, 288, 302) * 2 : 0}) scale(${spin ? 1 - 0.38 * Math.sin(spin * Math.PI) : punch}) translate(-90 -145)`}><Scene name={curl ? 'dog' : n} t={t} flash={flash} happy={f > 372 && f < 412} /></g>
            {spin > 0 && [60, 82, 104].map((r) => <circle key={r} cx={90} cy={145} r={r} fill="none" stroke="#fff" opacity={0.5 * Math.sin(spin * Math.PI)} strokeWidth={2.500} strokeDasharray={`${r} ${r * 1.700}`} transform={`rotate(${f * 40 + r} 90 145)`} />)}
            {curl > 0 && <><clipPath id="curl"><path d={`M-200-10H${c + 5}L${c - 172} 300H-200Z`} /></clipPath><g clipPath="url(#curl)"><Scene name="ramen" t={t} /></g><path d={`M${c + 5} -10L${c - 172} 300Q${c - 120} 210 ${c - 98} 150Q${c - 40} 70 ${c + 5} -10Z`} fill="#efe9da" {...L} /></>}
            {n === 'dog' && cap && f > 382 && <g fontFamily={BOLD} fontWeight={900} fontSize={24} textAnchor="start" strokeLinejoin="round">
              <text x={19} y={215} stroke={INK} strokeWidth={9} fill={INK}>{cap}</text><text x={18} y={213} fill={GOLD} stroke={INK} strokeWidth={5} paintOrder="stroke">{cap}</text>
              {f > 411 && f < 429 && <><path d="M139 224l4-4 4 4 4-4 4 4 4-4 4 4" stroke="#d9414f" strokeWidth={2.500} fill="none" /><ellipse cx={151} cy={204} rx={19} ry={18} fill="none" stroke="#d9414f" strokeWidth={2.500} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - lin(f, 414, 421)} /></>}
            </g>}
            {f >= 806 && <Social f={f} />}
          </g>
        )}
        <rect x={80} y={14} width={34} height={10} rx={5} fill="#17120f" />
      </g>
      <g opacity={(1 - z) * a} {...L} stroke="#5d554e" strokeWidth={2} fill="none"><circle cx={97} cy={310} r={9} />{isPlaying(f) ? <path d="M94 306v8M100 306v8" /> : <path d="M95 306l6 4-6 4Z" fill="#5d554e" strokeWidth={1} />}<path d="M71 306l-7 4 7 4ZM62 306v8M123 306l7 4-7 4ZM132 306v8" fill="#5d554e" strokeWidth={1.500} /></g>
    </g>
  );
};
const Social = ({f}: {f: number}) => (
  <g opacity={lin(f, 806, 812)} fontFamily={HAND} fill="#fff" textAnchor="middle" fontSize={11}>
    <circle cx={157} cy={52} r={12} fill="#d8574a" stroke="#fff" strokeWidth={1.500} /><path d="M153 48v6M161 48v6" stroke={INK} strokeWidth={2.500} strokeLinecap="round" /><circle cx={157} cy={65} r={4.500} fill="#e53b4c" /><path d="M155 65h4M157 63v4" stroke="#fff" />
    <path transform={`translate(157 88) scale(${1 + 0.15 * Math.max(0, 1 - (f % 15) / 6)})`} d="M0 8C-14-2-9-11-3-9Q0-8 0-5Q0-8 3-9C9-11 14-2 0 8Z" fill="#e53b6c" stroke={INK} /><text x={157} y={108}>{(10.2 * ez(f, 808, 862)).toFixed(1)}w</text>
    <rect x={148} y={117} width={18} height={12} rx={4} fill="#fff" stroke={INK} /><path d="M153 123h.1M157 123h.1M161 123h.1" stroke={INK} strokeWidth={2} strokeLinecap="round" /><text x={157} y={143}>{Math.round(2333 * ez(f, 808, 862))}</text>
    <path d="M149 164q1-9 9-9v-4l9 7-9 7v-4q-6 0-9 3Z" fill="#fff" stroke={INK} /><text x={157} y={180}>分享</text>
    <g textAnchor="start" stroke={INK} strokeWidth={2} paintOrder="stroke"><text x={13} y={251} fontSize={13}>@小克 · Opus 5.5</text><text x={13} y={267} fontSize={10.500}>#AI剪辑 #卡点 #code2video</text></g>
  </g>
);
export const Editor = ({f}: {f: number}) => (
  <g>
    <Panel f={f} a={16} b={29} x={13} y={8} w={1254} h={702} r={12} />
    <TopBar f={f} /><LeftPanel f={f} /><RightPanel f={f} /><Timeline f={f} />
  </g>
);
