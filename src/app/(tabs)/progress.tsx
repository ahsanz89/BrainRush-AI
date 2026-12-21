import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText, Button, Card, Empty, ProgressBar, Row, Screen } from '../../ui';
import { StreakCalendar } from '../../ui/StreakCalendar';
import { Radar } from '../../ui/Radar';
import { accuracyOn, brainReport } from '../../engine/report';
import { useStore } from '../../state/store';
import { useTheme } from '../../theme/ThemeProvider';
import { levelForXp } from '../../engine/progress';
import { CATEGORIES, catById } from '../../data/categories';
import { lastDays, shortDay, todayISO } from '../../lib/date';
import { space } from '../../theme/tokens';

export default function Progress() {
  const { profile } = useStore();
  const { colors } = useTheme();
  const router = useRouter();
  const report = brainReport(profile);
  const weekNow = accuracyOn(profile, lastDays(7)), weekPrev = accuracyOn(profile, lastDays(14).slice(0, 7));
  const delta = weekNow !== null && weekPrev !== null ? Math.round((weekNow - weekPrev) * 100) : null;
  const weakest = report.weakest ? CATEGORIES.find((c) => c.id === report.weakest) : null;
  const strongest = report.strongest ? CATEGORIES.find((c) => c.id === report.strongest) : null;
  const days = lastDays(7);
  const vals = days.map((d) => profile.xpByDay[d] ?? 0);
  const max = Math.max(50, ...vals);
  const total = profile.counters.sessions;
  const stat = (label: string, v: string | number) => (
    <Card style={{ flex: 1, padding: space.md, alignItems: 'center' }}><AppText v="title">{v}</AppText><AppText v="caption" color={colors.muted}>{label}</AppText></Card>
  );
  const played = CATEGORIES.filter((c) => profile.categoryStats[c.id]?.total);
  return (
    <Screen>
      <AppText v="title" accessibilityRole="header">Progress</AppText>
      <Row style={{ alignItems: 'stretch' }}>{stat('Total XP', profile.xp)}{stat('Level', levelForXp(profile.xp))}{stat('Sessions', total)}</Row>
      <Row style={{ alignItems: 'stretch' }}>{stat('Current streak', profile.streak.current)}{stat('Best streak', profile.streak.best)}</Row>

      <StreakCalendar profile={profile} />
      <Button label={profile.reminders.enabled ? 'Daily reminder is on' : 'Remind me to practise'} icon="notifications-outline" variant="secondary" onPress={() => router.push('/notifications')} />

      <Card>
        <AppText v="heading">Brain report</AppText>
        {report.brainScore === null ? (
          <Empty icon="pulse-outline" title="Not enough data yet" body="Answer at least 5 questions in a category and your report will appear here." />
        ) : (
          <View style={{ gap: space.md, marginTop: space.md, alignItems: 'center' }}>
            <Radar scores={report.scores} />
            <Row style={{ alignItems: 'stretch', alignSelf: 'stretch' }}>
              <Card style={{ flex: 1, alignItems: 'center', padding: space.md }}><AppText v="title" color={colors.primary}>{report.brainScore}</AppText><AppText v="caption" color={colors.muted}>Brain score</AppText></Card>
              {delta !== null ? <Card style={{ flex: 1, alignItems: 'center', padding: space.md }}><AppText v="title" color={delta >= 0 ? colors.accent : colors.warn}>{delta >= 0 ? '+' : ''}{delta}%</AppText><AppText v="caption" color={colors.muted}>vs last week</AppText></Card> : null}
            </Row>
            {strongest ? <AppText color={colors.muted} style={{ alignSelf: 'stretch' }}>Strongest: <AppText v="label">{strongest.title}</AppText></AppText> : null}
            {weakest ? (<View style={{ alignSelf: 'stretch', gap: space.sm }}>
              <AppText color={colors.muted}>Needs most practice: <AppText v="label">{weakest.title}</AppText></AppText>
              <Button label={`Train ${weakest.title}`} icon="barbell-outline" onPress={() => router.push({ pathname: '/play', params: { category: weakest.id, mode: 'practice' } })} />
            </View>) : null}
            {report.untried.length > 0 ? <AppText v="caption" color={colors.muted} style={{ alignSelf: 'stretch' }}>{report.untried.length} categor{report.untried.length === 1 ? 'y' : 'ies'} not tried yet. Play them to complete your chart.</AppText> : null}
          </View>)}
      </Card>

      <Card>
        <AppText v="heading">XP this week</AppText>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 130, gap: space.sm, marginTop: space.md }} accessibilityLabel={`XP per day this week: ${vals.join(', ')}`}>
          {days.map((d, i) => (
            <View key={d} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
              <AppText v="caption" color={colors.muted}>{vals[i] || ''}</AppText>
              <View style={{ width: '100%', height: Math.max(4, (vals[i] / max) * 80), borderRadius: 8, backgroundColor: d === todayISO() ? colors.primary : colors.surface2, borderWidth: d === todayISO() ? 0 : 1, borderColor: colors.border }} />
              <AppText v="caption" color={colors.muted}>{shortDay(d)}</AppText>
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <AppText v="heading">By category</AppText>
        {played.length === 0 ? <Empty icon="analytics-outline" title="No data yet" body="Play a session to see how you do in each area." /> : (
          <View style={{ gap: space.md, marginTop: space.md }}>
            {played.map((c) => { const s = profile.categoryStats[c.id]; const a = s.correct / s.total; return (
              <View key={c.id} style={{ gap: 4 }}>
                <Row style={{ justifyContent: 'space-between' }}><AppText v="label">{c.title}</AppText><AppText v="caption" color={colors.muted}>{Math.round(a * 100)}% · {s.played} sessions</AppText></Row>
                <ProgressBar value={a} color={c.color} />
              </View>); })}
          </View>)}
      </Card>

      <Card>
        <AppText v="heading">History</AppText>
        {profile.history.length === 0 ? <Empty icon="time-outline" title="No history yet" body="Your latest sessions will appear here." /> : (
          <View style={{ gap: space.md, marginTop: space.md }}>
            {profile.history.slice(0, 15).map((h, i) => (
              <Row key={i} style={{ justifyContent: 'space-between' }}>
                <View style={{ flex: 1 }}><AppText v="label">{catById(h.category)?.title ?? (h.category === 'daily' ? 'Daily Challenge' : 'Mixed Workout')}</AppText><AppText v="caption" color={colors.muted}>{h.date} · {h.mode}</AppText></View>
                <AppText v="caption" color={colors.muted}>{h.correct}/{h.total}</AppText>
                <AppText v="label" color={colors.accent}>+{h.xp}</AppText>
              </Row>))}
          </View>)}
      </Card>
    </Screen>
  );
}
