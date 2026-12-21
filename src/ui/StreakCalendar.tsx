import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppText, Card, Row } from './index';
import { Profile } from '../engine/profile';
import { MONTH_NAMES, monthGrid, todayISO } from '../lib/date';
import { useTheme } from '../theme/ThemeProvider';
import { radius, space } from '../theme/tokens';

/** Month grid: filled = practised, ring = daily goal reached, outlined = today. */
export function StreakCalendar({ profile }: { profile: Profile }) {
  const { colors } = useTheme();
  const now = new Date();
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const today = todayISO();
  const cells = monthGrid(ym.y, ym.m);
  const shift = (d: number) => setYm((c) => { const x = new Date(c.y, c.m + d, 1); return { y: x.getFullYear(), m: x.getMonth() }; });
  const isCurrent = ym.y === now.getFullYear() && ym.m === now.getMonth();
  const practised = cells.filter((d) => d && (profile.sessionsByDay[d] ?? 0) > 0).length;
  const arrow = (name: 'chevron-back' | 'chevron-forward', label: string, d: number, disabled = false) => (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={() => shift(d)} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.3 : 1 }}>
      <Ionicons name={name} size={22} color={colors.text} />
    </Pressable>);
  return (
    <Card>
      <Row style={{ justifyContent: 'space-between' }}>
        {arrow('chevron-back', 'Previous month', -1)}
        <View style={{ alignItems: 'center' }}>
          <AppText v="heading" accessibilityRole="header">{MONTH_NAMES[ym.m]} {ym.y}</AppText>
          <AppText v="caption" color={colors.muted}>{practised} day{practised === 1 ? '' : 's'} practised</AppText>
        </View>
        {arrow('chevron-forward', 'Next month', 1, isCurrent)}
      </Row>
      <View style={{ flexDirection: 'row', marginTop: space.md }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <View key={i} style={{ width: `${100 / 7}%`, alignItems: 'center' }}><AppText v="caption" color={colors.muted}>{d}</AppText></View>)}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {cells.map((d, i) => {
          const n = d ? profile.sessionsByDay[d] ?? 0 : 0;
          const goal = n >= profile.dailyGoal;
          const isToday = d === today;
          const future = !!d && d > today;
          return (
            <View key={i} style={{ width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 3 }}>
              {d ? (
                <View accessible accessibilityLabel={`${d}${n ? `, ${n} session${n > 1 ? 's' : ''}${goal ? ', goal reached' : ''}` : ''}${isToday ? ', today' : ''}`}
                  style={{ width: 36, height: 36, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: n ? (goal ? colors.accent : colors.primary) : 'transparent', borderWidth: isToday ? 2 : 0, borderColor: colors.primary, opacity: future ? 0.35 : 1 }}>
                  <AppText v="caption" color={n ? (goal ? colors.onAccent : colors.onPrimary) : colors.text}>{+d.slice(8)}</AppText>
                </View>) : null}
            </View>);
        })}
      </View>
      <Row style={{ marginTop: space.sm, gap: space.lg }}>
        <Row style={{ gap: 6 }}><View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary }} /><AppText v="caption" color={colors.muted}>Practised</AppText></Row>
        <Row style={{ gap: 6 }}><View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: colors.accent }} /><AppText v="caption" color={colors.muted}>Goal reached</AppText></Row>
      </Row>
    </Card>
  );
}
