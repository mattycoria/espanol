/* Checks every chapter's lesson tasks before building: find-it counts, build-it tiles, question format.
   Run: node tools/check_content.js */
const fs=require('fs'),path=require('path');
global.CH=[]; global.VIS={};
const dir=path.join(__dirname,'..','src','ch');
for(const f of fs.readdirSync(dir).sort()) if(f!=='ch00_head.js') eval(fs.readFileSync(path.join(dir,f),'utf8'));
const norm=w=>w.toLowerCase().replace(/[^a-záéíóúñü]/g,"");
let bad=0;
CH.forEach(c=>{
  const need=["read","vocab","intro","rules","dr","norden","use","test"]; need.forEach(k=>{if(!c[k]){console.log(c.id,"missing",k);bad++}});
  if(c.test){const n=c.test.q.length+c.test.p.reduce((a,p)=>a+p.q.length,0); if(n<30){console.log(c.id,"only",n,"test questions (need 30+)");bad++}}
  if(!c.steps){console.log(c.id,"has no guess-first lesson (steps)");return}
  const ps=c.read.sv.split(/\n\n/);
  c.steps.forEach((s,i)=>{
    if(!s.guess||!s.rule||!s.ex){console.log(c.id,"step",i+1,"missing guess/rule/ex");bad++}
    (s.tasks||[]).forEach(t=>{
      if(t.t==="find"){const n=t.paras.map(p=>ps[p]||"").join(" ").split(/\s+/).filter(w=>t.words.includes(norm(w))).length;
        console.log(c.id,"step",i+1,"find",t.words.join("/"),"=",n,"| why says:",t.why.slice(0,50)); if(!n)bad++}
      if(t.t==="build"){const pool=t.tiles.slice();t.ans.forEach(a=>{const k=pool.indexOf(a);if(k<0){console.log(c.id,"step",i+1,"BUILD missing tile",a);bad++}else pool.splice(k,1)})}
      if(t.t==="mcq"&&!Array.isArray(t.q[1])){console.log(c.id,"step",i+1,"bad mcq");bad++}
    });
  });
  if(!c.sheet){console.log(c.id,"no cheat sheet");bad++}
});
console.log(CH.length,"chapters checked, problems:",bad);
