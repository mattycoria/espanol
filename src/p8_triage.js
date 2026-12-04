/* ---------- sorting pass: tell the engine what you already know ---------- */
let TRI=null;
function triagePool(){
  return allWords().filter(w=>!rec(w.id));
}
function startTriage(){
  const pool=triagePool();
  if(!pool.length){toast(T("tr_none"));return}
  TRI={pool,i:0,known:0,no:0,peek:false};
  render();
}
function declareKnown(id){
  const r=S.items[id]||{n:0,due:0,lapse:0,seen:0};
  r.n=3; r.seen=(r.seen||0)+1; r.last=now(); r.due=now()+14*DAY; r.dec=true;
  S.items[id]=r;
}
function declareUnknown(id){
  const r=S.items[id]||{n:0,due:0,lapse:0,seen:0};
  r.n=0; r.seen=(r.seen||0)+1; r.last=now(); r.due=now(); r.dec=true;
  S.items[id]=r;
}
function viewTriage(){
  if(TRI.i>=TRI.pool.length)return triageDone();
  const w=TRI.pool[TRI.i], left=TRI.pool.length-TRI.i;
  V().innerHTML='<div class="fadein pad">'+
    '<div class="exhead"><span>'+T("tr_title")+'</span><span>'+left+' '+T("tr_left")+'</span></div>'+
    '<div class="extop"><i style="width:'+Math.round(TRI.i/TRI.pool.length*100)+'%"></i></div>'+
    '<div class="triword">'+esc(w.sv)+(audioOn()?spk(bare(w.sv),"inline"):"")+'</div>'+
    (tagOf(w.sv)?'<div class="wtag">'+esc(tagOf(w.sv))+'</div>':"")+
    (TRI.peek
      ? '<div class="trien">'+esc(w.en)+'</div>'
      : '<button class="tripeek" id="peek">'+T("tr_peek")+'</button>')+
    '<div class="cbtns shown" style="margin-top:30px">'+
      '<button class="go sub" id="trno">'+T("tr_no")+'</button>'+
      '<button class="go" id="tryes"><span>'+T("tr_yes")+'</span></button></div>'+
    (UNDO?'<button class="undo" id="undo">'+esc(T("undo",UNDO.label))+'</button>':"")+
    '<button class="go sub" id="trstop" style="margin-top:22px">'+T("tr_stop")+'</button>'+
    '<p class="firstnote trinote">'+esc(T("tr_note"))+'</p></div>';
  const step=()=>{TRI.i++;TRI.peek=false;save();viewTriage()};
  const pk=document.getElementById("peek"); if(pk)pk.onclick=()=>{TRI.peek=true;viewTriage()};
  document.getElementById("tryes").onclick=()=>{
    setUndo(w.id,T("tr_yes"),()=>{TRI.i--;TRI.known--;TRI.peek=true;viewTriage()});
    declareKnown(w.id);TRI.known++;step();
  };
  document.getElementById("trno").onclick=()=>{
    setUndo(w.id,T("tr_no"),()=>{TRI.i--;TRI.no--;TRI.peek=true;viewTriage()});
    declareUnknown(w.id);TRI.no++;step();
  };
  const ub=document.getElementById("undo"); if(ub)ub.onclick=()=>runUndo();
  document.getElementById("trstop").onclick=()=>{TRI=null;save();go("ord")};
}
function triageDone(){
  const k=TRI.known, n=TRI.no;
  V().innerHTML='<div class="fadein pad donewrap">'+
    '<div class="ringwrap">'+ring(k+n?Math.round(k/(k+n)*100):0,124,9,"teal")+
    '<div class="ringin"><b>'+k+'</b><span>'+T("tr_known")+'</span></div></div>'+
    '<div class="donetx">'+esc(T("tr_done",k,n))+'</div>'+
    '<button class="go" id="trgo"><span>'+T("go")+'</span><span class="goarr">→</span></button>'+
    '<button class="go sub" id="trback">'+T("back")+'</button></div>';
  document.getElementById("trgo").onclick=()=>{TRI=null;go("hem");startNext()};
  document.getElementById("trback").onclick=()=>{TRI=null;go("ord")};
}
