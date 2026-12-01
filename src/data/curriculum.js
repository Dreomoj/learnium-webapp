// Nigerian curriculum, class by class, subject by subject, theme by theme, topic by topic.
// Source: NERDC "New Revised Basic Education Curriculum" (Sept 2025) and the New Revised Senior Secondary Curriculum.
// The text file holds one subject per line:  D|class|subject|pages|Theme::topic;topic ## Theme::topic
import { reactive } from 'vue';
import raw from './curriculum.txt?raw';
import rawNursery from './curriculum-nursery.txt?raw'; // draft framework: NERDC publishes no Nursery 1-3 curriculum
import rawOld from './curriculum-old.txt?raw'; // previous NERDC curriculum, used where the revised one is not published or not readable

export const CLASSES = [
  ...[1, 2, 3].map((n) => ({ key: `nur_${n}`, label: `Nursery ${n}`, short: `N${n}`, stage: 'nursery' })),
  ...[1, 2, 3, 4, 5, 6].map((n) => ({ key: `pry_${n}`, label: `Primary ${n}`, short: `P${n}`, stage: 'primary' })),
  ...[1, 2, 3].map((n) => ({ key: `jss_${n}`, label: `JSS ${n}`, short: `JSS${n}`, stage: 'jss' })),
  ...[1, 2, 3].map((n) => ({ key: `sss_${n}`, label: `SS ${n}`, short: `SS${n}`, stage: 'sss' })),
];
export const UNPUBLISHED = ['pry_3', 'pry_6', 'jss_3', 'sss_3']; // 404 on the NERDC portal as of 13 Nov 2026
export const STAGES = [
  { key: 'nursery', label: 'Nursery 1 to 3' },
  { key: 'primary', label: 'Primary 1 to 6' },
  { key: 'jss', label: 'Junior secondary (JSS 1 to 3)' },
  { key: 'sss', label: 'Senior secondary (SS 1 to 3)' },
];

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Fix common text-extraction noise from the source PDFs
const tidy = (s) => s.replace(/\s+/g, ' ').replace(/\s([,.;:])/g, '$1').replace(/\bPupils? to:?$/i, '').trim();

export const subjectsBy = {}; // classKey -> [{ slug, name, pages, themes: [{ name, topics: [{ id, name }] }], source }]
const readLines = (text, source) => {
  const rows = [];
  for (const line of text.split('\n')) {
    if (!line.startsWith('D|')) continue;
    const [, cls, name, pages, body = ''] = line.split('|');
    const themes = body.split(' ## ').map((t) => t.trim()).filter(Boolean).map((t, ti) => {
      const [th, tops = ''] = t.split('::');
      return { name: tidy(th), topics: tops.split(';').map(tidy).filter(Boolean).map((n, i) => ({ id: `${cls}/${slug(name)}/${ti + 1}.${i + 1}`, name: n })) };
    });
    rows.push({ slug: slug(name), name, pages: +pages, themes, cls, pending: themes.length === 0, source });
  }
  return rows;
};
for (const s of readLines(raw, 'revised')) (subjectsBy[s.cls] ||= []).push(s);
// Previous curriculum fills the gaps: whole classes NERDC has not published, and subjects the revised files could not be read for
for (const s of readLines(rawOld, 'previous')) {
  const list = (subjectsBy[s.cls] ||= []); const have = list.find((x) => x.slug === s.slug);
  if (have) { if (have.pending) Object.assign(have, s); } else if (!list.some((x) => x.source === 'revised')) list.push(s);
}

for (const s of readLines(rawNursery, 'framework')) (subjectsBy[s.cls] ||= []).push(s);

export const STATUSES = ['Not started', 'Scripting', 'Filming', 'In review', 'Live'];
export const statusTone = { 'Not started': 'ink', Scripting: 'violet', Filming: 'pink', 'In review': 'warn', Live: 'ok' };

// Production state per topic. Mock seed so the screens show real progress.
export const topicState = reactive({
  'pry_1/english-studies/3.5': 'Live', // Common Greetings
  'pry_1/english-studies/3.4': 'Live', // Introduction of self and others
  'pry_1/english-studies/3.1': 'In review',
  'pry_1/mathematics/1.1': 'Live',
  'pry_1/mathematics/1.2': 'In review',
  'pry_1/mathematics/1.3': 'Filming',
  'pry_1/social-and-citizenship-studies/2.6': 'Scripting',
});
export const customTopics = reactive({}); // themeKey -> [{ id, name }]
export const stateOf = (id) => topicState[id] || 'Not started';

export const subjectsOf = (cls) => subjectsBy[cls] || [];
export const subjectOf = (cls, sl) => subjectsOf(cls).find((s) => s.slug === sl);
export const topicsOf = (s) => s.themes.flatMap((t, ti) => [...t.topics, ...(customTopics[`${s.cls}/${s.slug}/${ti + 1}`] || [])]);
export const coverage = (topics) => {
  const n = topics.length; const c = Object.fromEntries(STATUSES.map((x) => [x, 0]));
  topics.forEach((t) => { c[stateOf(t.id)]++; });
  return { n, counts: c, live: c.Live, pct: n ? Math.round((c.Live / n) * 100) : 0, started: n - c['Not started'] };
};
export const classCoverage = (cls) => coverage(subjectsOf(cls).flatMap(topicsOf));
export const hasData = (cls) => subjectsOf(cls).length > 0;
export const classOf = (key) => CLASSES.find((c) => c.key === key);
