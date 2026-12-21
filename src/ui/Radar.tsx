import React from 'react';
import Svg, { Circle, Line, Polygon, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../theme/ThemeProvider';
import { catById } from '../data/categories';
import { CategoryScore } from '../engine/report';

/** Spider chart of accuracy per category. Unplayed categories sit at the centre. */
export function Radar({ scores, size = 280 }: { scores: CategoryScore[]; size?: number }) {
  const { colors } = useTheme();
  const c = size / 2, R = size / 2 - 38, n = scores.length;
  const pt = (i: number, k: number) => { const a = (-Math.PI / 2) + (i * 2 * Math.PI) / n; return [c + Math.cos(a) * R * k, c + Math.sin(a) * R * k] as const; };
  const ring = (k: number) => scores.map((_, i) => pt(i, k).join(',')).join(' ');
  const poly = scores.map((s, i) => pt(i, s.reliable ? Math.max(0.04, s.accuracy) : 0.04).join(',')).join(' ');
  const desc = scores.map((s) => `${catById(s.id)?.title}: ${s.reliable ? Math.round(s.accuracy * 100) + '%' : 'not enough data'}`).join('. ');
  return (
    <Svg width={size} height={size} accessibilityLabel={`Brain radar chart. ${desc}`} accessible>
      {[0.25, 0.5, 0.75, 1].map((k) => <Polygon key={k} points={ring(k)} fill="none" stroke={colors.border} strokeWidth={1} />)}
      {scores.map((_, i) => { const [x, y] = pt(i, 1); return <Line key={i} x1={c} y1={c} x2={x} y2={y} stroke={colors.border} strokeWidth={1} />; })}
      <Polygon points={poly} fill={colors.primary + '55'} stroke={colors.primary} strokeWidth={2.5} />
      {scores.map((s, i) => { const [x, y] = pt(i, s.reliable ? Math.max(0.04, s.accuracy) : 0.04); return <Circle key={s.id} cx={x} cy={y} r={4} fill={catById(s.id)?.color ?? colors.primary} />; })}
      {scores.map((s, i) => { const [x, y] = pt(i, 1.2); return <SvgText key={s.id} x={x} y={y + 4} fontSize={11} fontWeight="600" fill={colors.muted} textAnchor="middle">{(catById(s.id)?.title ?? s.id).split(' ')[0]}</SvgText>; })}
    </Svg>
  );
}
