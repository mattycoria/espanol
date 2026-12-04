/* ---------- Sofie's recordings: single clips, and a proper player for passages ---------- */
const AUDIO_BASE="audio/";
let AEL=null, PL=null;
function audioEl(){
  if(!AEL){AEL=new Audio();AEL.preload="auto";AEL.addEventListener("ended",()=>{if(PL&&PL.playing)plNext()})}
  return AEL;
}
/* iPhones only let a page play sound after a tap, so warm the player up on the first one */
document.addEventListener("touchend",function unlock(){
  const a=audioEl(); if(a.src)return;
  a.src="data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//OEwAAAAAAAAAAAAEluZm8AAAAPAAAABwAAA2AAVVVVVVVVVVVVVVVVVVVxcXFxcXFxcXFxcXFxcY6Ojo6Ojo6Ojo6Ojo6Oqqqqqqqqqqqqqqqqqqqqx8fHx8fHx8fHx8fHx8fj4+Pj4+Pj4+Pj4+Pj4///////////////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQEIAAAAAAAAANgmVBi7QAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//NExAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExFMAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKYAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV";
  a.play().then(()=>a.pause()).catch(()=>{});
  document.removeEventListener("touchend",unlock);
},{passive:true});

function hasClip(t){return AUDK.has(audioKey(t))}
function stopAudio(){
  try{speechSynthesis.cancel()}catch(e){}
  if(AEL){AEL.pause()}
  if(PL){PL.playing=false;PL.stopAt=null;plPaint()}
}
function playClip(text,rate){
  if(!audioOn())return false;
  const k=audioKey(text);
  if(!AUDK.has(k)&&!AUDP[k])return false;
  stopAudio(); if(PL)PL=null;
  const a=audioEl();
  a.src=AUDIO_BASE+k+".mp3";
  a.playbackRate=rate&&rate<0.9?0.75:1;
  a.play().catch(()=>saySynth(text,rate));
  return true;
}

/* a passage = its paragraphs, each one a single natural take with sentence timings */
function passageParts(text){
  return String(text).split(/\n\n+/).map(p=>p.trim()).filter(Boolean).map(p=>{
    const t=cleanSay(p), k=audioKey(t), info=AUDP[k];
    let sents;
    if(info&&info[1]&&info[1].length){
      sents=info[1].map((m,i)=>({s:m[0],o:m[1],l:m[2]}));
    } else {
      sents=[]; const re=/[^.!?]+[.!?]+["”]?\s*|[^.!?]+$/g; let m;
      while((m=re.exec(t))){sents.push({s:null,o:m.index,l:m[0].trimEnd().length})}
    }
    return {t:t,k:k,d:info?info[0]:0,sents:sents};
  });
}
function passageHTML(text){
  const parts=passageParts(text);
  const ok=audioOn()&&parts.every(p=>p.d>0);
  let h='<div class="ptext'+(ok?" tappable":"")+'">';
  parts.forEach((p,pi)=>{
    let last=0, body="";
    p.sents.forEach((s,si)=>{
      if(s.o>last)body+=esc(p.t.slice(last,s.o));
      body+='<span class="snt" data-p="'+pi+'" data-s="'+si+'">'+esc(p.t.substr(s.o,s.l))+'</span>';
      last=s.o+s.l;
    });
    body+=esc(p.t.slice(last));
    h+='<p>'+body.replace(/\n/g,"<br>")+'</p>';
  });
  h+='</div>';
  if(!audioOn())return h;
  if(!ok)return h+'<div class="pfoot">'+spk(text)+'<span>'+T("read_again")+'</span></div>';
  const tot=parts.reduce((a,p)=>a+p.d,0);
  return h+'<div class="player" data-text="'+esc(text)+'">'+
    '<button class="plbtn" aria-label="'+esc(T("pl_play"))+'">'+PLAYICON+'</button>'+
    '<input class="plbar" type="range" min="0" max="'+Math.round(tot*10)+'" value="0" step="1" aria-label="'+esc(T("pl_pos"))+'">'+
    '<span class="pltime">0:00 / '+fmtT(tot)+'</span>'+
    '<button class="plspd">1×</button></div><p class="plhint">'+esc(T("pl_hint"))+'</p>';
}
const PLAYICON='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
const PAUSEICON='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg>';
function fmtT(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}

/* hook up every player on the page */
function wirePlayers(root){
  (root||document).querySelectorAll(".player:not([data-w])").forEach(el=>{
    el.setAttribute("data-w","1");
    const box=el.previousElementSibling; // the .ptext
    const parts=passageParts(el.dataset.text);
    const offs=[]; let acc=0; parts.forEach(p=>{offs.push(acc);acc+=p.d});
    const mk=()=>({el:el,box:box,parts:parts,offs:offs,tot:acc,pi:0,playing:false,rate:S.plrate||1,stopAt:null});
    const me=()=>{ if(!PL||PL.el!==el){stopAudio();PL=mk()} return PL };
    el.querySelector(".plspd").textContent=(S.plrate||1)===1?"1×":"0.75×";
    el.querySelector(".plbtn").onclick=()=>{const p=me(); if(p.playing){audioEl().pause();p.playing=false;plPaint()} else plPlay(p.pi,null)};
    el.querySelector(".plspd").onclick=e=>{
      const r=(S.plrate||1)===1?0.75:1; S.plrate=r; save();
      e.currentTarget.textContent=r===1?"1×":"0.75×";
      if(PL&&PL.el===el){PL.rate=r;audioEl().playbackRate=r}
    };
    const bar=el.querySelector(".plbar");
    bar.oninput=()=>{const p=me(); plSeek(bar.value/10, p.playing)};
    box.querySelectorAll(".snt").forEach(sp=>sp.onclick=()=>{
      const p=me(), pi=+sp.dataset.p, si=+sp.dataset.s, ss=p.parts[pi].sents;
      p.stopAt={pi:pi,t:si+1<ss.length?ss[si+1].s:null};
      plPlay(pi,ss[si].s);
    });
  });
}
function plPlay(pi,at){
  const p=PL, a=audioEl(); if(!p)return;
  try{speechSynthesis.cancel()}catch(e){}
  const part=p.parts[pi];
  const go=()=>{ if(at!=null){try{a.currentTime=at}catch(e){}} a.playbackRate=p.rate; a.play().catch(()=>{p.playing=false;plPaint()}) };
  if(p.pi!==pi||!a.src.endsWith(part.k+".mp3")){
    p.pi=pi; a.src=AUDIO_BASE+part.k+".mp3";
    if(at!=null)a.addEventListener("loadedmetadata",function f(){a.removeEventListener("loadedmetadata",f);try{a.currentTime=at}catch(e){}},{once:true});
    a.playbackRate=p.rate; a.play().catch(()=>{p.playing=false;plPaint()});
  } else go();
  p.playing=true; plPaint();
}
function plNext(){
  const p=PL; if(!p)return;
  if(p.stopAt){p.playing=false;p.stopAt=null;plPaint();return}
  if(p.pi+1<p.parts.length)plPlay(p.pi+1,0);
  else{p.playing=false;p.pi=0;audioEl().src="";plPaint(true)}
}
function plSeek(t,keep){
  const p=PL; let pi=0; while(pi+1<p.parts.length&&p.offs[pi+1]<=t)pi++;
  p.stopAt=null;
  if(keep||p.pi!==pi){plPlay(pi,t-p.offs[pi]); if(!keep){audioEl().pause();p.playing=false;plPaint()}}
  else{try{audioEl().currentTime=t-p.offs[pi]}catch(e){} plPaint()}
}
function plPaint(done){
  const p=PL; if(!p||!document.body.contains(p.el))return;
  const a=audioEl(), cur=done?0:(p.offs[p.pi]+(a.currentTime||0));
  p.el.querySelector(".plbtn").innerHTML=p.playing?PAUSEICON:PLAYICON;
  p.el.querySelector(".plbtn").setAttribute("aria-label",T(p.playing?"pl_pause":"pl_play"));
  const bar=p.el.querySelector(".plbar"); if(document.activeElement!==bar)bar.value=Math.round(cur*10);
  p.el.querySelector(".pltime").textContent=fmtT(cur)+" / "+fmtT(p.tot);
  p.box.querySelectorAll(".snt.on").forEach(x=>x.classList.remove("on"));
  if(done||(!p.playing&&!a.currentTime))return;
  const ss=p.parts[p.pi].sents, t=a.currentTime; let si=0;
  while(si+1<ss.length&&ss[si+1].s!=null&&ss[si+1].s<=t+0.05)si++;
  const sp=p.box.querySelector('.snt[data-p="'+p.pi+'"][data-s="'+si+'"]'); if(sp)sp.classList.add("on");
}
setInterval(()=>{ if(PL&&PL.playing){
  const a=audioEl();
  if(PL.stopAt&&PL.stopAt.t!=null&&a.currentTime>=PL.stopAt.t){a.pause();PL.playing=false;PL.stopAt=null}
  plPaint();
}},120);
new MutationObserver(()=>{ if(document.querySelector(".player:not([data-w])"))wirePlayers();
  if(PL&&!document.body.contains(PL.el)){ if(PL.playing&&AEL)AEL.pause(); PL=null } }).observe(document.body,{childList:true,subtree:true});
