import fs from 'fs';
const dir = 'src/data/lessons/'; const out = [];
for (const m of fs.readdirSync('lesson-work/manifest')) {
  const base = m.replace('.json', ''); const f = dir + base + '.js'; if (!fs.existsSync(f)) { out.push(`${base}: MISSING`); continue; }
  const man = JSON.parse(fs.readFileSync('lesson-work/manifest/' + m)); const ids = man.themes.flatMap(t => t.topics.map(x => x.id));
  let L; try { L = (await import('../' + f + '?' + Math.random())).default; } catch (e) { out.push(`${base}: SYNTAX ${e.message.slice(0, 60)}`); continue; }
  if (!L || typeof L !== 'object') { out.push(`${base}: NO-EXPORT (partial)`); continue; }
  const miss = ids.filter(i => !L[i]).length, extra = Object.keys(L).filter(k => !ids.includes(k)).length;
  const vals = ids.filter(i => L[i]).map(i => L[i]); const words = vals.map(l => JSON.stringify(l).split(/\s+/).length);
  const thin = vals.filter(l => (l.segments?.length || 0) < 5 || (l.practice?.length || 0) < 6 || (l.objectives?.length || 0) < 3).length;
  out.push(`${base}: ${ids.length - miss}/${ids.length} extra${extra} thin${thin} avgWords${Math.round(words.reduce((a, b) => a + b, 0) / (words.length || 1))}`);
}
console.log(out.filter(l => !l.includes('MISSING')).join('\n'));
