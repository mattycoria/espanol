/* ---------- chapters: overview, sections, test ---------- */
let CHSEC=null, TEST=null, LEAVE=false;
const PASSMARK=27, TESTLEN=30;
const TICK='<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5.5 5.5L20 6"/></svg>';
function chHue(c){return HUES[(c.n-1)%5]}
function chSub(c){return lang()==="sv"?(c.en||""):(c.sub||c.sv)}
function testRec(c){return (S.tests||{})[c.id]||null}
function openChapter(c,sec){OPENMOD=c;CHSEC=sec||null;SESS=null;TEST=null;S.lastch=c.id;save();render();window.scrollTo(0,0)}

function viewKurs(){
  const passed=CH.filter(modDone).length;
  let h='<div class="fadein pad"><p class="firstnote" style="margin:14px 0 4px">'+esc(T("k_note",passed,CH.length))+'</p>';
  CH.forEach(c=>{
    const t=testRec(c), done=modDone(c), st=modStarted(c), hue=chHue(c);
    const pc=Math.round((practicePc(c)*0.5+wordsPc(c)*0.5)*100);
    h+='<button class="card mrow '+(done?"done":st?"now":"")+'" data-mod="'+c.id+'" style="--c:var(--h-'+hue+');--cs:var(--hs-'+hue+')">'+
      '<span class="mnum">'+(done?TICK:c.n)+'</span><span class="mgrow">'+
      '<h3>'+esc(titleOf(c))+'</h3><p>'+esc(chSub(c))+'</p>'+
      (done?'':'<span class="mbar"><i style="width:'+pc+'%"></i></span>')+'</span>'+
      '<span class="mpc">'+(done?'<span class="stampmini">'+T("k_passed_s")+'</span>':t?t.best+'/'+TESTLEN:pc?pc+'%':'')+'</span></button>';
  });
  h+='<div class="sec">'+T("sec_later")+'</div>';
  SOON.forEach(s=>{h+='<div class="card soonc"><h3>'+esc(titleOf(s))+'<span class="soon">'+s.lvl+'</span></h3><p>'+esc(subOf(s))+'</p></div>'});
  V().innerHTML=h+'</div>';
}

function secRow(k,num,title,sub,state,extra){
  return '<button class="card secrow'+(state==="done"?" done":"")+'" data-sec="'+k+'">'+
    '<span class="secn">'+(state==="done"?TICK:num)+'</span>'+
    '<span class="mgrow"><b>'+esc(title)+'</b><span class="secsub">'+esc(sub)+'</span>'+(extra||"")+'</span>'+
    '<span class="chev">›</span></button>';
}
function bar(pc){return '<span class="mbar"><i style="width:'+Math.round(pc*100)+'%"></i></span>'}

function renderChapter(c){
  if(CHSEC==="read")return secRead(c);
  if(CHSEC==="words")return secWords(c);
  if(CHSEC==="rules")return secRules(c);
  if(CHSEC==="norden")return secNorden(c);
  if(CHSEC==="use")return secUse(c);
  if(CHSEC==="test")return secTest(c);
  const cs=chState(c), t=testRec(c), hue=chHue(c), done=modDone(c);
  const wp=wordsPc(c), pp=practicePc(c);
  let h='<div class="fadein pad" style="--c:var(--h-'+hue+');--cs:var(--hs-'+hue+')"><button class="backbtn" id="back"><span class="barr">←</span>'+T("all_ch")+'</button>'+
    '<div class="introhead"><span class="mnum big">'+c.n+'</span><div><h2>'+esc(titleOf(c))+'</h2><p>'+esc(chSub(c))+'</p></div></div>';
  if(done)h+='<div class="stamp"><b>'+T("k_passed")+'</b></div>';
  h+=secRow("read",1,T("s_read"),c.read.t,readDone(c)?"done":"")+
    secRow("words",2,T("s_words"),T("s_words_n",c.vocab.length,Math.round(wp*100)),wp>=0.999?"done":"",bar(wp))+
    secRow("rules",3,T("s_rules"),T("s_rules_b"),cs.rules?"done":"")+
    secRow("practice",4,T("s_practice"),T("s_practice_n",Math.round(pp*100)),pp>=0.999?"done":"",bar(pp))+
    secRow("norden",5,T("s_norden"),c.norden.t,cs.norden?"done":"")+
    secRow("use",6,T("s_use"),T("s_use_b"),cs.use?"done":"")+
    secRow("test",7,T("s_test"),t?T("s_test_best",t.best,TESTLEN,t.n):T("s_test_b",TESTLEN,PASSMARK),done?"done":"")+
    (done&&leftovers(c).length?secRow("left","+",T("s_left"),T("s_left_b"),""):"");
  h+='</div>';
  V().innerHTML=h;
  document.getElementById("back").onclick=()=>go("kurs");
  V().querySelectorAll("[data-sec]").forEach(b=>b.onclick=()=>{
    const k=b.dataset.sec;
    if(k==="practice")return startPractice(c);
    if(k==="left")return startLeftovers(c);
    CHSEC=k;render();window.scrollTo(0,0);
  });
}
function secHead(c,title){
  const hue=chHue(c);
  return '<div class="fadein pad" style="--c:var(--h-'+hue+');--cs:var(--hs-'+hue+')"><button class="backbtn" id="back"><span class="barr">←</span>'+T("t_tochapter")+'</button>'+
    '<div class="sechead"><span>'+esc(titleOf(c))+'</span><h2>'+esc(title)+'</h2></div>';
}
function wireBack(){document.getElementById("back").onclick=()=>{CHSEC=null;render();window.scrollTo(0,0)}}

function secRead(c){
  const showEn=!!(chState(c).showEn);
  let h=secHead(c,T("s_read"))+'<h3 class="ptitle">'+esc(c.read.t)+'</h3>'+
    '<div class="passage">'+passageHTML(c.read.sv)+'</div>'+
    '<button class="linkbtn" id="ent">'+(showEn?T("r_hide_en"):T("r_show_en"))+'</button>'+
    (showEn?'<div class="passage en">'+esc(c.read.en).replace(/\n/g,"<br>")+'</div>':"")+
    '<button class="go" id="rq"><span>'+T("r_questions",c.read.q.length)+'</span><span class="goarr">→</span></button>'+
    '<p class="firstnote">'+esc(T("r_note"))+'</p></div>';
  V().innerHTML=h; wireBack();
  document.getElementById("ent").onclick=()=>{chState(c).showEn=!showEn;save();secRead(c)};
  document.getElementById("rq").onclick=()=>startReadQs(c);
}

function secWords(c){
  let h=secHead(c,T("s_words"));
  if(c.pic&&PICS[c.pic])h+=picHTML(c.pic);
  h+='<button class="go" id="wp"><span>'+T("w_practise")+'</span><span class="goarr">→</span></button>'+
     '<button class="go sub" id="wc">'+T("w_cards")+'</button><div class="sec">'+T("w_list")+'</div><div>';
  c.vocab.forEach(v=>{
    const id="v:"+v[0], s=strength(id), d=(rec(id)||{}).dec, tg=tagOf(v[0]);
    h+='<div class="vrow">'+(audioOn()?spk(bare(v[0])):"")+
      '<span class="vsv">'+esc(v[0])+(tg?'<span class="vtag">'+esc(tg)+'</span>':"")+'</span>'+
      '<span class="ven">'+esc(v[1])+'</span>'+
      '<span class="pips'+(d?" dec":"")+'">'+[0,1,2].map(i=>'<span class="pip '+(s>i?"f":"")+'"></span>').join("")+'</span></div>';
  });
  V().innerHTML=h+'</div></div>'; wireBack();
  if(c.pic&&PICS[c.pic])wirePic(c.pic);
  document.getElementById("wp").onclick=()=>startWords(c);
  document.getElementById("wc").onclick=()=>{CARDS=null;newDeck(new Set(c.vocab.map(v=>v[0])),titleOf(c));OPENMOD=null;CHSEC=null;TAB="kort";render();window.scrollTo(0,0)};
}

function secRulesFlat(c){
  markSec(c,"rules");
  let h=secHead(c,T("s_rules"))+'<div class="gram"><p class="lead">'+esc(c.intro)+'</p>'+
    '<ul class="rules">'+c.rules.map(r=>'<li>'+esc(r)+'</li>').join("")+'</ul></div><div class="sec">'+T("sec_examples")+'</div>';
  c.eg.forEach(e=>{
    let sv=esc(e.sv);
    (e.hl||[]).forEach(w=>{sv=sv.replace(new RegExp("(^|[^\\w"+LC.wchars+"])("+w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")(?![\\w"+LC.wchars+"])"),"$1<u>$2</u>")});
    if(e.bad)sv='<s>'+sv+'</s>';
    h+='<div class="eg'+(e.bad?" bad":"")+'">'+(e.bad?'<span class="xmark">✕</span>':"")+sv+
      (!e.bad&&audioOn()?spk(e.sv,"inline"):"")+'<span class="en">'+esc(e.en)+'</span></div>';
  });
  h+='<button class="go" id="pr"><span>'+T("s_practice")+'</span><span class="goarr">→</span></button></div>';
  V().innerHTML=h; wireBack();
  document.getElementById("pr").onclick=()=>startPractice(c);
}

function secNorden(c){
  markSec(c,"norden");
  let h=secHead(c,T("s_norden"))+'<h3 class="ptitle">'+esc(c.norden.t)+'</h3><div class="norden">'+
    c.norden.p.map(p=>'<p>'+esc(p)+'</p>').join("")+'</div>'+
    '<button class="go sub" id="nb">'+T("back")+'</button></div>';
  V().innerHTML=h; wireBack();
  document.getElementById("nb").onclick=()=>{CHSEC=null;render();window.scrollTo(0,0)};
}

function secUse(c){
  const cs=chState(c);
  let h=secHead(c,T("s_use"))+'<p class="usetask">'+esc(c.use.t)+'</p>'+
    '<textarea class="pta usebox" id="ub" placeholder="'+T("u_ph")+'">'+esc(cs.useText||"")+'</textarea>'+
    '<div class="keys">'+LC.keys.map(k=>'<button class="key" data-k="'+k+'">'+k+'</button>').join("")+'<span class="kspacer"></span></div>'+
    '<button class="linkbtn" id="um">'+(cs.showModel?T("u_hide"):T("u_model"))+'</button>'+
    (cs.showModel?'<div class="passage">'+passageHTML(c.use.m)+'</div>':"")+
    '<p class="firstnote">'+esc(T("u_note"))+'</p></div>';
  V().innerHTML=h; wireBack();
  const ub=document.getElementById("ub");
  let t=null;
  ub.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{cs.useText=ub.value;if(ub.value.trim().length>20)cs.use=cs.use||now();save()},500)};
  V().querySelectorAll(".key[data-k]").forEach(b=>b.onclick=()=>{
    const s=ub.selectionStart??ub.value.length, e=ub.selectionEnd??s;
    ub.value=ub.value.slice(0,s)+b.dataset.k+ub.value.slice(e); ub.focus(); ub.setSelectionRange(s+1,s+1); ub.oninput();
  });
  document.getElementById("um").onclick=()=>{cs.useText=ub.value;cs.showModel=!cs.showModel;save();secUse(c)};
}

function secTest(c){
  const t=testRec(c);
  let h=secHead(c,T("s_test"))+'<div class="gram"><p class="lead">'+esc(T("t_intro",TESTLEN,PASSMARK))+'</p>'+
    '<ul class="rules"><li>'+esc(T("t_r1"))+'</li><li>'+esc(T("t_r2"))+'</li><li>'+esc(T("t_r3"))+'</li></ul></div>';
  if(t)h+='<div class="'+(t.pass?"stamp":"fincard")+'"><b>'+(t.pass?T("k_passed"):T("t_notyet"))+'</b><span>'+esc(T("t_hist",t.best,t.last,t.n))+'</span></div>';
  h+='<button class="go" id="ts"><span>'+(t?T("t_again"):T("t_start"))+'</span><span class="goarr">→</span></button></div>';
  V().innerHTML=h; wireBack();
  document.getElementById("ts").onclick=()=>startTest(c);
}

/* ---------- sessions tied to a chapter ---------- */
function chSession(c,items,title,kind){
  if(!items.length){toast(T("t_nothing"));return}
  S.lastch=c.id; if(!S.mods[c.id])S.mods[c.id]={started:now()};
  OPENMOD=null; CHSEC=null;
  SESS={q:items.map(buildQ),i:0,right:0,wrong:0,miss:[],title:title,mid:c.id,kind:kind};save();render();window.scrollTo(0,0);
}
function startReadQs(c){
  markSec(c,"read");
  chSession(c,itemsOf(c).filter(x=>x.kind==="rd"),T("s_read"),"read");
}
function pickFrom(its,n){
  const unseen=its.filter(it=>!rec(it.id));
  const shaky=its.filter(it=>rec(it.id)&&strength(it.id)<1);
  const due_=its.filter(it=>rec(it.id)&&strength(it.id)>=1&&rec(it.id).due<=now());
  let pick=unseen.slice(0,Math.ceil(n*0.6)).concat(shaky,due_);
  pick=Array.from(new Set(pick)).slice(0,n);
  if(pick.length<n)pick=pick.concat(shuffle(its.filter(x=>!pick.includes(x))).slice(0,n-pick.length));
  return shuffle(pick);
}
function startPractice(c){
  const dr=itemsOf(c).filter(x=>x.kind==="dr"), vo=itemsOf(c).filter(x=>x.kind==="vo");
  chSession(c,pickFrom(dr,8).concat(pickFrom(vo,3)),T("s_practice"),"practice");
}
function startWords(c){
  chSession(c,pickFrom(itemsOf(c).filter(x=>x.kind==="vo"),12),T("s_words"),"words");
}

/* ---------- the chapter test ---------- */
function startTest(c){
  const old=testRec(c)||{}, ps=c.test.p;
  const tq=S.tq||{}, fresh=i=>ps[i].q.filter((x,j)=>!tq[c.id+"#p"+i+"_"+j]).length;
  let pi=Math.floor(Math.random()*ps.length);
  if(ps.length>1&&pi===old.lastp)pi=(pi+1)%ps.length;
  if(ps.length>1&&!fresh(pi)&&fresh((pi+1)%ps.length))pi=(pi+1)%ps.length;
  const P=ps[pi];
  const pq=P.q.map((x,j)=>Object.assign(mcq(x),{p:P,id:c.id+"#p"+pi+"_"+j}));
  const others=CH.filter(x=>x!==c&&modDone(x));
  const cum=others.length?shuffle(others.flatMap(x=>x.test.q.map((q,i)=>({q,ch:x,id:x.id+"#t"+i})))).slice(0,4).map(o=>Object.assign(mcq(o.q),{from:o.ch,id:o.id})):[];
  const pool=c.test.q.map((q,i)=>({q,id:c.id+"#t"+i})), rank=o=>!tq[o.id]?0:!tq[o.id].ok?1:2;
  const ordered=[0,1,2].flatMap(r=>shuffle(pool.filter(o=>rank(o)===r)));
  const own=ordered.slice(0,TESTLEN-pq.length-cum.length).map(o=>Object.assign(mcq(o.q),{id:o.id}));
  TEST={c,pi,qs:pq.concat(shuffle(own.concat(cum))),i:0,ans:[]};
  LEAVE=false; OPENMOD=null; CHSEC=null; S.lastch=c.id; render(); window.scrollTo(0,0);
}
function renderTest(){
  document.onkeydown=null;
  if(TEST.result)return renderTestResult();
  if(TEST.i>=TEST.qs.length)return finishTest();
  const q=TEST.qs[TEST.i], pc=Math.round(TEST.i/TEST.qs.length*100), sel=TEST.ans[TEST.i];
  let h='<div class="ex fadein pad"><div class="exhead"><span>'+esc(T("t_head",titleOf(TEST.c)))+'</span><span>'+(TEST.i+1)+' / '+TEST.qs.length+'</span></div>'+
    '<div class="extop"><i style="width:'+pc+'%"></i></div>';
  if(q.p)h+='<div class="lbl">'+esc(q.p.t)+'</div><div class="passage test">'+esc(q.p.sv).replace(/\n/g,"<br>")+'</div>';
  else if(q.from)h+='<div class="lbl">'+esc(T("t_from",q.from.n))+'</div>';
  const last=TEST.i===TEST.qs.length-1, has=sel!=null;
  h+='<div class="rq">'+esc(q.q)+'</div><div class="opts">'+
    q.o.map((o,i)=>'<button class="opt'+(sel===i?" picked":"")+'" data-o="'+i+'">'+esc(o)+'</button>').join("")+'</div>'+
    '<div class="tnav">'+(TEST.i>0?'<button class="key" id="tprev">'+T("t_prev")+'</button>':'<span></span>')+
    '<button class="go tnext'+(has?"":" dim")+'" id="tnext"><span>'+(last?T("t_finish"):T("t_next"))+'</span><span class="goarr">→</span></button></div>'+
    '<div class="tleave">'+(LEAVE
      ?'<p>'+esc(T("t_leave_q"))+'</p><div class="tleaveb"><button class="key" id="tstay">'+T("t_stay")+'</button><button class="key warn" id="tgo">'+T("t_leave_yes")+'</button></div>'
      :'<button class="linkbtn" id="tquit">'+T("t_quit")+'</button>')+'</div></div>';
  V().innerHTML=h;
  V().querySelectorAll(".opt").forEach(b=>b.onclick=()=>{
    TEST.ans[TEST.i]=+b.dataset.o;
    V().querySelectorAll(".opt").forEach(x=>x.classList.toggle("picked",x===b));
    const nb=document.getElementById("tnext"); nb.classList.remove("dim");
  });
  document.getElementById("tnext").onclick=()=>{
    if(TEST.ans[TEST.i]==null){toast(T("t_pick"));return}
    TEST.i++; LEAVE=false; render();
    const nx=TEST&&TEST.qs[TEST.i]; if(!(nx&&nx.p&&TEST.qs[TEST.i-1].p===nx.p))window.scrollTo(0,0);
  };
  const pv=document.getElementById("tprev"); if(pv)pv.onclick=()=>{TEST.i--;LEAVE=false;render()};
  const tq=document.getElementById("tquit"); if(tq)tq.onclick=()=>{LEAVE=true;renderTest()};
  const ts=document.getElementById("tstay"); if(ts)ts.onclick=()=>{LEAVE=false;renderTest()};
  const tg=document.getElementById("tgo"); if(tg)tg.onclick=()=>{const c=TEST.c; TEST=null; LEAVE=false; openChapter(c,"test")};
}
function finishTest(){
  const c=TEST.c, qs=TEST.qs, n=qs.filter((q,i)=>TEST.ans[i]===q.a).length, pass=n>=PASSMARK;
  const old=testRec(c)||{};
  qs.forEach((q,i)=>{ if(!q.id)return; const ok=TEST.ans[i]===q.a;
    if(!ok)grade(q.id,0); else { if(S.items[q.id])grade(q.id,2); else noteTq(q.id,true); } });
  S.tests=S.tests||{};
  S.tests[c.id]={best:Math.max(old.best||0,n),last:n,n:(old.n||0)+1,pass:!!(old.pass||pass),lastp:TEST.pi,at:now(),first:old.first||(pass?now():0)};
  save();
  TEST.result={n,pass}; renderTestResult(); window.scrollTo(0,0); applyUpdate();
}
function renderTestResult(){
  const c=TEST.c, qs=TEST.qs, n=TEST.result.n, pass=TEST.result.pass;
  const pc=Math.round(n/qs.length*100);
  let h='<div class="fadein"><div class="donescene"></div><div class="donewrap pad">'+
    '<div class="ringwrap">'+ring(pc,124,9,pass?"teal":n>=22?"amber":"coral")+
    '<div class="ringin"><b>'+n+'/'+qs.length+'</b><span>'+pc+'%</span></div></div>';
  h+=pass?'<div class="stamp big"><b>'+esc(T("t_pass",titleOf(c)))+'</b><span>'+esc(T("t_pass_b"))+'</span></div>'
        :'<div class="donetx">'+esc(T("t_fail",PASSMARK-n,PASSMARK))+'</div>';
  const wrong=qs.map((q,i)=>({q,g:TEST.ans[i]})).filter(x=>x.g!==x.q.a);
  if(wrong.length){
    h+='<div class="sec" style="text-align:left">'+T("sec_wrong")+'</div>';
    wrong.forEach(x=>{
      h+='<div class="misscard">'+(x.q.p?'<div class="missp">'+esc(x.q.p.t)+'</div>':x.q.from?'<div class="missp">'+esc(T("t_from",x.q.from.n))+'</div>':"")+
        '<div class="missq">'+esc(x.q.q)+'</div>'+
        '<div class="missline"><span class="mx">✕</span><span class="mgiven">'+esc(x.g==null?T("skipped"):x.q.o[x.g])+'</span></div>'+
        '<div class="missline"><span class="mc">✓</span><span class="mright">'+esc(x.q.o[x.q.a])+'</span></div>'+
        (x.q.why?'<div class="misswhy">'+esc(x.q.why)+'</div>':"")+'</div>';
    });
  }
  h+='<button class="go" id="tagain"><span>'+(pass?T("t_again"):T("t_retry"))+'</span><span class="goarr">→</span></button>'+
     '<button class="go sub" id="tback">'+T("t_tochapter")+'</button></div></div>';
  V().innerHTML=h;
  document.getElementById("tagain").onclick=()=>startTest(c);
  document.getElementById("tback").onclick=()=>{TEST=null;openChapter(c)};
}

/* leftovers: questions from a passed chapter's test that were wrong or never came up */
function startLeftovers(c){
  const tq=S.tq||{}, left=leftovers(c);
  const pick=shuffle(left.filter(t=>tq[t.id])).concat(shuffle(left.filter(t=>!tq[t.id]))).slice(0,10);
  chSession(c,pick.map(t=>({id:t.id,mid:c.id,kind:"tq"})),T("s_left"),"left");
}
/* one-off: the three chapter 1 questions missed on 25/11/26, from Guillermo's screenshot */
function seedChapterOne(){
  if(LC.code!=="sv"||S.seed1||!testRec(mod("k1")))return;
  const want=["Får man ha en katt i lägenheten?","Mattan ligger på ___. (the floor)","Which one is an ett-word?"];
  testIds(mod("k1")).forEach(t=>{ if(want.includes(t.raw[0]))grade(t.id,0) });
  S.seed1=1; save();
}
