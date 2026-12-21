import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { AppText } from './index';
import { useTheme } from '../theme/ThemeProvider';
import { radius, space } from '../theme/tokens';

/** Pill that pops in whenever the combo grows. Hidden below 2. */
export function ComboChip({ combo }: { combo: number }) {
  const { colors } = useTheme();
  const reduce = useReducedMotion();
  const s = useSharedValue(1);
  useEffect(() => { if (combo >= 2 && !reduce) { s.value = 0.7; s.value = withSpring(1, { damping: 8, stiffness: 180 }); } }, [combo, reduce, s]);
  const st = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  if (combo < 2) return <View style={{ height: 32 }} />;
  const hot = combo >= 5;
  return (
    <Animated.View style={[{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'center', paddingHorizontal: space.md, height: 32, borderRadius: radius.pill, backgroundColor: hot ? colors.warn : colors.surface2 }, st]}
      accessibilityLabel={`Combo, ${combo} correct in a row`} accessibilityLiveRegion="polite">
      <Ionicons name="flame" size={18} color={hot ? colors.bg : colors.warn} />
      <AppText v="label" color={hot ? colors.bg : colors.text}>{combo} in a row</AppText>
    </Animated.View>
  );
}

/** Counts a number up from 0 over ~900 ms (instantly with reduced motion). */
export function CountUp({ to, prefix = '', color }: { to: number; prefix?: string; color?: string }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? to : 0);
  useEffect(() => {
    if (reduce || to === 0) return;
    const t0 = Date.now(), dur = 900;
    const id = setInterval(() => {
      const k = Math.min(1, (Date.now() - t0) / dur);
      setN(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k >= 1) clearInterval(id);
    }, 33);
    return () => clearInterval(id);
  }, [to, reduce]);
  return <AppText v="title" color={color} accessibilityLabel={`${prefix}${to}`}>{prefix}{reduce ? to : n}</AppText>;
}

const CONFETTI_COLORS = ['#8B6DFF', '#2EE6A6', '#FFB020', '#FF7AB6', '#34C3FF', '#FF5C7A'];
function Piece({ i, w, h }: { i: number; w: number; h: number }) {
  const y = useSharedValue(-20), r = useSharedValue(0);
  const x0 = useMemo(() => ((i * 53) % 100) / 100 * w, [i, w]);
  const drift = useMemo(() => (((i * 37) % 60) - 30), [i]);
  useEffect(() => {
    y.value = withDelay((i % 8) * 90, withTiming(h, { duration: 1800 + (i % 5) * 220, easing: Easing.in(Easing.quad) }));
    r.value = withRepeat(withTiming(360, { duration: 700 + (i % 4) * 150 }), -1);
  }, [i, h, y, r]);
  const st = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }, { translateX: drift * (y.value / h) }, { rotate: `${r.value}deg` }] }));
  return <Animated.View style={[{ position: 'absolute', left: x0, top: 0, width: 9, height: 14, borderRadius: 2, backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length] }, st]} />;
}
/** Decorative confetti overlay; ignores touches and is skipped with reduced motion. */
export function Confetti({ show, width, height = 520 }: { show: boolean; width: number; height?: number }) {
  const reduce = useReducedMotion();
  if (!show || reduce) return null;
  return <View pointerEvents="none" importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', top: 0, left: 0, right: 0, height, overflow: 'hidden' }}>
    {Array.from({ length: 36 }, (_, i) => <Piece key={i} i={i} w={width - 12} h={height} />)}
  </View>;
}

/** Gentle flame pulse for the streak. */
export function PulseIcon({ name, color, size = 28 }: { name: React.ComponentProps<typeof Ionicons>['name']; color: string; size?: number }) {
  const reduce = useReducedMotion();
  const s = useSharedValue(1);
  useEffect(() => { if (!reduce) s.value = withRepeat(withSequence(withTiming(1.18, { duration: 650 }), withTiming(1, { duration: 650 })), -1); }, [reduce, s]);
  const st = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return <Animated.View style={st}><Ionicons name={name} size={size} color={color} /></Animated.View>;
}
