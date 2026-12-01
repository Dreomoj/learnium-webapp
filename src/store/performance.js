import { classes, teachers, learners, tenants, extraClasses, extraTeachers, extraLearners } from '@/data/mock';

// ---- Directory helpers (Greenfield uses the live data, other tenants use the platform directory)
export const classesOf = (tid) => (tid === 'tn1' ? classes : extraClasses.filter((c) => c.tid === tid));
export const teachersOf = (tid) => (tid === 'tn1' ? teachers : extraTeachers.filter((t) => t.tid === tid));
export const learnersOf = (tid) => (tid === 'tn1' ? learners : extraLearners.filter((l) => l.tid === tid));
export const allClasses = () => [...classes, ...extraClasses];
export const allTeachers = () => [...teachers, ...extraTeachers];
export const allLearners = () => [...learners, ...extraLearners];
export const tenantOf = (tid) => tenants.find((t) => t.id === tid);
export const enrolled = (l) => [l.klass, ...(l.extra || [])].filter(Boolean);

// ---- Scoring: 50% progress, 30% activity, 20% accuracy
export const score = (m) => Math.round(0.5 * m.progress + 0.3 * m.active + 0.2 * m.accuracy);
export const tier = (s) => (s >= 70 ? 'High performing' : s >= 50 ? 'On track' : 'Needs support');
export const tierTone = (s) => (s >= 70 ? 'ok' : s >= 50 ? 'blue' : 'bad');
export const tierShort = (s) => (s >= 70 ? 'High' : s >= 50 ? 'On track' : 'Low');

export function classMetrics(c) {
  const roster = learnersOf(c.tid || 'tn1').filter((l) => enrolled(l).includes(c.name));
  const accuracy = roster.length ? Math.round(roster.reduce((n, l) => n + l.accuracy, 0) / roster.length) : Math.round(60 + c.progress * 0.35);
  const active = c.learners ? Math.round((c.active / c.learners) * 100) : 0;
  const m = { progress: c.progress, active, accuracy, learners: c.learners };
  return { ...m, score: score(m) };
}

// Teacher metrics are based on the classes they lead
export function teacherMetrics(t) {
  const led = classesOf(t.tid || 'tn1').filter((c) => c.teacher === t.name);
  const co = classesOf(t.tid || 'tn1').filter((c) => (c.coTeachers || []).includes(t.name));
  const total = led.reduce((n, c) => n + c.learners, 0);
  const w = (k) => (total ? Math.round(led.reduce((n, c) => n + classMetrics(c)[k] * c.learners, 0) / total) : 0);
  const m = { progress: w('progress'), active: w('active'), accuracy: w('accuracy'), learners: total, classes: led.length, co: co.length, led, coClasses: co };
  return { ...m, score: led.length ? score(m) : 0, rated: led.length > 0 };
}

export function tenantMetrics(t) {
  const cs = classesOf(t.id);
  const total = cs.reduce((n, c) => n + c.learners, 0);
  const w = (k) => (total ? Math.round(cs.reduce((n, c) => n + classMetrics(c)[k] * c.learners, 0) / total) : 0);
  const fill = t.seats ? Math.round((t.learners / t.seats) * 100) : 0;
  const m = { progress: w('progress'), active: t.active, accuracy: w('accuracy'), fill, classes: cs.length, teachers: teachersOf(t.id).length };
  const sc = Math.round(0.4 * m.progress + 0.3 * m.active + 0.15 * m.accuracy + 0.15 * fill);
  return { ...m, score: t.status === 'Suspended' ? 0 : sc };
}

export const learnerScore = (l) => Math.round(0.4 * l.pct + 0.3 * l.accuracy + 0.3 * Math.min(100, l.streak * 6));

// Rank of an item inside a list sorted by score (1 is best)
export const rankOf = (list, item, get) => 1 + list.filter((x) => get(x) > get(item)).length;
