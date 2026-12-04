let TAB="hem", SESS=null, OPENMOD=null;
const V=()=>document.getElementById("view");
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function toast(msg){const d=document.createElement("div");d.className="toast";d.textContent=msg;document.body.appendChild(d);setTimeout(()=>d.remove(),2200)}

const HUES=["blue","teal","amber","coral","violet"];
const ICON={
person:'<circle cx="12" cy="8" r="3.2"/><path d="M5.5 19.5c0-3.7 2.9-5.6 6.5-5.6s6.5 1.9 6.5 5.6"/>',
chat:'<path d="M20 11.5a7 7 0 0 1-7 7H8.5L4.5 21.5V17A7 7 0 0 1 9 4.5h4a7 7 0 0 1 7 7z"/>',
sun:'<circle cx="12" cy="12" r="3.8"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4"/>',
pin:'<path d="M12 21.5s7-5.8 7-11.2a7 7 0 1 0-14 0c0 5.4 7 11.2 7 11.2z"/><circle cx="12" cy="10.2" r="2.5"/>',
back:'<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 4v4.2h4.2"/><path d="M12 7.5V12l3.4 2"/>'
};
const THEMEICON=["person","chat","sun","pin","back"];
function ico(n,sz){return '<svg class="ic" width="'+(sz||19)+'" height="'+(sz||19)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICON[n]+'</svg>'}

function ring(pc,size,sw,hue){
  const r=(size-sw)/2, c=2*Math.PI*r, off=c*(1-Math.max(0,Math.min(100,pc))/100);
  return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'" class="ringsvg">'+
    '<circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="var(--track)" stroke-width="'+sw+'"/>'+
    '<circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="var(--h-'+hue+')" stroke-width="'+sw+'" stroke-linecap="round" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+off.toFixed(1)+'" transform="rotate(-90 '+size/2+' '+size/2+')"/></svg>';
}

function renderNav(){
  const tabs=[["hem",T("nav_home")],["kurs",T("nav_course")],["kort",T("nav_cards")],["spel",T("nav_games")],["ord",T("nav_words")]];
  document.getElementById("nav").innerHTML=tabs.map(([k,l])=>'<button data-tab="'+k+'" class="'+(TAB===k?"on":"")+'">'+l+'</button>').join("");
}
function go(t){if(t!=="kort")CARDS=null;TRI=null;TAB=t;SESS=null;OPENMOD=null;CHSEC=null;TEST=null;LEAVE=false;document.onkeydown=null;applyUpdate();render();window.scrollTo(0,0)}

function render(){
  const sy=window.scrollY;
  renderNav();
  requestAnimationFrame(()=>{if(Math.abs(window.scrollY-sy)>2&&sy>0)window.scrollTo(0,sy)});
  if(TEST)return renderTest();
  if(SESS)return renderSession();
  if(OPENMOD)return renderChapter(OPENMOD);
  if(TAB==="hem")return viewHem();
  if(TAB==="kurs")return viewKurs();
  if(TAB==="kort")return viewCards();
  if(TAB==="spel")return viewSpel();
  if(TRI)return viewTriage();
  if(TAB==="ord")return viewOrd();
}

let OPENG=null;
function viewHem(){
  const n=nextUp(), a=levelPc("A1"), d=due().length;
  const mods=a1(), doneN=mods.filter(modDone).length;
  const dots=mods.map((m,i)=>{
    const p=modProgress(m), st=modDone(m)?"full":p.done?"part":"";
    return '<span class="mdot '+st+'" title="'+esc(m.sv)+'" style="--c:var(--h-'+HUES[i%5]+')"></span>';
  }).join("");
  const words=allWords().filter(w=>rec(w.id)).length;

  let head='<div class="scene"></div><div class="hero">'+
    '<div class="ringwrap">'+ring(a,110,8,"teal")+'<div class="ringin"><b>'+a+'%</b><span>A1</span></div></div>'+
    '<div class="herotx"><div class="herobig">'+(a===0?T("hero_start"):a<35?T("hero_going"):a<75?T("hero_stick"):T("hero_nearly"))+'</div>'+
    '<div class="herosub">'+esc(T("hero_sub",doneN,mods.length,words))+'</div>'+
    '<div class="mdots">'+dots+'</div></div></div>';

  const ct=contTarget(), dn=dailyDone();
  let next=(ct?'<button class="go" id="goBtn"><span>'+T("h_cont",ct.c.n)+'</span><span class="goarr">→</span></button>'+
    '<div class="gohint">'+esc(titleOf(ct.c))+' · '+esc(T("h_next",secName(ct.sec)))+'</div>':"")+
    '<div class="rvbox">'+(!d?'<div class="rvdone">'+T("rv_clear")+'</div>':
      !dn?'<button class="go'+(ct?' rvbtn':'')+'" id="rvBtn"><span>'+T("rv_today",Math.min(DAILY,d))+'</span><span class="goarr">→</span></button>':
      '<div class="rvdone">'+T("rv_done")+'</div><button class="linkbtn rvmore" id="rvMore">'+T("rv_more",Math.min(DAILY,d))+'</button>')+'</div>';

  const groups=[];
  ["A1","A2","B1"].forEach(lv=>(CANDO[lv]||[]).forEach(g=>groups.push({g,lv})));
  if(OPENG===null){
    const first=groups.findIndex(x=>x.lv==="A1"&&x.g.items.some(i=>candoState(i.id)!=="green"));
    OPENG=first<0?0:first;
  }
  let body='<div class="sec">'+T("sec_cando")+'</div><p class="firstnote" style="margin:-2px 0 6px">'+esc(T("cando_note"))+'</p>';
  groups.forEach((x,gi)=>{
    const hue=HUES[gi%5], icon=THEMEICON[gi%5], open=OPENG===gi;
    const done=x.g.items.filter(i=>candoState(i.id)==="green").length, tot=x.g.items.length;
    body+='<div class="grp'+(open?" open":"")+'" style="--c:var(--h-'+hue+');--cs:var(--hs-'+hue+')">'+
      '<button class="grphead" data-grp="'+gi+'"><span class="grpic">'+ico(icon)+'</span>'+
      '<span class="grpt">'+esc(lang()==="sv"?x.g.t:(x.g.ten||x.g.t))+'</span>'+
      (x.lv==="A1"?'<span class="grpbar"><i style="width:'+Math.round(x.g.items.reduce((a,i)=>a+candoScore(i.id),0)/tot*100)+'%"></i></span><span class="grpn">'+done+'/'+tot+'</span>'
                  :'<span class="soon">'+x.lv+'</span>')+
      '<span class="chev">›</span></button>';
    if(open){
      body+='<div class="grpbody">';
      x.g.items.forEach(it=>{
        const st=candoState(it.id);
        const cls=st==="green"?"g":st==="amber"?"a":st==="lock"?"locked":"";
        body+='<div class="cd '+cls+'"><span class="dot">'+(st==="green"?'<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5.5 5.5L20 6"/></svg>':"")+'</span>'+
          '<span class="cdt">'+esc(titleOf(it))+'<span class="cden">'+esc(subOf(it))+'</span></span></div>';
      });
      body+='</div>';
    }
    body+='</div>';
  });

  const bad=weakItems();
  const fix=bad.length?'<div class="sec">'+T("sec_fix")+'</div>'+
    '<div class="fixrow"><span>'+esc(T("fix_count",bad.length))+'</span>'+
    '<button class="segb on" id="fixgo">'+T("fix_go")+'</button></div>':"";
  const lv2=fix+'<div class="sec">'+T("sec_levels")+'</div><div class="minilvls">'+["A1","A2","B1"].map(l=>{
    const pc=levelPc(l);
    return '<div class="minilvl"><span class="mlk">'+l+'</span><span class="mlbar"><i style="width:'+pc+'%"></i></span><span class="mlv">'+pc+'%</span></div>';
  }).join("")+'</div>';

  const opts=[["few",T("s_rare")],["some",T("s_some")],["off",T("s_never")]].map(([k,l])=>
    '<button class="segb'+(S.typing===k?" on":"")+'" data-typ="'+k+'">'+l+'</button>').join("");
  const aopts=[["on",T("s_on")],["off",T("s_off")]].map(([k,l])=>
    '<button class="segb'+((S.audio||"on")===k?" on":"")+'" data-aud="'+k+'">'+l+'</button>').join("");
  const lopts=[["en",T("s_en")],["sv",T("s_sv")]].map(([k,l])=>
    '<button class="segb'+(lang()===k?" on":"")+'" data-lang="'+k+'">'+l+'</button>').join("");
  const setts=(LC.uiLang?'<div class="setrow"><span>'+T("set_lang")+'</span><span class="seg">'+lopts+'</span></div>':"")+
    '<div class="setrow"><span>'+T("set_write")+'</span><span class="seg">'+opts+'</span></div>'+
    '<div class="setrow"><span>'+T("set_audio")+'</span><span class="seg">'+aopts+'</span></div>'+
    '<div class="savenote" id="savenote">'+storageLine()+'</div>'+
    '<div class="savenote" id="offnote">'+offlineLine()+'</div>'+
    '<div class="setrow"><span>'+T("set_prog")+'</span><span class="seg">'+
      '<button class="segb" id="pcopy">'+T("p_copy")+'</button>'+
      '<button class="segb" id="ppaste">'+T("p_paste")+'</button></span></div>'+
    '<div id="pbox"></div>';

  V().innerHTML='<div class="fadein">'+head+'<div class="pad">'+next+body+lv2+setts+
    '<div class="comingcard"><div class="grpic" style="--c:var(--h-violet);--cs:var(--hs-violet)">'+ico("sun")+'</div>'+
    '<div><b>'+T("coming_t")+'</b><p>'+esc(T("coming_b"))+'</p></div></div></div></div>';
  const gb=document.getElementById("goBtn"); if(gb)gb.onclick=()=>goCont(contTarget());
  const rb=document.getElementById("rvBtn"); if(rb)rb.onclick=()=>startDaily(false);
  const rm=document.getElementById("rvMore"); if(rm)rm.onclick=()=>startDaily(true);
  const fg=document.getElementById("fixgo");
  if(fg)fg.onclick=()=>startFix();
  V().querySelectorAll("[data-grp]").forEach(b=>b.onclick=()=>{const i=+b.dataset.grp;OPENG=OPENG===i?-1:i;viewHem()});
  V().querySelectorAll("[data-typ]").forEach(b=>b.onclick=()=>{S.typing=b.dataset.typ;save();viewHem();toast(T("t_saved"))});
  V().querySelectorAll("[data-aud]").forEach(b=>b.onclick=()=>{S.audio=b.dataset.aud;save();viewHem();toast(T("t_saved"))});
  const pc=document.getElementById("pcopy");
  if(pc)pc.onclick=async()=>{
    const code=exportCode();
    try{await navigator.clipboard.writeText(code);toast(T("p_copied"))}
    catch(e){document.getElementById("pbox").innerHTML='<textarea class="pta" readonly>'+esc(code)+'</textarea><div class="savenote">'+T("p_manual")+'</div>';
      const t=V().querySelector(".pta"); if(t){t.focus();t.select()}}
  };
  const pp=document.getElementById("ppaste");
  if(pp)pp.onclick=()=>{
    const box=document.getElementById("pbox");
    box.innerHTML='<textarea class="pta" id="pin" placeholder="'+T("p_here")+'"></textarea><button class="go sub" id="pgo">'+T("p_load")+'</button>';
    document.getElementById("pgo").onclick=()=>{
      const v=document.getElementById("pin").value;
      if(!v.trim())return;
      toast(importCode(v)?T("p_ok"):T("p_bad"));
      if(S.items)viewHem();
    };
  };
  V().querySelectorAll("[data-lang]").forEach(b=>b.onclick=()=>{S.lang=b.dataset.lang;save();render();toast(T("t_saved"))});
}

function viewOrd(){
  const words=allWords();
  const seen=words.filter(w=>rec(w.id)).length, solid=words.filter(w=>strength(w.id)>=2).length;
  V().innerHTML='<div class="fadein pad">'+
    '<div class="stats">'+
    '<div class="stat" style="--c:var(--h-blue)"><div class="k">'+T("o_met")+'</div><div class="v">'+seen+'</div></div>'+
    '<div class="stat" style="--c:var(--h-teal)"><div class="k">'+T("o_stick")+'</div><div class="v">'+solid+'</div></div>'+
    '<div class="stat" style="--c:var(--h-amber)"><div class="k">'+T("o_total")+'</div><div class="v">'+words.length+'</div></div></div>'+
    (triagePool().length?'<button class="go sub trstart" id="trstart">'+esc(T("tr_start",triagePool().length))+'</button>':"")+
    '<input class="vsearch" id="vq" placeholder="'+T("o_search")+'" autocomplete="off">'+
    '<div id="vlist"></div></div>';
  const draw=q=>{
    const f=words.filter(w=>!q||w.sv.includes(q)||w.en.toLowerCase().includes(q));
    document.getElementById("vlist").innerHTML=f.length?f.map(w=>{
      const s=strength(w.id);
      const d=(rec(w.id)||{}).dec;
      const tg=tagOf(w.sv);
      return '<div class="vrow">'+(audioOn()?spk(bare(w.sv)):"")+
        '<span class="vsv">'+esc(w.sv)+(tg?'<span class="vtag">'+esc(tg)+'</span>':"")+'</span>'+
        '<span class="ven">'+esc(w.en)+'</span>'+
        '<span class="pips'+(d?" dec":"")+'">'+[0,1,2].map(i=>'<span class="pip '+(s>i?"f":"")+'"></span>').join("")+'</span></div>';
    }).join(""):'<div class="empty">'+T("o_none")+'</div>';
  };
  draw("");
  const ts=document.getElementById("trstart"); if(ts)ts.onclick=()=>startTriage();
  document.getElementById("vq").oninput=e=>draw(e.target.value.toLowerCase().trim());
}

function renderModIntro(m){
  const p=modProgress(m), i=a1().indexOf(m), hue=HUES[(i<0?0:i)%5];
  let h='<div class="fadein pad" style="--c:var(--h-'+hue+');--cs:var(--hs-'+hue+')"><button class="backbtn" id="back"><span class="barr">←</span>'+T("back")+'</button>'+
    '<div class="introhead"><span class="mnum big">'+(i+1)+'</span><div><h2>'+esc(titleOf(m))+'</h2><p>'+esc(subOf(m))+'</p></div></div>';
  if(m.read){
    h+='<div class="sec">'+T("sec_first")+'</div>'+
      '<div class="passage">'+esc(m.read.sv).replace(/\n/g,"<br>")+
      (audioOn()?'<div class="pfoot">'+spk(m.read.sv)+'<span>'+T("read_again")+'</span></div>':"")+'</div>'+
      '<p class="firstnote">'+esc(T("first_note"))+'</p>';
  }
  h+='<div class="sec">'+T("sec_rules")+'</div>'+
    '<div class="gram"><p class="lead">'+esc(m.intro)+'</p>'+
    '<ul class="rules">'+m.rules.map(r=>'<li>'+esc(r)+'</li>').join("")+'</ul></div>';
  h+='<div class="sec">'+T("sec_examples")+'</div>';
  m.eg.forEach(e=>{
    let sv=esc(e.sv);
    (e.hl||[]).forEach(w=>{sv=sv.replace(new RegExp("\\b"+w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b"),"<u>"+w+"</u>")});
    if(e.bad)sv='<s>'+sv+'</s>';
    h+='<div class="eg'+(e.bad?" bad":"")+'">'+(e.bad?'<span class="xmark">✕</span>':"")+sv+
        (!e.bad&&audioOn()?spk(e.sv,"inline"):"")+'<span class="en">'+esc(e.en)+'</span></div>';
  });
  h+='<button class="go" id="startMod"><span>'+(p.done?T("resume"):T("begin"))+'</span><span class="goarr">→</span></button>'+
     '<div class="gohint">'+esc(T("d_of",p.done,p.total))+'</div></div>';
  V().innerHTML=h;
  document.getElementById("back").onclick=()=>go("kurs");
  document.getElementById("startMod").onclick=()=>{OPENMOD=null;startModule(m)};
}

const FILLER=LC.filler;
function toTiles(q){
  const need=q.sv.split(" ");
  const extra=shuffle(FILLER.filter(f=>!need.some(w=>w.toLowerCase()===f))).slice(0,2);
  return {t:"order",en:q.en,sv:q.sv,x:(q.x&&q.x.length?q.x:extra),id:q.id,mid:q.mid,why:q.why,vocab:q.vocab};
}
function typingRate(){return S.typing==="off"?0:S.typing==="some"?0.45:0.18}

function buildQ(it){
  const m=mod(it.mid);
  let q;
  if(it.kind==="tq"){const t=testById(it.id), x=mcq(t.raw);
    if(t.P)return {t:"read",p:t.P.sv,q:x.q,o:x.o,a:x.a,why:x.why,id:it.id,mid:it.mid};
    return {t:"choice",q:x.q,o:x.o,a:x.a,why:x.why,id:it.id,mid:it.mid};}
  if(it.kind==="rd"){const r=m.read.q[it.i];
    return {t:"read",p:m.read.sv,q:r.q,o:r.o,a:r.a,id:it.id,mid:it.mid};}
  if(it.kind==="dr"){q=Object.assign({},m.dr[it.i],{id:it.id,mid:it.mid})}
  else{
    const v=m.vocab[it.i], s=strength(it.id);
    if(s>=2&&Math.random()<typingRate()) q={t:"type",en:v[1],sv:v[0],id:it.id,mid:it.mid,vocab:true};
    else{
      /* options with no bracketed hints, all the same kind of word, so nothing gives it away */
      const ans=glossBare(v[1]), kind=wordKind((TAGS[v[0]]||[])[0]), seen=new Set([ans.toLowerCase()]), wrong=[];
      const pick=pool=>shuffle(pool).forEach(x=>{const g=glossBare(x[1]);if(wrong.length<3&&g&&!seen.has(g.toLowerCase())){seen.add(g.toLowerCase());wrong.push(g)}});
      const all=CH.flatMap(x=>x.vocab).filter(x=>x[0]!==v[0]);
      pick(all.filter(x=>wordKind((TAGS[x[0]]||[])[0])===kind)); if(wrong.length<3)pick(all);
      const opts=shuffle([ans].concat(wrong));
      q={t:"choice",q:v[0],o:opts,a:opts.indexOf(ans),why:v[0]+" means "+v[1]+".",id:it.id,mid:it.mid,vocab:true};
    }
  }
  if(q.t==="type"&&!q.vocab&&Math.random()>typingRate())q=toTiles(q);
  /* listen first: hear it with no text, then pick what it means */
  if(audioOn()&&q.t==="choice"&&q.vocab&&hasClip(q.q)&&Math.random()<0.3)q=Object.assign({},q,{hear:true});
  else if(q.t==="order"&&!q.vocab&&audioOn()&&hasClip(q.sv)&&Math.random()<0.3){
    const pool=shuffle(CH.flatMap(c=>c.dr).filter(d=>d.t==="order"&&d.en&&d.en!==q.en).map(d=>d.en)).slice(0,3);
    const opts=shuffle([q.en].concat(pool));
    q={t:"choice",hear:true,q:q.sv,o:opts,a:opts.indexOf(q.en),why:"“"+q.sv+"” means “"+q.en+"”",id:q.id,mid:q.mid};
  }
  else if(q.t==="order"&&!q.vocab&&audioOn()&&canSpeak()&&Math.random()<0.3)q=Object.assign({},q,{t:"listen"});
  return q;
}

function weakItems(){
  return allItems().filter(it=>{const r=rec(it.id);return r&&strength(it.id)<1});
}
function startFix(){
  const w=shuffle(weakItems()).slice(0,10);
  if(!w.length){toast(T("t_nothing"));return}
  SESS={q:w.map(buildQ),i:0,right:0,wrong:0,miss:[],title:T("sec_fix")};render();
}
function glossBare(s){return String(s).replace(/\s*\([^)]*\)/g,"").trim()}
function wordKind(p){return ({noun:"n",verb:"v",adjective:"a",number:"num",phrase:"ph"})[p]||"small"}
function startNext(){
  const t=contTarget(); if(t)return goCont(t);
  startDaily(dailyDone());
}
/* where "continue" takes you: the chapter you're in, at the next section you haven't finished */
function contTarget(){
  const last=S.lastch&&mod(S.lastch);
  const c=(last&&!modDone(last))?last:(CH.find(m=>modStarted(m)&&!modDone(m))||CH.find(m=>!modDone(m)));
  if(!c)return null;
  const cs=chState(c);
  const sec=!readDone(c)?"read":wordsPc(c)<0.999?"words":!cs.rules?"rules":practicePc(c)<0.999?"practice":!cs.norden?"norden":"test";
  return {c:c,sec:sec};
}
function secName(k){return T({read:"s_read",words:"s_words",rules:"s_rules",practice:"s_practice",norden:"s_norden",test:"s_test"}[k])}
function goCont(t){ if(!t)return go("kurs"); if(t.sec==="practice")return startPractice(t.c); openChapter(t.c,t.sec) }
/* today's review: a fixed daily amount, most overdue first; anything after that is a bonus */
const DAILY=15;
function todayKey(){const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()}
function dailyDone(){return !!(S.daily&&S.daily.d===todayKey()&&S.daily.done)}
function startDaily(bonus){
  const d=due().sort((a,b)=>rec(a.id).due-rec(b.id).due).slice(0,DAILY);
  if(!d.length){toast(T("t_nothing"));return}
  SESS={q:d.map(buildQ),i:0,right:0,wrong:0,miss:[],title:bonus?T("rv_more_t"):T("rv_today_t"),kind:"daily",bonus:!!bonus};render();window.scrollTo(0,0);
}
function startReview(n){
  const d=shuffle(due()).slice(0,n||10);
  if(!d.length){toast(T("t_nothing"));return}
  SESS={q:d.map(buildQ),i:0,right:0,wrong:0,miss:[],title:T("n_review")};render();
}
function startModule(m){
  const its=itemsOf(m);
  const unseen=its.filter(it=>!rec(it.id));
  const fresh=unseen.filter(x=>x.kind!=="rd").slice(0,7);
  const reading=unseen.filter(x=>x.kind==="rd").slice(0,3);
  const shaky=its.filter(it=>{const r=rec(it.id);return r&&strength(it.id)<1}).slice(0,6);
  const due_=its.filter(it=>{const r=rec(it.id);return r&&strength(it.id)>=1&&r.due<=now()}).slice(0,4);
  let pick=reading.concat(fresh.concat(shaky,due_).slice(0,9));
  if(!pick.length)pick=shuffle(its).slice(0,8);
  if(!pick.length){toast(T("t_moddone"));go("kurs");return}
  if(!S.mods[m.id])S.mods[m.id]={started:now()};
  SESS={q:pick.map(buildQ),i:0,right:0,wrong:0,miss:[],title:titleOf(m),mid:m.id};save();render();
}

function renderSession(){
  document.onkeydown=null;
  if(SESS.i>=SESS.q.length)return renderDone();
  const q=SESS.q[SESS.i], pc=Math.round(SESS.i/SESS.q.length*100);
  let body="";
  if(q.t==="listen"){
    const words=shuffle(q.sv.split(" ").concat(q.x||[]));
    body='<div class="lbl">'+T("l_listen")+'</div>'+
      '<div class="hearrow"><button class="hear" id="hear">'+SPKICON+'<span>'+T("hear")+'</span></button>'+
      '<button class="key" id="slow">'+T("slow")+'</button><button class="key" id="reveal">'+T("reveal")+'</button></div>'+
      '<div class="prompt reveal" id="rev" hidden>'+esc(q.en)+'</div>'+
      '<div class="drop" id="drop" data-ph="'+T("ph_tiles")+'"></div>'+
      '<div class="bank" id="bank">'+words.map(w=>'<button class="tile" data-w="'+esc(w)+'">'+esc(w)+'</button>').join("")+'</div>';
  } else if(q.t==="order"){
    const words=shuffle(q.sv.split(" ").concat(q.x||[]));
    body='<div class="lbl">'+T("l_build")+'</div><div class="prompt">'+esc(q.en)+(audioOn()&&canSpeak()?"":"")+'</div>'+
      '<div class="drop" id="drop" data-ph="'+T("ph_tiles")+'"></div>'+
      '<div class="bank" id="bank">'+words.map((w,i)=>'<button class="tile" data-w="'+esc(w)+'">'+esc(w)+'</button>').join("")+'</div>';
  } else if(q.t==="read"){
    body='<div class="lbl">'+T("l_read")+'</div>'+
      '<div class="passage">'+passageHTML(q.p)+'</div>'+
      '<div class="rq">'+esc(q.q)+'</div>'+
      '<div class="opts">'+q.o.map((o,i)=>'<button class="opt" data-o="'+i+'">'+esc(o)+'</button>').join("")+'</div>';
  } else if(q.t==="choice"){
    if(q.hear)body='<div class="lbl">'+T("l_hearpick")+'</div>'+
      '<div class="hearrow"><button class="hear" id="hear">'+SPKICON+'<span>'+T("hear")+'</span></button>'+
      '<button class="key" id="slow">'+T("slow")+'</button></div>'+
      '<div class="opts">'+q.o.map((o,i)=>'<button class="opt" data-o="'+i+'">'+esc(o)+'</button>').join("")+'</div>';
    else body='<div class="lbl">'+(q.vocab?T("l_mean"):T("l_choose"))+'</div><div class="prompt'+(q.vocab?" sv":"")+'">'+esc(q.q)+((q.vocab||svQuestion(q.q))&&audioOn()?spk(q.q,"pspk"):"")+'</div>'+
      '<div class="opts">'+q.o.map((o,i)=>'<button class="opt" data-o="'+i+'">'+esc(o)+'</button>').join("")+'</div>';
  } else if(q.t==="gender"){
    body='<div class="lbl">'+T("l_gender")+'</div><div class="prompt sv">'+esc(q.w)+(audioOn()?spk(q.w,"pspk"):"")+'</div>'+
      '<div class="opts dual"><button class="opt" data-o="0">'+LC.art[0]+' '+esc(q.w)+'</button><button class="opt" data-o="1">'+LC.art[1]+' '+esc(q.w)+'</button></div>';
  } else if(q.t==="fill"){
    body='<div class="lbl">'+T("l_fill")+'</div><div class="prompt sv">'+esc(q.sv)+'</div>'+
      '<div class="subtle">'+esc(q.en)+'</div>'+
      '<input class="tin" id="ti" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="'+T("ph_ans")+'">';
  } else {
    body='<div class="lbl">'+(q.vocab?T("ph_sv"):T("l_trans"))+'</div><div class="prompt">'+esc(q.en)+'</div>'+
      '<input class="tin" id="ti" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="'+T("ph_sv")+'">';
  }
  const typed=(q.t==="fill"||q.t==="type");
  if(q.t==="listen")setTimeout(()=>say(q.sv),320);
  if(q.hear)setTimeout(()=>say(q.q),320);
  const keys='<div class="keys">'+(typed?LC.keys.map(k=>'<button class="key" data-k="'+k+'">'+k+'</button>').join(""):"")+
    '<span class="kspacer"></span><button class="key" id="skip">'+T("skip")+'</button></div>';
  V().innerHTML='<div class="ex fadein pad"><button class="backbtn" id="sback"><span class="barr">←</span>'+(SESS.mid?T("t_tochapter"):T("back"))+'</button><div class="exhead"><span>'+esc(SESS.title)+'</span><span>'+(SESS.i+1)+' / '+SESS.q.length+'</span></div>'+
    '<div class="extop"><i style="width:'+pc+'%"></i></div>'+body+
    '<div id="errslot"></div>'+
    ((q.t==="order"||q.t==="listen"||typed)?'<button class="go" id="chk">'+T("check")+'</button>':
     (q.t==="choice"||q.t==="gender"||q.t==="read")?'<button class="go dim" id="chk">'+T("check")+'</button>':"")+keys+'</div>';
  wire(q);
}

function wire(q){
  const sb=document.getElementById("sback");
  if(sb)sb.onclick=()=>{const m=SESS&&SESS.mid?mod(SESS.mid):null;SESS=null;document.onkeydown=null;if(m)openChapter(m);else go("hem")};
  const skip=document.getElementById("skip");
  if(skip)skip.onclick=()=>{grade(q.id,0);SESS.wrong++;noteMiss(q,T("skipped"));showFb(q,{r:"no",a:correctOf(q)},true)};
  document.querySelectorAll(".key[data-k]").forEach(b=>b.onclick=()=>{
    const ti=document.getElementById("ti"); if(!ti)return;
    const s=ti.selectionStart??ti.value.length, e=ti.selectionEnd??s;
    ti.value=ti.value.slice(0,s)+b.dataset.k+ti.value.slice(e);
    ti.focus(); ti.setSelectionRange(s+1,s+1);
  });
  if(q.hear){
    document.getElementById("hear").onclick=()=>say(q.q);
    document.getElementById("slow").onclick=()=>say(q.q,0.62);
  }
  if(q.t==="listen"){
    document.getElementById("hear").onclick=()=>say(q.sv);
    document.getElementById("slow").onclick=()=>say(q.sv,0.62);
    document.getElementById("reveal").onclick=()=>{const r=document.getElementById("rev");if(r)r.hidden=false};
  }
  if(q.t==="order"||q.t==="listen"){
    const drop=document.getElementById("drop"), bank=document.getElementById("bank");
    bank.querySelectorAll(".tile").forEach(src=>{
      src.onclick=()=>{
        if(src.classList.contains("spent"))return;
        src.classList.add("spent");
        const t=document.createElement("button");
        t.className="tile placed"; t.dataset.w=src.dataset.w; t.textContent=src.dataset.w;
        t.onclick=()=>{t.remove();src.classList.remove("spent")};
        drop.appendChild(t);
      };
    });
    document.getElementById("chk").onclick=()=>{
      const got=[...drop.querySelectorAll(".tile")].map(t=>t.dataset.w).join(" ");
      if(!got)return showErr(T("e_build"));
      submit(q,got);
    };
  } else if(q.t==="choice"||q.t==="gender"||q.t==="read"){
    let picked=null; const chk=document.getElementById("chk");
    document.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{
      picked=+b.dataset.o;
      document.querySelectorAll(".opt").forEach(x=>x.classList.toggle("picked",x===b));
      chk.classList.remove("dim");
    });
    chk.onclick=()=>{
      if(picked==null)return showErr(T("t_pick"));
      const i=picked, ok=i===q.a;
      chk.remove();
      document.querySelectorAll(".opt").forEach((x,j)=>{x.classList.remove("picked");if(j===q.a)x.classList.add("right");else if(j===i&&!ok)x.classList.add("wrong");x.onclick=null});
      grade(q.id,ok?2:0);
      if(ok)SESS.right++;else{SESS.wrong++;noteMiss(q,q.o?q.o[i]:LC.art[i]+" "+q.w)}
      showFb(q,{r:ok?"ok":"no",a:correctOf(q)});
    };
  } else {
    const ti=document.getElementById("ti");
    if(ti){ti.focus();ti.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();e.stopPropagation();const c=document.getElementById("chk");if(c)c.click()}}}
    document.getElementById("chk").onclick=()=>submit(q,ti.value);
  }
}
function correctOf(q){
  if(q.t==="gender")return LC.art[q.a]+" "+q.w;
  if(q.t==="choice"||q.t==="read")return q.o[q.a];
  if(q.t==="fill")return q.a||"";
  return q.sv||q.a||"";
}
function answersOf(q){
  if(q.t==="fill")return [q.a].concat(q.alt||[]).filter(Boolean);
  return [q.sv||q.a].concat(q.alt||[]).filter(Boolean);
}
/* the full Swedish sentence behind a question, if there is one */
const SV_HINT=LC.hint;
const EN_HINT=/\b(the|is|are|a|an|of|which|what|does|do|you|it|this|word|means?|correct|sentence)\b/gi;
function svFromQ(qt,ans){
  qt=String(qt||""); ans=String(ans||"");
  const core=qt.replace(/\s*\([^)]*\)/g,"");
  if(/_{2,}/.test(core)){
    let full=core.replace(/_{2,}/,ans).trim();
    if(full.includes("→"))full=full.split("→").pop().trim();
    const sv=(full.match(SV_HINT)||[]).length, en=(full.match(EN_HINT)||[]).length;
    return en>sv?"":full;
  }
  if(/^\s*[“"]/.test(qt)||/^\s*(which is correct|which sentence is (correct|right)|which one is right)/i.test(qt)||(qt.includes("→")&&!/[“"]/.test(qt))){
    const sv=(ans.match(SV_HINT)||[]).length, en=(ans.match(EN_HINT)||[]).length;
    return en>sv?"":ans;
  }
  return "";
}
function svQuestion(qt){ /* a question written in Swedish, with no blank */
  qt=String(qt||""); if(/_{2,}/.test(qt)||qt.includes("→"))return false;
  const sv=(qt.match(SV_HINT)||[]).length, en=(qt.match(EN_HINT)||[]).length; return sv>en;
}
function swedishOf(q){
  if(q.t==="fill")return (q.sv||"").replace(/_+/, q.a||"");
  if(q.t==="gender")return LC.art[q.a]+" "+q.w;
  if(q.t==="choice")return (q.vocab||q.hear)?q.q:svFromQ(q.q,q.o[q.a]);
  if(q.t==="read")return "";
  return q.sv||"";
}
function noteMiss(q,given){
  SESS.miss.push({prompt:(q.t==="choice"&&q.vocab)||q.t==="read"?q.q:(q.en||q.q||q.sv||q.w),given:given,right:correctOf(q),why:q.why||""});
}
function showErr(m){document.getElementById("errslot").innerHTML='<div class="err">'+esc(m)+'</div>'}

async function submit(q,given){
  const answers=answersOf(q);
  const r=check(given,answers);
  if(r.r==="empty")return showErr(T("e_ans"));
  if(r.r==="ok"||r.r==="accent"){grade(q.id,2);SESS.right++;return showFb(q,r)}
  if(r.r==="near"){grade(q.id,1);SESS.right++;return showFb(q,r)}
  if(q.t==="type"&&!q.vocab&&sample){
    const btn=document.getElementById("chk"); if(btn){btn.innerHTML='<span class="spin"></span>';btn.onclick=null}
    const v=await askClaude(given,answers[0],q.en);
    if(v&&v.ok){grade(q.id,2);SESS.right++;return showFb(q,{r:"alt",a:answers[0],note:v.note})}
    if(v&&v.note)r.note=v.note;
  }
  grade(q.id,0);SESS.wrong++;noteMiss(q,given);showFb(q,r);
}

function showFb(q,r,skipped){
  const kind=(r.r==="ok"||r.r==="alt")?"ok":(r.r==="accent"||r.r==="near"||r.r==="order")?"near":"no";
  const head={ok:T("f_right"),alt:T("f_alt"),accent:T("f_spell"),near:T("f_near"),order:T("f_order"),no:skipped?T("f_answer"):T("f_wrong")}[r.r]||T("f_wrong");
  const why=r.note||q.why||"";
  const show=r.r!=="ok";
  V().querySelectorAll(".go,.keys").forEach(b=>b.remove());
  document.getElementById("errslot").innerHTML=
    '<div class="fb '+kind+'"><span class="fbic">'+(kind==="ok"?"✓":kind==="near"?"~":"✕")+'</span>'+
    '<span class="fbtx"><b>'+esc(head)+'</b>'+
    (show&&r.a?'<span class="corr">'+esc(r.a)+((audioOn()&&swedishOf(q))?spk(bare(swedishOf(q)),"inline"):"")+'</span>':(!show&&swedishOf(q)&&q.t!=="gender"&&!(q.t==="choice"&&q.vocab&&!q.hear)?'<span class="corr">'+esc(cleanSay(swedishOf(q)))+(audioOn()?spk(swedishOf(q),"inline"):"")+'</span>':""))+
    (why?'<span class="why">'+esc(why)+'</span>':"")+'</span></div>'+
    '<button class="go" id="nx"><span>'+T("next")+'</span><span class="goarr">→</span></button>'+
    (kind==="ok"&&q.id&&!skipped?'<button class="linkbtn guess" id="guess">'+T("g_guess")+'</button>':"");
  if(audioOn()){const t=swedishOf(q); if(t)say(bare(t))}
  const nx=document.getElementById("nx");
  const adv=()=>{document.onkeydown=null;SESS.i++;render()};
  nx.onclick=adv;
  const gb=document.getElementById("guess");
  if(gb)gb.onclick=()=>{ if(regradeGuess(q.id)){SESS.right--;SESS.wrong++;noteMiss(q,T("g_guessed"))} gb.outerHTML='<p class="guessed">'+esc(T("g_noted"))+'</p>'; };
  setTimeout(()=>{nx.focus();document.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();adv()}}},120);
}

function renderDone(){
  document.onkeydown=null;
  const t=SESS.right+SESS.wrong, pc=t?Math.round(SESS.right/t*100):0;
  const m=SESS.mid?mod(SESS.mid):null, fin=m&&modDone(m), miss=SESS.miss;
  let h='<div class="fadein"><div class="donescene"></div><div class="donewrap pad">'+
    '<div class="ringwrap">'+ring(pc,124,9,pc>=80?"teal":pc>=50?"amber":"coral")+
    '<div class="ringin"><b>'+SESS.right+'/'+t+'</b><span>'+pc+'%</span></div></div>'+
    '<div class="donetx">'+(pc>=80?T("d_great"):pc>=50?T("d_soon"):T("d_again"))+'</div>';

  if(miss.length){
    h+='<div class="sec" style="text-align:left">'+T("sec_wrong")+'</div>';
    miss.forEach(x=>{
      h+='<div class="misscard"><div class="missq">'+esc(x.prompt)+'</div>'+
        '<div class="missline"><span class="mx">✕</span><span class="mgiven">'+esc(x.given)+'</span></div>'+
        '<div class="missline"><span class="mc">✓</span><span class="mright">'+esc(x.right)+'</span></div>'+
        (x.why?'<div class="misswhy">'+esc(x.why)+'</div>':"")+'</div>';
    });
  } else if(t) h+='<div class="fincard ok"><b>'+T("d_clean")+'</b><p>'+T("d_clean_b")+'</p></div>';
  if(SESS.kind==="daily"){
    S.daily={d:todayKey(),done:true}; save();
    const left=due().length;
    h+='<p class="rvleft">'+(left?T("rv_left",left):T("rv_clear"))+'</p>';
  }
  h+='<button class="go" id="again"><span>'+(SESS.kind==="daily"?T("rv_more",Math.min(DAILY,due().length)):SESS.kind==="practice"||SESS.kind==="words"||SESS.kind==="left"?T("d_more"):SESS.kind==="read"?T("d_reread"):T("go"))+'</span><span class="goarr">→</span></button>'+
     '<button class="go sub" id="home">'+(SESS.mid?T("t_tochapter"):T("back"))+'</button></div></div>';
  V().innerHTML=h;
  const back=SESS.mid?mod(SESS.mid):null;
  const kind=SESS.kind;
  const ag=document.getElementById("again"); if(kind==="daily"&&!due().length)ag.style.display="none";
  ag.onclick=()=>{SESS=null;
    if(back&&kind==="practice")return startPractice(back);
    if(back&&kind==="words")return startWords(back);
    if(back&&kind==="left")return leftovers(back).length?startLeftovers(back):openChapter(back);
    if(back&&kind==="read")return openChapter(back,"read");
    if(kind==="daily")return startDaily(true);
    startNext()};
  document.getElementById("home").onclick=()=>{if(back){SESS=null;openChapter(back)}else go("hem")};
  applyUpdate();
}

document.getElementById("nav").addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(b)go(b.dataset.tab)});
document.addEventListener("click",e=>{const c=e.target.closest("[data-mod]");if(c){openChapter(mod(c.dataset.mod))}});
document.getElementById("themebtn").onclick=()=>{
  S.theme=S.theme==="dark"?"light":"dark";
  document.documentElement.setAttribute("data-theme",S.theme);save();
};

document.addEventListener("click",e=>{const s=e.target.closest("[data-say]");if(s){e.stopPropagation();say(s.dataset.say)}},true);

let PENDING_RELOAD=false;
function applyUpdate(){ if(PENDING_RELOAD){PENDING_RELOAD=false;location.reload()} }
try{
  if("serviceWorker" in navigator){
    navigator.serviceWorker.register("sw.js",{scope:"./"}).then(reg=>{
      const poke=()=>{try{reg.update()}catch(e){}};
      setInterval(poke,30*60*1000);
      window.addEventListener("focus",poke);
    }).catch(()=>{});
    let refreshing=false;
    navigator.serviceWorker.addEventListener("controllerchange",()=>{
      if(refreshing)return; refreshing=true;
      if(typeof SESS!=="undefined"&&SESS){PENDING_RELOAD=true;try{toast(T("t_updated"))}catch(e){}}
      else location.reload();
    });
  }
}catch(e){}

(async()=>{
  initVoice();
  const t=setTimeout(()=>{if(!booted){booted=true;render()}},10000);
  await load();
  seedChapterOne();
  clearTimeout(t);
  if(!booted){booted=true;
    if(S.theme)document.documentElement.setAttribute("data-theme",S.theme);
    if(!S.typing)S.typing="few";
    if(!S.audio)S.audio="on";
    if(!S.started){S.started=now();}
    save();render();
  }
})();
