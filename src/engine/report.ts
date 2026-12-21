import { Profile } from './profile';
import { CATEGORY_IDS, CategoryId } from './types';

/** Minimum answered questions in a category before its accuracy is trusted. */
export const MIN_SAMPLE = 5;

export interface CategoryScore { id: CategoryId; accuracy: number; answered: number; reliable: boolean }
export interface BrainReport {
  scores: CategoryScore[];
  brainScore: number | null; // 0..100, mean accuracy of reliable categories
  strongest: CategoryId | null;
  weakest: CategoryId | null;
  untried: CategoryId[];
}

export function brainReport(p: Profile): BrainReport {
  const scores: CategoryScore[] = CATEGORY_IDS.map((id) => {
    const s = p.categoryStats[id];
    const answered = s?.total ?? 0;
    return { id, accuracy: answered ? s!.correct / answered : 0, answered, reliable: answered >= MIN_SAMPLE };
  });
  const reliable = scores.filter((s) => s.reliable);
  const untried = scores.filter((s) => s.answered === 0).map((s) => s.id);
  if (reliable.length === 0) return { scores, brainScore: null, strongest: null, weakest: null, untried };
  const brainScore = Math.round((reliable.reduce((a, s) => a + s.accuracy, 0) / reliable.length) * 100);
  const sorted = [...reliable].sort((a, b) => a.accuracy - b.accuracy || a.id.localeCompare(b.id));
  return { scores, brainScore, strongest: reliable.length > 1 ? sorted[sorted.length - 1].id : null, weakest: reliable.length > 1 ? sorted[0].id : null, untried };
}

/** Accuracy (0..1) of history entries whose date is in `days`, or null when there were none. */
export function accuracyOn(p: Profile, days: string[]): number | null {
  const set = new Set(days);
  let c = 0, t = 0;
  for (const h of p.history) if (set.has(h.date)) { c += h.correct; t += h.total; }
  return t ? c / t : null;
}
