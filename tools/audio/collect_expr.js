(()=>{
const clips=new Set(), paras=new Set();
const add=t=>{if(t&&String(t).trim())clips.add(String(t))};
const para=t=>{if(!t)return; String(t).split(/\n\n+/).forEach(p=>{if(p.trim())paras.add(p.trim())})};
allWords().forEach(w=>{add(w.b);add(w.sv)});
Object.values(PICS).forEach(P=>P.spots.forEach(s=>{add(s.sv);add("Ja, "+s.sv);add(T("pic_where")+" "+s.sv+"?")}));
CH.forEach(c=>{
  c.vocab.forEach(v=>{add(v[0]);add(bare(v[0]))});
  para(c.read.sv); if(c.use&&c.use.m)para(c.use.m);
  (c.eg||[]).forEach(e=>{if(!e.bad)add(e.sv)});
  (c.steps||[]).forEach(s=>{
    if(s.hook)add(s.hook.sv);
    s.ex.forEach(e=>add(plainK(e.sv)));
    (s.tasks||[]).forEach(t=>{ if(t.t==="build")add(t.ans.join(" ")); if(t.t==="mcq"){add(svFromQ(t.q[0],t.q[1][0]))} });
  });
  c.test.q.forEach(t=>{add(svFromQ(t[0],t[1][0])); if(svQuestion(t[0]))add(t[0])});
  c.test.p.forEach(P=>{para(P.sv); P.q.forEach(t=>{add(svFromQ(t[0],t[1][0])); if(svQuestion(t[0]))add(t[0])})});
  c.dr.forEach((d,i)=>{
    const q=buildQ({kind:"dr",mid:c.id,i:i,id:c.id+"#"+i});
    const s=swedishOf(q); if(s){add(s);add(bare(s))}
    if(q.t==="choice"&&(q.vocab||svQuestion(q.q)))add(q.q);
    if(q.t==="gender")add(q.w);
    if(q.sv&&(q.t==="order"||q.t==="type"))add(q.sv);
  });
});
const norm=t=>cleanSay(t).toLowerCase().replace(/[.!?…]+$/,"").trim();
const out={}; 
paras.forEach(t=>{const k=audioKey(t); out[k]={t:cleanSay(t),p:1}});
clips.forEach(t=>{const n=cleanSay(t); if(!n)return; const k=audioKey(t); if(!out[k])out[k]={t:n}});
return out;
})()