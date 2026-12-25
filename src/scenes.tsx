import {random} from 'remotion';
import {Crab} from './Crab';
import {BOLD} from './fonts';
import {INK} from './lib';

export type SceneName = 'night' | 'ramen' | 'dog' | 'dance' | 'blur';
/** Every clip is drawn in a 180×290 box; `t` is a frame counter. */
const S = {stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
export const Spark = ({x, y, r = 5, fill = '#fff', o = 1}: {x: number; y: number; r?: number; fill?: string; o?: number}) => (
  <path opacity={o} d={`M${x} ${y - r}Q${x + r * 0.15} ${y - r * 0.15} ${x + r} ${y}Q${x + r * 0.15} ${y + r * 0.15} ${x} ${y + r}Q${x - r * 0.15} ${y + r * 0.15} ${x - r} ${y}Q${x - r * 0.15} ${y - r * 0.15} ${x} ${y - r}Z`} fill={fill} stroke={INK} strokeWidth={0.7} />
);
export const Heart = ({x, y, s = 1, o = 1}: {x: number; y: number; s?: number; o?: number}) => (
  <path opacity={o} transform={`translate(${x} ${y}) scale(${s})`} d="M0 8C-14-2-9-11-3-9Q0-8 0-5Q0-8 3-9C9-11 14-2 0 8Z" fill="#e8729a" stroke={INK} strokeWidth={1.8} />
);

const Night = ({t, mini}: {t: number; mini?: boolean}) => {
  const b = (i: number, back: boolean) => {
    const w = back ? 27 : 24, x = i * w - 8, h = (back ? 112 : 88) + random(`h${back}${i}`) * 48;
    return (
      <g key={`${back}${i}`}>
        <rect x={x} y={290 - h} width={w} height={h} fill={back ? '#35397c' : '#1f2452'} stroke="#151737" strokeWidth={1.6} />
        {!back && Array.from({length: Math.floor(h / 12)}, (_, r) => [0, 1, 2].map((c) =>
          random(`w${i}${r}${c}`) > 0.52 ? <rect key={`${r}${c}`} x={x + 4 + c * 6.3} y={296 - h + r * 12} width={3.8} height={5.5} fill="#f7cf57" opacity={random(`f${i}${r}${c}${Math.floor(t / 14)}`) > 0.1 ? 1 : 0.35} /> : null))}
      </g>
    );
  };
  const s = (t % 55) / 14;
  return (
    <g>
      <rect width={180} height={290} fill="url(#gNight)" />
      {!mini && Array.from({length: 30}, (_, i) => <circle key={i} cx={random(`sx${i}`) * 180} cy={random(`sy${i}`) * 150} r={0.6 + random(`r${i}`)} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(t / 12 + i))} />)}
      <Spark x={46} y={96} r={5} /><Spark x={116} y={140} r={6} />
      {s < 1 && <path d={`M${20 + s * 50} ${40 + s * 26}l-20-11`} stroke="#fff" strokeWidth={2} strokeLinecap="round" />}
      <circle cx={124} cy={74} r={44} fill="#f7cf57" opacity={0.16} /><circle cx={124} cy={74} r={31} fill="#f7cf57" opacity={0.16} />
      <path d="M118 52A24 24 0 1 0 146 88A22 22 0 0 1 118 52Z" fill="#f5c94c" {...S} strokeWidth={1.8} />
      {Array.from({length: 8}, (_, i) => b(i, true))}{Array.from({length: 9}, (_, i) => b(i, false))}
    </g>
  );
};

const Ramen = ({t}: {t: number; mini?: boolean}) => {
  const lift = Math.sin(t / 9) * 5;
  return (
    <g>
      <rect width={180} height={290} fill="url(#gRamen)" />
      <rect y={205} width={180} height={85} fill="#dc9f5c" /><path d="M0 205H180M0 232H180M20 256H150" stroke="#a8703a" strokeWidth={1.6} fill="none" />
      <rect y={-2} width={180} height={42} fill="#2f479b" {...S} /><path d="M60 0V38M120 0V38" stroke="#1c2c66" strokeWidth={2} />
      <circle cx={26} cy={20} r={5} fill="#fff" /><circle cx={154} cy={20} r={5} fill="#fff" />
      <text x={90} y={30} textAnchor="middle" fontFamily={BOLD} fontWeight={900} fontSize={25} letterSpacing={9} fill="#fff">拉面</text>
      {[0, 1, 2].map((i) => <path key={i} d={`M${58 + i * 20} ${116 - ((t * 0.7 + i * 14) % 26)}q-9-9 0-18t0-18`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.65 * (1 - ((t * 0.7 + i * 14) % 26) / 26)} />)}
      <ellipse cx={90} cy={160} rx={70} ry={20} fill="#c98a35" {...S} />
      <path d="M36 160q12-10 24 0t24 0 24 0 24 0M42 167q12-9 24 0t24 0 24 0 22-3" stroke="#f3dc8c" strokeWidth={4} fill="none" strokeLinecap="round" />
      <ellipse cx={58} cy={150} rx={15} ry={8.5} fill="#d46a5c" {...S} /><ellipse cx={58} cy={150} rx={8} ry={4} fill="#eba596" />
      <ellipse cx={46} cy={163} rx={12} ry={8} fill="#fff" {...S} /><circle cx={46} cy={163} r={4.6} fill="#f1a52c" />
      <rect x={108} y={128} width={22} height={27} rx={2} fill="#244a36" {...S} transform="rotate(8 118 140)" />
      <circle cx={128} cy={162} r={10} fill="#fff" {...S} /><path d="M128 162q3-4 5 0t-5 5-8-5 8-8" stroke="#e8729a" strokeWidth={2} fill="none" />
      <path d={`M80 160Q84 ${130 + lift} 88 ${108 + lift}M87 160Q89 ${130 + lift} 92 ${106 + lift}M94 160Q95 ${130 + lift} 96 ${104 + lift}M101 160Q99 ${130 + lift} 99 ${103 + lift}`} stroke="#c9a24a" strokeWidth={5.5} fill="none" />
      <path d={`M80 160Q84 ${130 + lift} 88 ${108 + lift}M87 160Q89 ${130 + lift} 92 ${106 + lift}M94 160Q95 ${130 + lift} 96 ${104 + lift}M101 160Q99 ${130 + lift} 99 ${103 + lift}`} stroke="#fbe9a8" strokeWidth={3.4} fill="none" />
      {[0, 9].map((d) => <g key={d}><path d={`M${82 + d} ${112 + lift + d * 0.4}L${172 + d} ${46 + lift + d}`} stroke={INK} strokeWidth={7} strokeLinecap="round" /><path d={`M${82 + d} ${112 + lift + d * 0.4}L${172 + d} ${46 + lift + d}`} stroke="#8a4b2c" strokeWidth={3.6} strokeLinecap="round" /></g>)}
      <path d="M20 160A70 20 0 0 0 160 160Q157 207 118 222H62Q23 207 20 160Z" fill="#fdf8ee" {...S} strokeWidth={2.6} />
      <path d="M22 174Q90 204 158 174L155 188Q90 218 26 188Z" fill="#d8473f" />
      <path d="M34 184l7 3v5l-5-2M52 190l8 2v6l-6-1M71 194l9 1v6l-7 0M92 195h9v6h-7M112 193l9-2 1 6-7 1M132 188l8-3 1 5-6 3" stroke="#fdf8ee" strokeWidth={2} fill="none" />
      <path d="M62 222h56l-4 9H66Z" fill="#fdf8ee" {...S} />
    </g>
  );
};

const Dog = ({t, happy}: {t: number; mini?: boolean; happy?: boolean}) => {
  const tilt = Math.sin(t / 11) * 5, blink = t % 40 < 5 || happy, O = '#db8a45';
  return (
    <g>
      <rect width={180} height={290} fill="#b5e6d8" />
      {Array.from({length: 40}, (_, i) => <circle key={i} cx={(i % 5) * 40 + (Math.floor(i / 5) % 2) * 20} cy={Math.floor(i / 5) * 36 + 12} r={2} fill="#fff" opacity={0.55} />)}
      <g transform={`rotate(${Math.sin(t / 3) * 14} 140 212)`}><path d="M138 226C176 216 172 172 148 180C134 186 146 200 152 194" fill={O} {...S} strokeWidth={2.4} /></g>
      <path d="M26 292V244Q28 206 64 200H116Q152 206 154 244V292Z" fill={O} {...S} strokeWidth={2.6} />
      <ellipse cx={90} cy={249} rx={33} ry={37} fill="#fffdf6" />
      <path d="M56 203Q90 222 124 203" stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" /><path d="M56 203Q90 222 124 203" stroke="#c23b3b" strokeWidth={6} fill="none" strokeLinecap="round" />
      <circle cx={92} cy={219} r={6} fill="#f1c343" {...S} />
      <g transform={`rotate(${tilt} 90 200)`}>
        <path d="M44 126L50 82L80 108ZM136 126L130 82L100 108Z" fill={O} {...S} strokeWidth={2.6} /><path d="M52 112L55 95L68 108ZM128 112L125 95L112 108Z" fill="#f4b6ae" />
        <path d="M90 100C130 100 146 128 144 160C142 194 116 206 90 206C64 206 38 194 36 160C34 128 50 100 90 100Z" fill={O} {...S} strokeWidth={2.6} />
        <path d="M40 172Q60 156 78 162Q90 150 102 162Q120 156 140 172Q132 204 90 204.500Q48 204 40 172Z" fill="#fffdf6" />
        <ellipse cx={68} cy={128} rx={7} ry={4.5} fill="#fffdf6" transform="rotate(-18 68 128)" /><ellipse cx={112} cy={128} rx={7} ry={4.5} fill="#fffdf6" transform="rotate(18 112 128)" />
        {blink ? <path d="M60 150q8-8 16 0M104 150q8-8 16 0" fill="none" {...S} strokeWidth={3} /> : <g><circle cx={68} cy={148} r={5.500} fill={INK} /><circle cx={112} cy={148} r={5.500} fill={INK} /><circle cx={70} cy={146} r={1.8} fill="#fff" /><circle cx={114} cy={146} r={1.8} fill="#fff" /></g>}
        <ellipse cx={52} cy={170} rx={9} ry={5.500} fill="#f6a5b0" /><ellipse cx={128} cy={170} rx={9} ry={5.500} fill="#f6a5b0" />
        <path d="M86 178q4 14 9 0Z" fill="#ef8296" {...S} strokeWidth={1.6} /><path d="M80 174q5 8 10 0q5 8 10 0" fill="none" {...S} /><ellipse cx={90} cy={167} rx={6} ry={4.2} fill={INK} />
      </g>
      {[0, 1].map((i) => {const p = ((t + i * 24) % 48) / 48; return <Heart key={i} x={i ? 132 : 46} y={100 - p * 40} s={0.7 + p * 0.5} o={1 - p * p} />;})}
    </g>
  );
};

const Dance = ({t, flash = 0}: {t: number; mini?: boolean; flash?: number}) => {
  const beat = Math.abs(Math.sin((t * Math.PI) / 15));
  const tiles = [];
  const col = ['#34437f', '#4f8ba6', '#6d57a0', '#2a3465', '#b98a5a', '#3b4f94'];
  for (let r = 0; r < 7; r++) for (let c = -7; c < 7; c++) {
    const y0 = 196 + (r * r + r) * 2.3, y1 = 196 + ((r + 1) ** 2 + r + 1) * 2.3, k0 = 9 + r * 3.6, k1 = 9 + (r + 1) * 3.6;
    tiles.push(<path key={`${r}${c}`} d={`M${90 + c * k0} ${y0}L${90 + (c + 1) * k0} ${y0}L${90 + (c + 1) * k1} ${y1}L${90 + c * k1} ${y1}Z`} fill={col[Math.floor(random(`t${r}${c}${Math.floor(t / 15)}`) * 6)]} stroke="#232a5a" strokeWidth={0.8} />);
  }
  return (
    <g>
      <rect width={180} height={290} fill="url(#gDance)" />
      {[-38, -14, 12, 36].map((a, i) => <path key={a} d="M90 50L72 215H108Z" fill="#fff" opacity={0.1 + 0.05 * beat} transform={`rotate(${a + Math.sin(t / 14 + i) * 7} 90 50)`} />)}
      {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={20 + i * 36} cy={86 + random(`b${i}`) * 90} r={6 + random(`q${i}`) * 5} fill={['#7fd6e8', '#ef9fd0', '#f6d27a', '#a9a0f2', '#7fd6e8'][i]} opacity={0.18 + 0.25 * Math.abs(Math.sin(t / 10 + i))} />)}
      <rect y={196} width={180} height={94} fill="#283269" />{tiles}
      <path d="M90 0V34" stroke={INK} strokeWidth={2.4} /><circle cx={90} cy={50} r={17} fill="#d9dcf3" {...S} />
      <path d="M74 45H106M74 54H106M83 35Q78 50 83 65M97 35Q102 50 97 65M90 33V67" stroke="#8d92bd" strokeWidth={1.2} fill="none" />
      <Crab x={90} y={226 - beat * 9} scale={0.92} rot={Math.sin((t * Math.PI) / 15) * 7} sy={0.9 + beat * 0.13} eyes={t % 60 > 44 ? 'star' : 'happy'} pose="up" wave={t} />
      {flash > 0 && Array.from({length: 9}, (_, i) => {const k = Math.floor(t / 7) + i, p = ((t + i * 5) % 14) / 14; return <Spark key={i} x={10 + random(`fx${k % 40}${i}`) * 160} y={30 + random(`fy${k % 40}${i}`) * 230} r={7 * Math.sin(p * Math.PI) * flash + 0.1} fill={i % 3 ? '#fff' : '#ffe07a'} />;})}
    </g>
  );
};

const Blur = ({t}: {t: number; mini?: boolean}) => (
  <g>
    <rect width={180} height={290} fill="#b3b0aa" />
    <g filter="url(#soft)"><ellipse cx={90} cy={175} rx={68} ry={38} fill="#dedbd5" /><ellipse cx={90} cy={156} rx={66} ry={17} fill="#8b8882" /><path d="M95 112L180 40" stroke="#75726d" strokeWidth={15} /><rect y={226} width={180} height={70} fill="#97948e" /></g>
    <path d="M24 78V58H44M136 58H156V78M156 208V228H136M44 228H24V208" stroke="#fff" strokeWidth={3.5} fill="none" />
    <circle cx={90} cy={112} r={14} stroke="#fff" opacity={0.45} strokeWidth={5} fill="none" /><path d="M90 98A14 14 0 0 1 104 112" stroke="#fff" strokeWidth={5} fill="none" transform={`rotate(${t * 14} 90 112)`} />
    <text x={90} y={158} textAnchor="middle" fontFamily={BOLD} fontWeight={700} fontSize={22} fill="#fff" stroke={INK} strokeWidth={3} paintOrder="stroke">对焦中{'.'.repeat(1 + (Math.floor(t / 8) % 3))}</text>
  </g>
);

export const Scene = ({name, t, mini, flash, happy}: {name: SceneName; t: number; mini?: boolean; flash?: number; happy?: boolean}) =>
  name === 'night' ? <Night t={t} mini={mini} /> : name === 'ramen' ? <Ramen t={t} /> : name === 'dog' ? <Dog t={t} happy={happy} /> : name === 'dance' ? <Dance t={t} flash={flash} /> : <Blur t={t} />;

/** Crops of the scenes for landscape thumbnails and timeline cells */
const CROP: Record<SceneName, [string, string]> = {
  night: ['0 64 180 112', '8 56 172 200'], ramen: ['0 92 180 106', '6 78 168 194'], dog: ['0 84 180 106', '12 74 160 185'], dance: ['0 118 180 112', '4 74 172 202'], blur: ['0 90 180 106', '0 60 180 208'],
};
export const Thumb = ({name, x, y, w, h, t, cell}: {name: SceneName; x: number; y: number; w: number; h: number; t: number; cell?: boolean}) => (
  <svg x={x} y={y} width={w} height={h} viewBox={CROP[name][cell ? 1 : 0]} preserveAspectRatio="xMidYMid slice"><Scene name={name} t={t} mini /></svg>
);
export const Gradients = () => (
  <defs>
    <linearGradient id="gNight" x2="0" y2="1"><stop stopColor="#262a6b" /><stop offset=".6" stopColor="#5a4a9d" /></linearGradient>
    <linearGradient id="gRamen" x2="0" y2="1"><stop stopColor="#f3cf79" /><stop offset=".7" stopColor="#fbe7b4" /></linearGradient>
    <linearGradient id="gDance" x2="0" y2="1"><stop stopColor="#54489c" /><stop offset=".68" stopColor="#c07cbd" /></linearGradient>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7" /></filter>
    <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><path d="M0 0V7" stroke="#47443f" strokeWidth="2" /></pattern>
  </defs>
);
