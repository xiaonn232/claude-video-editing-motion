import {INK, RED} from './lib';
export type Eyes = 'open' | 'happy' | 'angry' | 'star' | 'big' | 'hurt' | 'dizzy' | 'blink';
type P = {x: number; y: number; scale?: number; rot?: number; sx?: number; sy?: number; eyes?: Eyes; pose?: 'side' | 'up' | 'wave' | 'none' | 'left' | 'right'; wave?: number; glasses?: 'on' | 'head' | null};
const ST = {stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round' as const};
/** (x, y) is the point between the feet. Body is 82×58, legs 18. */
export const Crab = ({x, y, scale = 1, rot = 0, sx = 1, sy = 1, eyes = 'open', pose = 'side', wave = 0, glasses}: P) => {
  const nub = (s: number) => <rect key={s} x={s < 0 ? -51 : 39} y={-53} width={12} height={15} rx={2} fill={RED} {...ST} />;
  const up = (s: number, k: number) => <g key={s} transform={`rotate(${s * (12 + Math.sin(wave / 3 + k) * 13)} ${s * 40} -46)`}><rect x={s * 47 - 5} y={-82} width={10} height={38} rx={5} fill={RED} {...ST} /><circle cx={s * 47} cy={-83} r={8} fill={RED} {...ST} /></g>;
  const E = {fill: 'none', stroke: INK, strokeWidth: 3.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const eye = (cx: number, s: number) => {
    switch (eyes) {
      case 'happy': return <path key={s} d={`M${cx - 6} -46q6-8 12 0`} {...E} />;
      case 'blink': return <path key={s} d={`M${cx - 6} -48h12`} {...E} />;
      case 'angry': return <path key={s} d={`M${cx - 6} ${-50 - s * 1.5}L${cx + 6} ${-50 + s * 1.5 * -1 + (s > 0 ? 0 : 3)}`} {...E} strokeWidth={4.4} />;
      case 'hurt': return <path key={s} d={s < 0 ? `M${cx - 5} -53l9 5-9 5` : `M${cx + 5} -53l-9 5 9 5`} {...E} />;
      case 'star': return <path key={s} d={`M${cx} -57l2.700 6 6 2.700-6 2.700-2.700 6-2.700-6-6-2.700 6-2.700Z`} fill="#ffd95a" stroke={INK} strokeWidth={1.4} />;
      case 'big': return <g key={s}><circle cx={cx} cy={-49} r={9} fill="#fff" {...ST} /><circle cx={cx} cy={-49} r={3} fill={INK} /></g>;
      case 'dizzy': return <g key={s}><circle cx={cx} cy={-48} r={7} {...E} strokeWidth={2} /><circle cx={cx} cy={-48} r={3} {...E} strokeWidth={2} /></g>;
      default: return <g key={s}><rect x={cx - 3.200} y={-55} width={6.400} height={12} rx={2.500} fill={INK} /><circle cx={cx + 1} cy={-52} r={1.500} fill="#fff" /></g>;
    }
  };
  const g = (gy: number) => <g transform={`translate(0 ${gy})`}><path d="M-32-4H32" stroke="#17120f" strokeWidth={4} /><path d="M-29-4h25l-4 13h-17ZM29-4h-25l4 13h17Z" fill="#17120f" stroke="#17120f" strokeWidth={2} strokeLinejoin="round" /><path d="M-22 0l7 5M11 0l7 5" stroke="#fff" strokeWidth={2.400} /></g>;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${rot}) scale(${sx} ${sy})`}>
      {pose === 'side' && [-1, 1].map(nub)}
      {pose === 'wave' && nub(-1)}{pose === 'left' && nub(1)}{pose === 'right' && nub(-1)}
      {pose === 'up' && [-1, 1].map((s, i) => up(s, i * 2))}{pose === 'wave' && up(1, 0)}
      {[-33, -17, 9, 25].map((lx) => <rect key={lx} x={lx} y={-20} width={8.500} height={20} fill="#b84d36" {...ST} />)}
      <rect x={-41} y={-76} width={82} height={58} rx={3} fill={RED} {...ST} strokeWidth={2.800} />
      <path d="M-37-72H36" stroke="#e2806a" strokeWidth={2.400} opacity={0.75} /><path d="M37-70V-23H-34" stroke="#a5412c" strokeWidth={3} fill="none" opacity={0.5} />
      {(eyes === 'happy' || eyes === 'star') && <><ellipse cx={-29} cy={-38} rx={6} ry={3.500} fill="#ee8f86" /><ellipse cx={29} cy={-38} rx={6} ry={3.500} fill="#ee8f86" /></>}
      {glasses !== 'on' && [[-15, -1], [15, 1]].map(([c, s]) => eye(c, s))}
      {glasses === 'on' && g(-52)}{glasses === 'head' && g(-79)}
    </g>
  );
};
/** Stretchy arm from the crab's shoulder to any world point */
export const Arm = ({x0, y0, x1, y1, bend = 0, ring}: {x0: number; y0: number; x1: number; y1: number; bend?: number; ring?: boolean}) => {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, mx = (x0 + x1) / 2 - (dy / l) * bend, my = (y0 + y1) / 2 + (dx / l) * bend, d = `M${x0} ${y0}Q${mx} ${my} ${x1} ${y1}`;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={INK} strokeWidth={13} /><path d={d} stroke={RED} strokeWidth={8.500} />
      {ring && <circle cx={x1} cy={y1} r={10} fill="#e8b93f" stroke={INK} strokeWidth={2} />}
      <circle cx={x1} cy={y1} r={6.500} fill={RED} stroke={INK} strokeWidth={2.200} />
    </g>
  );
};
