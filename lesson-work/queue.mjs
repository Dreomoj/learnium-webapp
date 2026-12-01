import fs from 'fs';
const dir='src/data/lessons/'; const todo=[];
for (const m of fs.readdirSync('lesson-work/manifest')) {
  const base=m.replace('.json',''); const f=dir+base+'.js'; const man=JSON.parse(fs.readFileSync('lesson-work/manifest/'+m)); const ids=man.themes.flatMap(t=>t.topics.map(x=>x.id));
  let ok=false; if (fs.existsSync(f)) { try { const L=(await import('../'+f+'?'+Math.random())).default; ok=L&&ids.every(i=>L[i]); } catch {} }
  if (!ok) todo.push({base,n:ids.length,cls:base.split('__')[0]});
}
const order=c=>({nur_1:0,nur_2:0,nur_3:0,pry_3:1,pry_5:2,pry_6:3,jss_1:4,jss_2:5,jss_3:6,sss_1:7,sss_2:8})[c]??9;
todo.sort((a,b)=>order(a.cls)-order(b.cls)||a.base.localeCompare(b.base));
const batches=[];let cur=[],n=0,c='';
for(const t of todo){if(cur.length&&(t.cls!==c||n+t.n>32)){batches.push(cur);cur=[];n=0}c=t.cls;cur.push(t);n+=t.n}
if(cur.length)batches.push(cur);
fs.writeFileSync('lesson-work/queue.json',JSON.stringify(batches.map((b,i)=>({i,n:b.reduce((a,t)=>a+t.n,0),files:b.map(t=>t.base)}))));
console.log(todo.length,'subjects todo',todo.reduce((a,t)=>a+t.n,0),'topics',batches.length,'batches');
