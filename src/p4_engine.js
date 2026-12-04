const DAY=86400000, IV=[1,2,4,9,20,45,95,180];
let S={v:2,items:{},cando:{},mods:{},tests:{},chs:{},tq:{},streakDays:[],theme:"light",lang:"en",started:0};
let db=null,uid=null,sample=null,saveT=null,booted=false;

function now(){return Date.now()}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function mod(id){return CH.find(m=>m.id===id)}
function a1(){return CH}

function itemsOf(m){
  const out=[];
  m.dr.forEach((d,i)=>out.push({id:m.id+"#"+i,mid:m.id,kind:"dr",i}));
  m.vocab.forEach((v,i)=>out.push({id:"v:"+v[0],mid:m.id,kind:"vo",i}));
  if(m.read)m.read.q.forEach((q,i)=>out.push({id:m.id+"#r"+i,mid:m.id,kind:"rd",i}));
  if(m.test)testIds(m).forEach(t=>{ if(S.items[t.id]) out.push({id:t.id,mid:m.id,kind:"tq"}) });
  return out;
}
function allItems(){return CH.flatMap(itemsOf)}
/* every test question has a stable id: k1#t5 (main pool) or k1#p0_4 (passage 0, question 4) */
function testIds(c){
  const out=c.test.q.map((q,i)=>({id:c.id+"#t"+i,raw:q,c}));
  c.test.p.forEach((P,pi)=>P.q.forEach((q,j)=>out.push({id:c.id+"#p"+pi+"_"+j,raw:q,c,P})));
  return out;
}
function testById(id){
  const c=mod(id.split("#")[0]); if(!c)return null;
  return testIds(c).find(t=>t.id===id)||null;
}
function leftovers(c){
  const tq=S.tq||{};
  return testIds(c).filter(t=>!tq[t.id]||!tq[t.id].ok);
}
/* "I guessed": undo the last right answer and treat it as unsure instead */
function regradeGuess(id){
  if(!LASTGRADE||LASTGRADE.id!==id)return false;
  if(LASTGRADE.prev)S.items[id]=LASTGRADE.prev; else delete S.items[id];
  grade(id,1); LASTGRADE=null; return true;
}
function noteTq(id,ok){ (S.tq=S.tq||{})[id]={ok:!!ok,at:now(),n:((S.tq[id]||{}).n||0)+1} }
function rec(id){return S.items[id]||null}
function strength(id){const r=rec(id);if(!r)return 0;if(r.n>=4)return 3;if(r.n>=2)return 2;if(r.n>=1)return 1;return 0}

let LASTGRADE=null;
const SAMEDAY=12*3600*1000;
function grade(id,g){
  LASTGRADE={id,prev:S.items[id]?Object.assign({},S.items[id]):null};
  let r=S.items[id]||{n:0,due:0,lapse:0,seen:0};
  const before=r.last;
  r.seen=(r.seen||0)+1; r.last=now();
  /* a right answer only moves a word up if it has had time to be forgotten */
  if(g===2&&before&&(r.n||0)>0&&now()-before<SAMEDAY){r.due=Math.max(r.due||0,now()+DAY)}
  else if(g===2){r.n=Math.min((r.n||0)+1,IV.length-1);r.due=now()+IV[r.n]*DAY}
  else if(g===1){r.due=now()+DAY}
  else {r.lapse=(r.lapse||0)+1;r.n=Math.max(0,(r.n||0)-2);r.due=now()+DAY*0.3}
  S.items[id]=r;
  if(/#(t|p)\d/.test(id))noteTq(id,g===2);
  save();
}

function due(){const t=now();return allItems().filter(it=>{const r=rec(it.id);return r&&r.due<=t})}
function modProgress(m){
  const its=itemsOf(m), done=its.filter(it=>strength(it.id)>=1).length;
  return {done,total:its.length,pc:its.length?done/its.length:0};
}
function modDone(m){const t=(S.tests||{})[m.id];return !!(t&&t.pass)}
function modStarted(m){return !!((S.chs||{})[m.id])||modProgress(m).done>0||!!((S.tests||{})[m.id])}
function chState(m){return (S.chs=S.chs||{})[m.id]||(S.chs[m.id]={})}
function markSec(m,k){const c=chState(m);if(!c[k]){c[k]=now();save()}S.lastch=m.id}
function practicePc(m){const its=itemsOf(m).filter(x=>x.kind==="dr");if(!its.length)return 0;return its.filter(it=>strength(it.id)>=1).length/its.length}
function wordsPc(m){if(!m.vocab.length)return 0;return m.vocab.filter(v=>strength("v:"+v[0])>=1).length/m.vocab.length}
function readDone(m){return m.read.q.every((q,i)=>rec(m.id+"#r"+i))}

function candoScore(id){
  const st=candoState(id);
  return st==="green"?1:st==="amber"?0.5:0;
}
function candoState(id){
  const ms=CH.filter(m=>m.cando.includes(id));
  if(!ms.length)return "lock";
  if(ms.every(modDone))return "green";
  if(ms.some(m=>modStarted(m)||modDone(m)))return "amber";
  return "none";
}
function levelPc(lv){
  if(lv==="A1")return Math.round(CH.filter(modDone).length/CH.length*100);
  const gs=CANDO[lv]||[], ids=gs.flatMap(g=>g.items.map(i=>i.id));
  if(!ids.length)return 0;
  let sc=0; ids.forEach(id=>{const st=candoState(id); sc+= st==="green"?1: st==="amber"?0.4:0});
  return Math.round(sc/ids.length*100);
}

function nextUp(){
  const d=due();
  if(d.length>=6)return {kind:"review",n:Math.min(d.length,12),label:T("n_review"),why:T("n_forget",d.length)};
  const last=S.lastch&&mod(S.lastch);
  const cur=(last&&!modDone(last))?last:a1().find(m=>modStarted(m)&&!modDone(m));
  if(cur)return {kind:"module",m:cur,label:titleOf(cur),why:T("n_resume")};
  if(d.length>0)return {kind:"review",n:d.length,label:T("n_review"),why:T("n_due",d.length)};
  const nxt=a1().find(m=>!modStarted(m));
  if(nxt)return {kind:"module",m:nxt,label:titleOf(nxt),why:T("n_new")};
  return {kind:"review",n:10,label:T("n_mixed"),why:T("n_mixed")};
}

function fold(s){return LC.fold(s.toLowerCase()).replace(/[.,!?;:¿¡]/g,"").replace(/\s+/g," ").trim()}
function norm(s){return s.toLowerCase().replace(/[.,!?;:¿¡]/g,"").replace(/\s+/g," ").trim()}
function lev(a,b){
  const m=a.length,n=b.length; if(!m)return n; if(!n)return m;
  let p=Array.from({length:n+1},(_,j)=>j),c=new Array(n+1);
  for(let i=1;i<=m;i++){c[0]=i;
    for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));
    [p,c]=[c,p];}
  return p[n];
}
function check(given,answers){
  const g=norm(given); if(!g)return {r:"empty"};
  for(const a of answers){ if(g===norm(a))return {r:"ok",a} }
  for(const a of answers){ if(fold(g)===fold(a))return {r:"accent",a} }
  for(const a of answers){
    const d=lev(fold(g),fold(a));
    if(d<=Math.max(1,Math.floor(fold(a).length/10)))return {r:"near",a,d}
  }
  const best=answers[0];
  const gw=fold(g).split(" ").slice().sort().join(" "), aw=fold(best).split(" ").slice().sort().join(" ");
  if(gw===aw)return {r:"order",a:best};
  return {r:"no",a:best};
}

function lskey(){return LC.storage+(uid||"anon")}
let STORAGE="browser", LASTSAVE=0;
function storageLine(){
  if(STORAGE==="account")return T("save_acc")+(LASTSAVE?T("save_at",new Date(LASTSAVE).toLocaleTimeString(lang()==="sv"?"sv-SE":"en-GB",{hour:"2-digit",minute:"2-digit"})):"");
  return T("save_br");
}
function flashSaved(){
  const n=document.getElementById("savenote");
  if(n){n.textContent=storageLine();n.classList.add("lit");setTimeout(()=>n.classList.remove("lit"),900)}
}
function offlineLine(){
  try{
    if(!("serviceWorker" in navigator))return T("off_no");
    return navigator.serviceWorker.controller?T("off_yes"):T("off_wait");
  }catch(err){return T("off_no")}
}
function b64e(s){const b=new TextEncoder().encode(s);let x="";b.forEach(c=>x+=String.fromCharCode(c));return btoa(x)}
function b64d(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new TextDecoder().decode(u)}
function exportCode(){try{return b64e(JSON.stringify({items:S.items,mods:S.mods,tests:S.tests,chs:S.chs,started:S.started}))}catch(e){return ""}}
function importCode(code){
  try{
    const d=JSON.parse(b64d(code.trim()));
    if(!d||!d.items)return false;
    Object.keys(d.items).forEach(k=>{
      const a=S.items[k], b=d.items[k];
      if(!a||(b.n||0)>(a.n||0)||(b.last||0)>(a.last||0))S.items[k]=b;
    });
    S.mods=Object.assign({},d.mods||{},S.mods||{});
    S.chs=Object.assign({},d.chs||{},S.chs||{});
    Object.keys(d.tests||{}).forEach(k=>{const a=(S.tests=S.tests||{})[k],b=d.tests[k];if(!a||(b.best||0)>(a.best||0))S.tests[k]=b});
    if(d.started&&(!S.started||d.started<S.started))S.started=d.started;
    save(); return true;
  }catch(e){return false}
}
let UNDO=null;
function snapItem(id){const r=S.items[id];return r?JSON.parse(JSON.stringify(r)):null}
function setUndo(id,label,back){UNDO={id,prev:snapItem(id),label,back}}
function runUndo(){
  if(!UNDO)return false;
  const u=UNDO; UNDO=null;
  if(u.prev)S.items[u.id]=u.prev; else delete S.items[u.id];
  save(); if(u.back)u.back();
  return true;
}
function save(){
  if(saveT)clearTimeout(saveT);
  saveT=setTimeout(async()=>{
    try{localStorage.setItem(lskey(),JSON.stringify(S))}catch(e){}
    if(db&&uid){
      try{ await db.doc("data/users/"+uid+"/state").set(S); STORAGE="account"; LASTSAVE=Date.now(); }
      catch(e){ STORAGE="browser" }
    }
    flashSaved();
  },700);
}
async function load(){
  try{
    const u=await claude.use("user");
    if(u){try{uid=await u.id()}catch(e){}}
  }catch(e){}
  try{const l=localStorage.getItem(lskey()); if(l)S=Object.assign(S,JSON.parse(l))}catch(e){}
  try{
    db=await claude.use("db");
    if(db&&uid){
      STORAGE="account";
      const doc=await db.doc("data/users/"+uid+"/state").get();
      const d=doc&&(doc.data||doc);
      if(d&&d.items&&Object.keys(d.items).length>=Object.keys(S.items||{}).length)S=Object.assign(S,d);
    }
  }catch(e){}
  try{sample=await claude.use("sample")}catch(e){}
  try{const old=LC.code==="sv"&&localStorage.getItem("sv_state");
    if(old&&uid&&!Object.keys(S.items||{}).length){S=Object.assign(S,JSON.parse(old));localStorage.removeItem("sv_state")}
  }catch(e){}
}

async function askClaude(given,target,english){
  if(!sample)return null;
  try{
    const r=await sample.json({
      input:'A learner of Swedish was asked to translate this English sentence: "'+english+'". The model answer is: "'+target+'". They wrote: "'+given+'". Is what they wrote acceptable Swedish that means the same thing? Reply as JSON only: {"ok":true|false,"note":"one short sentence in plain British English explaining the key difference, or why theirs also works"}',
      modelTier:"quick"
    });
    return r&&typeof r.ok==="boolean"?r:null;
  }catch(e){return null}
}
