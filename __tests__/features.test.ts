import { comboBonus, computeXp } from '../src/engine/progress';
import { ACHIEVEMENTS, applySession, newProfile } from '../src/engine/profile';
import { accuracyOn, brainReport, MIN_SAMPLE } from '../src/engine/report';
import { monthGrid, todayISO } from '../src/lib/date';

const base = { total: 8, correct: 8, hintsUsed: 0, durationMs: 60000, minPlausibleMsPerItem: 700, difficulty: 3, mode: 'quick' as const };

describe('combo bonus', () => {
  it('is 0 below 3 and grows 3 per answer, capped at 30', () => {
    expect([0, 1, 2].map(comboBonus)).toEqual([0, 0, 0]);
    expect(comboBonus(3)).toBe(3); expect(comboBonus(8)).toBe(18); expect(comboBonus(50)).toBe(30);
  });
  it('adds XP and defaults to no bonus when maxCombo is absent', () => {
    const without = computeXp(base, 0), withCombo = computeXp({ ...base, maxCombo: 8 }, 0);
    expect(without.comboBonus).toBe(0);
    expect(withCombo.comboBonus).toBe(18);
    expect(withCombo.xp - without.xp).toBe(18);
  });
  it('cannot exceed the number of correct answers (cheat guard) and respects the daily cap', () => {
    expect(computeXp({ ...base, correct: 4, total: 8, maxCombo: 99 }, 0).comboBonus).toBe(comboBonus(4));
    expect(computeXp({ ...base, maxCombo: 8 }, 495).xp).toBe(5);
  });
  it('gives no combo bonus to flagged (too fast) sessions', () => {
    const r = computeXp({ ...base, durationMs: 100, maxCombo: 8 }, 0);
    expect(r).toEqual({ xp: 0, flagged: true, comboBonus: 0 });
  });
});

describe('combo achievements', () => {
  const sess = (maxCombo: number, correct = 10) => ({ category: 'logic' as const, mode: 'quick' as const, total: 10, correct, hintsUsed: 0, durationMs: 60000, difficulty: 3, maxCombo });
  it('tracks the best combo and unlocks thresholds', () => {
    const a = applySession(newProfile(), sess(5), '2026-12-21');
    expect(a.profile.counters.bestCombo).toBe(5);
    expect(a.newAchievements).toContain('combo_5');
    expect(a.newAchievements).not.toContain('combo_10');
    const b = applySession(a.profile, sess(10), '2026-12-22');
    expect(b.newAchievements).toContain('combo_10');
    expect(applySession(b.profile, sess(2), '2026-12-23').profile.counters.bestCombo).toBe(10);
  });
  it('works for old saved profiles without bestCombo', () => {
    const old = newProfile(); delete (old.counters as { bestCombo?: number }).bestCombo;
    expect(() => applySession(old, sess(4), '2026-12-21')).not.toThrow();
    expect(ACHIEVEMENTS.find((x) => x.id === 'combo_5')!.test(old)).toBe(false);
  });
});

describe('brain report', () => {
  it('is empty until a category has enough answers', () => {
    const p = newProfile(); p.categoryStats.logic = { played: 1, correct: 3, total: MIN_SAMPLE - 1 };
    const r = brainReport(p);
    expect(r.brainScore).toBeNull(); expect(r.weakest).toBeNull(); expect(r.untried).toContain('math');
  });
  it('finds strongest and weakest and averages accuracy', () => {
    const p = newProfile();
    p.categoryStats.logic = { played: 2, correct: 9, total: 10 };
    p.categoryStats.math = { played: 2, correct: 5, total: 10 };
    p.categoryStats.word = { played: 1, correct: 1, total: 2 }; // too few: ignored
    const r = brainReport(p);
    expect(r.strongest).toBe('logic'); expect(r.weakest).toBe('math'); expect(r.brainScore).toBe(70);
  });
  it('does not name a weakest area from a single category', () => {
    const p = newProfile(); p.categoryStats.logic = { played: 2, correct: 9, total: 10 };
    const r = brainReport(p); expect(r.brainScore).toBe(90); expect(r.weakest).toBeNull();
  });
  it('compares accuracy over a window', () => {
    const p = newProfile();
    p.history = [{ date: '2026-12-20', category: 'logic', mode: 'quick', total: 10, correct: 5, xp: 1, percent: 50 }, { date: '2026-12-01', category: 'logic', mode: 'quick', total: 10, correct: 10, xp: 1, percent: 100 }];
    expect(accuracyOn(p, ['2026-12-20', '2026-12-21'])).toBe(0.5);
    expect(accuracyOn(p, ['2026-11-01'])).toBeNull();
  });
});

describe('month grid', () => {
  it('pads to whole Monday-first weeks and lists every day once', () => {
    const g = monthGrid(2026, 11); // December 2026 starts on a Tuesday
    expect(g.length % 7).toBe(0);
    expect(g[0]).toBeNull(); expect(g[1]).toBe('2026-12-01');
    expect(g.filter(Boolean).length).toBe(31); expect(g.filter(Boolean).pop()).toBe('2026-12-31');
  });
  it('handles a month starting on Monday and leap February', () => {
    expect(monthGrid(2026, 5)[0]).toBe('2026-06-01'); // June 2026 starts on Monday
    expect(monthGrid(2028, 1).filter(Boolean).length).toBe(29);
  });
  it('todayISO matches grid format', () => { expect(monthGrid(2026, 0).includes(todayISO(new Date(2026, 0, 15)))).toBe(true); });
});
