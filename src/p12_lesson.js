/* ---------- step-by-step grammar lessons: guess, rule, do ---------- */
let LES=null; // {cid, i, st:{key:state}, mq:{key:shuffled}}

function fmtK(s){return esc(s).replace(/\{(en|ett|m|f|pl|own|other):([^}]+)\}/g,'<span class="k k-$1">$2</span>')}
function plainK(s){return String(s).replace(/\{\w+:([^}]+)\}/g,"$1")}

Object.assign(VIS,{
possGrid(){
  const rows=[["my","min","mitt","mina"],["your","din","ditt","dina"],["our","vår","vårt","våra"]];
  return '<table class="vgrid"><tr><th></th><th class="k-en">en</th><th class="k-ett">ett</th><th class="k-pl">plural</th></tr>'+
    rows.map(r=>'<tr><td class="vrow">'+r[0]+'</td><td class="k-en">'+r[1]+'</td><td class="k-ett">'+r[2]+'</td><td class="k-pl">'+r[3]+'</td></tr>').join("")+'</table>';
},
adjGrid(){
  const rows=[["big","stor","stort","stora","den stora bilen"],["new","ny","nytt","nya","det nya huset"],["small","liten","litet","små","den lilla stugan"]];
  return '<table class="vgrid"><tr><th></th><th class="k-en">en</th><th class="k-ett">ett</th><th class="k-pl">plural</th></tr>'+
    rows.map(r=>'<tr><td class="vrow">'+r[0]+'</td><td class="k-en">'+r[1]+'</td><td class="k-ett">'+r[2]+'</td><td class="k-pl">'+r[3]+'</td></tr>').join("")+
    '<tr class="vfix"><td class="vrow">with “the”</td><td colspan="3">always -a: den stora bilen, det nya huset</td></tr></table>';
},
sinChips(){
  const line=(parts)=>'<div class="cline">'+parts.map(p=>'<span class="chip'+(p[1]?" "+p[1]:"")+'">'+esc(p[0])+'</span>').join("")+'</div>';
  return '<div class="vchips">'+
    line([["Anna","co"],["ringer"],["sin","co"],["pappa"]])+'<p class="cnote">Same colour: sin points back to Anna.</p>'+
    line([["Anna","co"],["ringer"],["hennes","cx"],["pappa"]])+'<p class="cnote">Different colour: hennes points to someone else.</p></div>';
}
});

function mqOnce(k,x){return LES.mq[k]||(LES.mq[k]=mcq(x))}

function optsHTML(q,st,dual){
  return '<div class="opts'+(dual?" dual":"")+'">'+q.o.map((o,oi)=>{
    let cls="opt";
    if(st.done){ if(oi===q.a)cls+=" right"; else if(oi===st.p)cls+=" wrong"; }
    else if(oi===st.p)cls+=" picked";
    return '<button class="'+cls+'" data-o="'+oi+'"'+(st.done?" disabled":"")+'>'+esc(o)+'</button>';
  }).join("")+'</div>';
}
function fbHTML(ok,why,okText,noText,sv){
  return '<div class="fb '+(ok?"ok":"no")+'"><span class="fbic">'+(ok?"✓":"✕")+'</span><span class="fbtx"><b>'+esc(ok?okText:noText)+'</b>'+
    (sv?'<span class="corr">'+esc(cleanSay(sv))+(audioOn()?spk(sv,"inline"):"")+'</span>':"")+(why?'<span class="why">'+fmtK(why)+'</span>':"")+'</span></div>';
}
function chkBtn(k,dim){return '<button class="go lchk'+(dim?" dim":"")+'" data-chk="'+k+'">'+T("check")+'</button>'}

function paraTokens(c,paras){
  const ps=c.read.sv.split(/\n\n/);
  return paras.map(pi=>ps[pi].split(/\s+/).filter(Boolean));
}
function normW(w){return w.toLowerCase().replace(new RegExp("[^"+LC.letters+"]","g"),"")}

function taskHTML(c,i,ti,tk){
  const k=i+"_"+ti, st=LES.st[k]||{};
  let h='<div class="lq" data-k="'+k+'" data-t="'+tk.t+'">';
  if(tk.t==="mcq"){
    const q=mqOnce(k,tk.q);
    h+='<div class="lbl">'+T("l_try")+'</div><div class="rq">'+esc(q.q)+'</div>'+optsHTML(q,st)+
      (st.done?fbHTML(st.p===q.a,q.why,T("f_right"),T("f_wrong"),svFromQ(q.q,q.o[q.a])):chkBtn(k,st.p==null));
  }else if(tk.t==="build"){
    const tiles=LES.mq[k]||(LES.mq[k]=shufA(tk.tiles)), pick=st.pick||[];
    const ok=st.done&&pick.map(x=>tiles[x]).join(" ").toLowerCase()===tk.ans.join(" ").toLowerCase();
    h+='<div class="lbl">'+T("l_build")+'</div><div class="rq">'+esc(tk.prompt)+'</div>'+
      '<div class="bline'+(st.done?(ok?" ok":" no"):"")+'">'+(pick.length?pick.map((x,pi)=>'<button class="btile" data-pi="'+pi+'"'+(st.done?" disabled":"")+'>'+esc(tiles[x])+'</button>').join(""):'<span class="bph">'+T("l_build_ph")+'</span>')+'</div>';
    if(!st.done)h+='<div class="bpool">'+tiles.map((w,x)=>'<button class="btile'+(pick.includes(x)?" used":"")+'" data-x="'+x+'">'+esc(w)+'</button>').join("")+'</div>'+chkBtn(k,!pick.length);
    else h+=fbHTML(ok,tk.why,T("f_right"),T("f_wrong"),tk.ans.join(" "));
  }else if(tk.t==="find"){
    const paras=paraTokens(c,tk.paras), sel=st.sel||[];
    let n=0,total=0,hit=0,wrong=0;
    h+='<div class="lbl">'+T("l_find")+'</div><div class="rq">'+esc(tk.prompt)+'</div><div class="fpass">';
    paras.forEach(ws=>{
      h+='<p>'+ws.map(w=>{
        const id=n++, tgt=tk.words.includes(normW(w)), on=sel.includes(id);
        if(tgt)total++; if(tgt&&on)hit++; if(!tgt&&on)wrong++;
        let cls="ftok";
        if(st.done){ if(tgt&&on)cls+=" hit"; else if(tgt)cls+=" miss"; else if(on)cls+=" bad"; }
        else if(on)cls+=" sel";
        return '<span class="'+cls+'" data-w="'+id+'">'+esc(w)+'</span>';
      }).join(" ")+'</p>';
    });
    h+='</div>';
    if(st.done){const ok=hit===total&&!wrong; h+=fbHTML(ok,tk.why,T("l_found_all"),T("l_found",hit,total));}
    else h+=chkBtn(k,!sel.length);
  }
  return h+'</div>';
}

function guessHTML(s,i){
  const gk="g"+i, g=LES.st[gk]||{}, gq=mqOnce(gk,[s.guess.q,s.guess.o,""]);
  return '<div class="lq lguess" data-k="'+gk+'" data-t="mcq"><div class="lbl">'+T("l_guess")+'</div><div class="rq">'+esc(gq.q)+'</div>'+
    (s.guess.hint?'<p class="lhint">'+fmtK(s.guess.hint)+'</p>':"")+
    optsHTML(gq,g,gq.o.every(o=>o.length<16))+
    (g.done?'<p class="lgres '+(g.p===gq.a?"ok":"no")+'">'+esc(g.p===gq.a?T("l_guess_ok"):T("l_guess_no",gq.o[gq.a]))+'</p>':chkBtn(gk,g.p==null))+'</div>';
}
function bodyHTML(c,s,i){
  let h='<div class="lrule">'+fmtK(s.rule)+'</div><div class="lexs">'+
    s.ex.map(e=>'<div class="lex"><span class="sv">'+fmtK(e.sv)+(audioOn()?spk(plainK(e.sv),"inline"):"")+'</span><span class="en">'+esc(e.en)+'</span></div>').join("")+'</div>';
  if(s.vis&&VIS[s.vis])h+='<div class="lvis">'+VIS[s.vis]()+'</div>';
  if(s.why)h+='<p class="lwhy">'+fmtK(s.why)+'</p>';
  (s.tasks||[]).forEach((tk,ti)=>{h+=taskHTML(c,i,ti,tk)});
  return h;
}
function navHTML(c,i,n){
  const g=LES.st["g"+i]||{};
  return (i>0?'<button class="key" id="lprev">'+T("t_prev")+'</button>':'<span></span>')+
    (g.done?'<button class="go" id="lnext"><span>'+(i===n-1?T("l_to_sheet"):T("l_next"))+'</span><span class="goarr">→</span></button>':
      '<button class="linkbtn" id="lnext">'+T("l_skip")+'</button>');
}
function wireNav(c){
  const pv=document.getElementById("lprev"); if(pv)pv.onclick=()=>{LES.i--;secRules(c);window.scrollTo(0,0)};
  document.getElementById("lnext").onclick=()=>{LES.i++;secRules(c);window.scrollTo(0,0)};
}
/* redraw one box in place, so the page never jumps */
function redrawBox(c,box){
  const i=LES.i, s=c.steps[i], k=box.dataset.k;
  const html=k[0]==="g"?guessHTML(s,i):taskHTML(c,i,+k.split("_")[1],s.tasks[+k.split("_")[1]]);
  const tmp=document.createElement("div"); tmp.innerHTML=html; const nb=tmp.firstChild;
  box.replaceWith(nb); wireBox(c,nb); wireSpk(nb); return nb;
}
function wireSpk(root){ if(typeof wireSpeakers==="function")wireSpeakers(root); }
function wireBox(c,box){
  const k=box.dataset.k, t=box.dataset.t;
  const get=()=>LES.st[k]||(LES.st[k]={});
  if(t==="mcq")box.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{
    const st=get(); if(st.done)return; st.p=+b.dataset.o;
    box.querySelectorAll(".opt").forEach(x=>x.classList.toggle("picked",x===b));
    const ck=box.querySelector(".lchk"); if(ck)ck.classList.remove("dim");
  });
  if(t==="build"){
    box.querySelectorAll(".bpool .btile").forEach(b=>b.onclick=()=>{
      const st=get(); st.pick=st.pick||[]; const x=+b.dataset.x;
      if(!st.pick.includes(x))st.pick.push(x); redrawBox(c,box);
    });
    box.querySelectorAll(".bline .btile").forEach(b=>b.onclick=()=>{
      const st=get(); if(st.done)return; st.pick.splice(+b.dataset.pi,1); redrawBox(c,box);
    });
  }
  if(t==="find")box.querySelectorAll(".ftok").forEach(w=>w.onclick=()=>{
    const st=get(); if(st.done)return; st.sel=st.sel||[]; const id=+w.dataset.w;
    const on=!st.sel.includes(id);
    st.sel=on?st.sel.concat(id):st.sel.filter(x=>x!==id);
    w.classList.toggle("sel",on);
    const ck=box.querySelector(".lchk"); if(ck)ck.classList.toggle("dim",!st.sel.length);
  });
  const ck=box.querySelector(".lchk");
  if(ck)ck.onclick=()=>{
    const st=get();
    const empty=t==="mcq"?st.p==null:t==="build"?!(st.pick||[]).length:!(st.sel||[]).length;
    if(empty){toast(T(t==="mcq"?"t_pick":"l_pick_first"));return}
    st.done=true; redrawBox(c,box);
    if(k[0]==="g"){
      const i=LES.i, s=c.steps[i], body=document.getElementById("lbody");
      body.innerHTML=bodyHTML(c,s,i);
      body.querySelectorAll(".lq").forEach(b=>wireBox(c,b)); wireSpk(body);
      document.getElementById("lnavw").innerHTML=navHTML(c,i,c.steps.length); wireNav(c);
    }
  };
}

function secRules(c){
  if(!c.steps)return secRulesFlat(c);
  if(!LES||LES.cid!==c.id)LES={cid:c.id,i:0,st:{},mq:{}};
  const n=c.steps.length, i=LES.i;
  let h=secHead(c,T("s_rules"))+
    '<div class="ldots">'+c.steps.map((s,k)=>'<span class="ldot'+(k<i?" done":k===i?" on":"")+'"></span>').join("")+
    '<span class="lcount">'+(i<n?T("l_step",i+1,n):T("l_sheet"))+'</span></div>';

  if(i>=n){
    markSec(c,"rules");
    h+='<h3 class="lh">'+esc(T("l_sheet_h"))+'</h3>'+(c.sheetVis&&VIS[c.sheetVis]?'<div class="lvis">'+VIS[c.sheetVis]()+'</div>':"")+
      '<div class="lsheet">'+(c.sheet||c.rules).map(r=>'<p>'+fmtK(r)+'</p>').join("")+'</div>'+
      (c.sheet?'<details class="lmore"><summary>'+T("l_more")+'</summary><ul class="rules">'+c.rules.map(r=>'<li>'+esc(r)+'</li>').join("")+'</ul></details>':"")+
      '<div class="lnav"><button class="key" id="lprev">'+T("t_prev")+'</button>'+
      '<button class="go" id="lpr"><span>'+T("s_practice")+'</span><span class="goarr">→</span></button></div>'+
      '<button class="linkbtn lagain" id="lagain">'+T("l_again")+'</button></div>';
    V().innerHTML=h; wireBack();
    document.getElementById("lprev").onclick=()=>{LES.i--;secRules(c);window.scrollTo(0,0)};
    document.getElementById("lpr").onclick=()=>{LES=null;startPractice(c)};
    document.getElementById("lagain").onclick=()=>{LES=null;secRules(c);window.scrollTo(0,0)};
    return;
  }

  const s=c.steps[i], g=LES.st["g"+i]||{};
  h+='<h3 class="lh">'+esc(s.h)+'</h3>';
  if(s.hook)h+='<div class="lhook"><span class="lbl">'+T("l_hook")+'</span><div class="lhsv">'+esc(s.hook.sv)+(audioOn()?spk(s.hook.sv,"pspk"):"")+'</div><p>'+esc(s.hook.note)+'</p></div>';
  h+=guessHTML(s,i)+'<div id="lbody">'+(g.done?bodyHTML(c,s,i):"")+'</div>'+
    '<div class="lnav" id="lnavw">'+navHTML(c,i,n)+'</div></div>';
  V().innerHTML=h; wireBack();
  V().querySelectorAll(".lq").forEach(box=>wireBox(c,box));
  wireNav(c);
}
