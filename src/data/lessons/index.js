import m1 from './pry_1-mathematics.js';
import en1 from './pry_1-english-studies.js';
import bs1 from './pry_1-basic-science.js';
import phe1 from './pry_1-physical-and-health-education.js';
import crs1 from './pry_1-christian-religious-studies.js';
import is1 from './pry_1-islamic-studies.js';
import nh1 from './pry_1-nigerian-history.js';
import ss1 from './pry_1-social-and-citizenship-studies.js';
import cca1 from './pry_1-cultural-and-creative-arts-cca.js';
import full from './pry_1-mathematics-full.js';
const generated = Object.assign({}, ...Object.values(import.meta.glob('./*__*.js', { eager: true, import: 'default' }))); // full-depth lessons, one file per class and subject
export const lessons = { ...m1, ...en1, ...bs1, ...phe1, ...crs1, ...is1, ...nh1, ...ss1, ...cca1, ...full, ...generated }; // full-depth lessons override the short drafts
export const lessonOf = (id) => lessons[id];
// Approved textbooks (FG ranked and approved list 2026-2028). Keyed by class/subject.
export const textbooks = {
  'pry_1/mathematics': ['STANPLACE Mathematics for Primary Schools Book 1 (Stanplace, 2026)', 'Eduwaves Mathematics (Eduwaves Publishers, 2026)', 'Extension Modern Primary Mathematics Book 1 (Extension Publications, 2026)', 'New Wave Mathematics for Primary Schools (Accessible Publishers)'],
};
