/* ---------- audio: the device's own Swedish voice, no credits ---------- */
let VOICE=null, VOICEWARNED=false;
function pickVoice(){
  try{
    const vs=(window.speechSynthesis&&speechSynthesis.getVoices())||[];
    VOICE=vs.find(v=>v.lang&&LC.voice.test(v.lang))||null;
  }catch(e){VOICE=null}
}
function initVoice(){
  if(!window.speechSynthesis)return;
  pickVoice();
  try{speechSynthesis.addEventListener("voiceschanged",pickVoice)}catch(e){}
}
function canSpeak(){return !!((typeof AUDN!=="undefined"&&AUDN>0)||(window.speechSynthesis&&VOICE))}
/* never read English glosses aloud: drop anything in brackets, and blanks */
function cleanSay(t){return String(t).replace(/\s*→\s*/g,", ").replace(/\s*[\(\[][^\)\]]*[\)\]]/g,"").replace(/_+/g," ").replace(/\s+([.,!?])/g,"$1").replace(/\s{2,}/g," ").trim()}
/* every recording is filed under a short key made from its text */
function audioNorm(t){return cleanSay(t).toLowerCase().replace(/[.!?…]+$/,"").replace(/[“”"]/g,"").trim()}
function audioKey(t){const s=audioNorm(t);let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h.toString(36)+s.length.toString(36)}
function say(text,rate){
  if(playClip(text,rate))return true;
  return saySynth(text,rate);
}
function saySynth(text,rate){
  if(!window.speechSynthesis)return false;
  if(!VOICE)pickVoice();
  if(!VOICE){ if(!VOICEWARNED){VOICEWARNED=true;toast(T("t_novoice"))} return false }
  try{
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(cleanSay(text));
    u.voice=VOICE; u.lang=VOICE.lang; u.rate=rate||0.92; u.pitch=1;
    speechSynthesis.speak(u);
    return true;
  }catch(e){return false}
}
const SPKICON='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6.5 9H3v6h3.5L11 19z"/><path d="M15.5 8.8a4.5 4.5 0 0 1 0 6.4"/><path d="M18.4 6a8.5 8.5 0 0 1 0 12"/></svg>';
function spk(text,cls){ return '<button class="spk '+(cls||"")+'" data-say="'+esc(text)+'" aria-label="Lyssna">'+SPKICON+'</button>' }
function audioOn(){ return S.audio!=="off" }

/* ---------- shared word helpers ---------- */
function bare(w){ return w.replace(LC.bare,"").trim() }
function allWords(){
  const out=[], seen=new Set();
  CH.concat(MODULES).forEach(m=>m.vocab.concat(m.vocab2||[]).forEach(v=>{
    if(seen.has(v[0]))return; seen.add(v[0]);
    out.push({sv:v[0],en:v[1],id:"v:"+v[0],b:bare(v[0]),mid:m.id});
  }));
  return out;
}
function playable(){
  return allWords().filter(w=>new RegExp("^["+LC.letters+"]+$","i").test(w.b)&&w.b.length>=3&&w.b.length<=9);
}
function counts(s){const m={};for(const c of s)m[c]=(m[c]||0)+1;return m}
function fits(word,pool){
  const p=counts(pool);
  for(const c of word){ if(!p[c])return false; p[c]-- }
  return true;
}
function weakFirst(list){
  return list.slice().sort((a,b)=>{
    const sa=strength(a.id), sb=strength(b.id);
    const da=rec(a.id)&&rec(a.id).due<=now()?-1:0, db=rec(b.id)&&rec(b.id).due<=now()?-1:0;
    return (sa+da*2)-(sb+db*2)||(rnd()-0.5);
  });
}
let RSEED=Date.now();
function rnd(){RSEED=(RSEED*1103515245+12345)&0x7fffffff;return RSEED/0x7fffffff}
function shuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

/* ---------- game 1: ordjakt (word connect) ---------- */
let WC=null;
function newConnect(){
  const pool=playable();
  const seeds=weakFirst(pool.filter(w=>w.b.length>=5&&w.b.length<=7));
  for(const s of seeds.slice(0,40)){
    const targets=pool.filter(w=>w.b.length>=3&&fits(w.b,s.b)&&w.b!==s.b);
    const uniq=[]; const seen=new Set();
    targets.forEach(t=>{if(!seen.has(t.b)){seen.add(t.b);uniq.push(t)}});
    if(uniq.length>=2){
      WC={seed:s,letters:shuf(s.b.split("")),slots:[s].concat(uniq.slice(0,5)).sort((a,b)=>a.b.length-b.b.length),found:[],cur:[]};
      return;
    }
  }
  const s=seeds[0]||pool[0];
  WC={seed:s,letters:shuf(s.b.split("")),slots:[s],found:[],cur:[]};
}
function viewConnect(){
  if(!WC)newConnect();
  const done=WC.found.length===WC.slots.length;
  const R=96, n=WC.letters.length;
  const ring=WC.letters.map((c,i)=>{
    const ang=(-90+i*360/n)*Math.PI/180;
    const x=Math.cos(ang)*R, y=Math.sin(ang)*R;
    const on=WC.cur.includes(i);
    return '<button class="wcl'+(on?" on":"")+'" data-wcl="'+i+'" style="left:calc(50% + '+x.toFixed(0)+'px);top:calc(50% + '+y.toFixed(0)+'px)">'+c+'</button>';
  }).join("");
  const built=WC.cur.map(i=>WC.letters[i]).join("");
  const slots=WC.slots.map(t=>{
    const got=WC.found.includes(t.b);
    return '<div class="wcs'+(got?" got":"")+'">'+
      (got?'<span class="wcw">'+esc(t.sv)+'</span><span class="wce">'+esc(t.en)+'</span>'+(audioOn()?spk(t.b):"")
          :'<span class="wcw dim">'+t.b.split("").map(()=>"·").join(" ")+'</span><span class="wce">'+esc(t.en)+'</span>')+
      '</div>';
  }).join("");
  V().innerHTML='<div class="fadein pad">'+
    '<div class="gmhead"><span>'+T("g_con")+'</span><span>'+WC.found.length+' / '+WC.slots.length+'</span></div>'+
    '<p class="gmsub">'+esc(T("g_con_b"))+'</p>'+
    '<div class="wcslots">'+slots+'</div>'+
    '<div class="wcbuilt" id="wcbuilt">'+(built?esc(built):'<span class="dim">'+T("g_tap")+'</span>')+'</div>'+
    '<div class="wcring">'+ring+'<div class="wcmid"></div></div>'+
    '<div class="wcbtns"><button class="key" id="wcclr">'+T("g_clear")+'</button><button class="key" id="wcmix">'+T("g_mix")+'</button>'+
    '<span class="kspacer"></span><button class="key" id="wcnew">'+T("g_new")+'</button></div>'+
    (done?'<button class="go" id="wcnext"><span>'+T("g_round")+'</span><span class="goarr">→</span></button>':"")+
    '<div id="gmslot"></div></div>';
  const paint=()=>{
    V().querySelectorAll("[data-wcl]").forEach(x=>x.classList.toggle("on",WC.cur.includes(+x.dataset.wcl)));
    const el=document.getElementById("wcbuilt");
    const w=WC.cur.map(k=>WC.letters[k]).join("");
    if(el)el.innerHTML=w?esc(w):'<span class="dim">'+T("g_tap")+'</span>';
    return w;
  };
  V().querySelectorAll("[data-wcl]").forEach(b=>b.onclick=()=>{
    const i=+b.dataset.wcl;
    if(WC.cur.includes(i))WC.cur=WC.cur.filter(x=>x!==i); else WC.cur.push(i);
    const w=paint();
    const hit=WC.slots.find(t=>t.b===w&&!WC.found.includes(t.b));
    if(hit){
      WC.found.push(hit.b); grade(hit.id,2); WC.cur=[]; save(); if(audioOn())say(hit.b);
      const sy=window.scrollY; viewConnect(); window.scrollTo(0,sy);
      document.getElementById("gmslot").innerHTML='<div class="fb ok"><span class="fbic">✓</span><span class="fbtx"><b>'+esc(hit.sv)+'</b><span class="why">'+esc(hit.en)+'</span></span></div>';
    }
  });
  document.getElementById("wcclr").onclick=()=>{WC.cur=[];paint()};
  document.getElementById("wcmix").onclick=()=>{const sy=window.scrollY;WC.letters=shuf(WC.letters);WC.cur=[];viewConnect();window.scrollTo(0,sy)};
  document.getElementById("wcnew").onclick=()=>{newConnect();viewConnect()};
  const nx=document.getElementById("wcnext"); if(nx)nx.onclick=()=>{newConnect();viewConnect()};
}

/* ---------- game 2: ordsök (word search) ---------- */
let WS=null;
const ALPHA=LC.alpha;
function newSearch(){
  const N=11, grid=Array.from({length:N},()=>Array(N).fill(""));
  const pool=weakFirst(playable().filter(w=>w.b.length>=3&&w.b.length<=8));
  const dirs=[[0,1],[1,0],[1,1],[-1,1]];
  const placed=[];
  for(const w of pool){
    if(placed.length>=7)break;
    if(placed.some(p=>p.b===w.b))continue;
    let ok=false;
    for(let tries=0;tries<70&&!ok;tries++){
      const d=dirs[Math.floor(rnd()*dirs.length)], L=w.b.length;
      const r0=Math.floor(rnd()*N), c0=Math.floor(rnd()*N);
      const r1=r0+d[0]*(L-1), c1=c0+d[1]*(L-1);
      if(r1<0||r1>=N||c1<0||c1>=N)continue;
      let clash=false;
      for(let i=0;i<L;i++){const ch=grid[r0+d[0]*i][c0+d[1]*i]; if(ch&&ch!==w.b[i]){clash=true;break}}
      if(clash)continue;
      for(let i=0;i<L;i++)grid[r0+d[0]*i][c0+d[1]*i]=w.b[i];
      placed.push({...w,r0,c0,d,L}); ok=true;
    }
  }
  for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(!grid[r][c])grid[r][c]=ALPHA[Math.floor(rnd()*ALPHA.length)];
  WS={N,grid,words:placed,found:[],sel:null};
}
function viewSearch(){
  if(!WS)newSearch();
  const {N,grid}=WS;
  const lit=new Set();
  WS.found.forEach(b=>{const w=WS.words.find(x=>x.b===b); if(w)for(let i=0;i<w.L;i++)lit.add((w.r0+w.d[0]*i)+","+(w.c0+w.d[1]*i))});
  let cells="";
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){
    const k=r+","+c, on=lit.has(k), sel=WS.sel&&WS.sel[0]===r&&WS.sel[1]===c;
    cells+='<button class="wsc'+(on?" got":"")+(sel?" sel":"")+'" data-rc="'+k+'">'+grid[r][c]+'</button>';
  }
  const clues=WS.words.map(w=>{
    const got=WS.found.includes(w.b);
    return '<div class="wsq'+(got?" got":"")+'"><span>'+esc(w.en)+'</span>'+(got?'<b>'+esc(w.sv)+'</b>'+(audioOn()?spk(w.b):""):'<i>'+T("g_letters",w.L)+'</i>')+'</div>';
  }).join("");
  const done=WS.found.length===WS.words.length;
  V().innerHTML='<div class="fadein pad">'+
    '<div class="gmhead"><span>'+T("g_sea")+'</span><span>'+WS.found.length+' / '+WS.words.length+'</span></div>'+
    '<p class="gmsub">'+esc(T("g_sea_b"))+'</p>'+
    '<div class="wsgrid" style="grid-template-columns:repeat('+N+',1fr)">'+cells+'</div>'+
    '<div class="wsclues">'+clues+'</div>'+
    (done?'<button class="go" id="wsnew"><span>'+T("g_grid")+'</span><span class="goarr">→</span></button>':'<button class="go sub" id="wsnew">'+T("g_grid")+'</button>')+
    '<div id="gmslot"></div></div>';
  V().querySelectorAll("[data-rc]").forEach(b=>b.onclick=()=>{
    const [r,c]=b.dataset.rc.split(",").map(Number);
    if(!WS.sel){WS.sel=[r,c];V().querySelectorAll(".wsc").forEach(x=>x.classList.toggle("sel",x.dataset.rc===b.dataset.rc));return}
    const [r0,c0]=WS.sel; WS.sel=null;
    const dr=Math.sign(r-r0), dc=Math.sign(c-c0);
    const len=Math.max(Math.abs(r-r0),Math.abs(c-c0))+1;
    const straight=(r===r0||c===c0||Math.abs(r-r0)===Math.abs(c-c0));
    if(straight){
      let w=""; for(let i=0;i<len;i++)w+=(grid[r0+dr*i]||[])[c0+dc*i]||"";
      const rev=w.split("").reverse().join("");
      const hit=WS.words.find(x=>(x.b===w||x.b===rev)&&!WS.found.includes(x.b));
      if(hit){ WS.found.push(hit.b); grade(hit.id,2); save(); if(audioOn())say(hit.b);
        const sy=window.scrollY; viewSearch(); window.scrollTo(0,sy); document.getElementById("gmslot").innerHTML='<div class="fb ok"><span class="fbic">✓</span><span class="fbtx"><b>'+esc(hit.sv)+'</b><span class="why">'+esc(hit.en)+'</span></span></div>';
        return; }
    }
    V().querySelectorAll(".wsc").forEach(x=>x.classList.remove("sel"));
  });
  document.getElementById("wsnew").onclick=()=>{newSearch();viewSearch()};
}

function viewSpel(){
  const g=S.game||"connect";
  const tabs='<div class="gmpick">'+
    '<button class="segb'+(g==="connect"?" on":"")+'" data-game="connect">'+T("g_con")+'</button>'+
    '<button class="segb'+(g==="search"?" on":"")+'" data-game="search">'+T("g_sea")+'</button></div>';
  g==="connect"?viewConnect():viewSearch();
  V().firstChild.insertAdjacentHTML("afterbegin",tabs);
  V().querySelectorAll("[data-game]").forEach(b=>b.onclick=()=>{
    S.game=b.dataset.game; save();
    if(S.game==="connect"&&!WC)newConnect();
    if(S.game==="search"&&!WS)newSearch();
    viewSpel();
  });
}
