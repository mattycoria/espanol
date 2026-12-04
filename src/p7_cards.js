/* ---------- flashcards, dealt by what is slipping ---------- */
let CARDS=null;
function cardDeck(n,only){
  const t=now();
  const scored=allWords().filter(w=>!only||only.has(w.sv)).map(w=>{
    const r=rec(w.id);
    if(!r)return {w,pri:2,age:0,why:"new"};
    const over=(t-r.due)/DAY;
    const since=(t-(r.last||r.due))/DAY;
    if(r.due<=t)return {w,pri:0,age:since,why:"due",over};
    if(strength(w.id)<1)return {w,pri:1,age:since,why:"shaky"};
    return {w,pri:3,age:since,why:"known"};
  });
  scored.sort((a,b)=>a.pri-b.pri||b.age-a.age);
  return scored.slice(0,n||20);
}
function ago(d){
  if(d===undefined||d===null)return "";
  if(d<1)return T("c_today");
  const n=Math.round(d);
  return T("c_ago",n);
}
function newDeck(only,title){
  CARDS={only:only||null,title:title||"",deck:cardDeck(20,only),i:0,flip:false,right:0,wrong:0,dir:S.carddir||"sv"};
}
function viewCards(){
  if(!CARDS)newDeck();
  if(CARDS.i>=CARDS.deck.length)return cardsDone();
  const c=CARDS.deck[CARDS.i], w=c.w, svFirst=CARDS.dir==="sv";
  const front=svFirst?w.sv:w.en, back=svFirst?w.en:w.sv;
  const tag={due:T("c_due"),shaky:T("c_shaky"),new:T("c_new"),known:T("c_known")}[c.why]||"";
  const met=c.why==="new"?T("c_never"):ago(c.age);
  V().innerHTML='<div class="fadein pad">'+
    '<div class="exhead"><span>'+esc(CARDS.title||T("nav_cards"))+'</span><span>'+(CARDS.i+1)+' / '+CARDS.deck.length+'</span></div>'+
    '<div class="extop"><i style="width:'+Math.round(CARDS.i/CARDS.deck.length*100)+'%"></i></div>'+
    '<div class="cardmeta"><span class="ctag '+c.why+'">'+tag+'</span><span>'+esc(met)+'</span></div>'+
    '<div class="flashcard" id="card" role="button" tabindex="0" aria-label="'+T("c_tapcard")+'">'+
      '<span class="cface cfront"><span class="cw">'+esc(front)+'</span>'+
        (svFirst&&tagOf(w.sv)?'<span class="wtag">'+esc(tagOf(w.sv))+'</span>':"")+
        '<span class="chint">'+T("c_tapcard")+'</span></span>'+
      '<span class="cface cback"><span class="cw">'+esc(back)+'</span>'+
        (!svFirst&&tagOf(w.sv)?'<span class="wtag">'+esc(tagOf(w.sv))+'</span>':"")+
        (audioOn()?'<span class="cspk">'+spk(bare(w.sv))+'<span>'+esc(w.sv)+'</span></span>':"")+'</span>'+
    '</div>'+
    '<div class="cbtns" id="cbtns">'+
      '<button class="go sub" id="cno">'+T("c_no")+'</button>'+
      '<button class="go" id="cyes"><span>'+T("c_yes")+'</span></button></div>'+
    '<div class="setrow cardset"><span>'+T("c_dir")+'</span><span class="seg">'+
      '<button class="segb'+(svFirst?" on":"")+'" data-cd="sv">'+T("c_sv")+'</button>'+
      '<button class="segb'+(!svFirst?" on":"")+'" data-cd="en">'+T("c_en")+'</button></span></div>'+
    (UNDO?'<button class="undo" id="undo">'+esc(T("undo",UNDO.label))+'</button>':"")+
    '<p class="firstnote cardnote">'+esc(T("c_note"))+'</p></div>';

  const card=document.getElementById("card"), btns=document.getElementById("cbtns");
  const setFlip=on=>{CARDS.flip=on;card.classList.toggle("flipped",on);btns.classList.toggle("shown",on)};
  setFlip(!!CARDS.reflip); CARDS.reflip=false;
  const ub=document.getElementById("undo"); if(ub)ub.onclick=e=>{e.stopPropagation();runUndo()};
  card.onclick=()=>setFlip(!CARDS.flip);
  card.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();setFlip(!CARDS.flip)}};
  const next=g=>{
    setUndo(w.id,g?T("c_yes"):T("c_no"),()=>{CARDS.i--; g?CARDS.right--:CARDS.wrong--; CARDS.reflip=true; viewCards()});
    grade(w.id,g); g?CARDS.right++:CARDS.wrong++; CARDS.i++; CARDS.flip=false; save(); viewCards();
  };
  document.getElementById("cyes").onclick=e=>{e.stopPropagation(); if(CARDS.flip)next(2)};
  document.getElementById("cno").onclick=e=>{e.stopPropagation(); if(CARDS.flip)next(0)};
  V().querySelectorAll("[data-cd]").forEach(b=>b.onclick=e=>{
    e.stopPropagation(); S.carddir=b.dataset.cd; CARDS.dir=b.dataset.cd; CARDS.flip=false; save(); viewCards();
  });
}
function cardsDone(){
  const t=CARDS.right+CARDS.wrong, pc=t?Math.round(CARDS.right/t*100):0;
  V().innerHTML='<div class="fadein pad donewrap">'+
    '<div class="ringwrap">'+ring(pc,124,9,pc>=80?"teal":pc>=50?"amber":"coral")+
    '<div class="ringin"><b>'+CARDS.right+'/'+t+'</b><span>'+pc+'%</span></div></div>'+
    '<div class="donetx">'+(pc>=80?T("d_great"):pc>=50?T("d_soon"):T("d_again"))+'</div>'+
    '<button class="go" id="cmore"><span>'+T("c_more")+'</span><span class="goarr">→</span></button>'+
    '<button class="go sub" id="chome">'+T("back")+'</button></div>';
  document.getElementById("cmore").onclick=()=>{newDeck(CARDS&&CARDS.only,CARDS&&CARDS.title);viewCards()};
  document.getElementById("chome").onclick=()=>go("hem");
}
