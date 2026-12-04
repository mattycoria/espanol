/* ---------- tappable line drawings ---------- */
const PICS={
house:{vb:"0 0 380 300",
ink:'<path d="M44 112 L190 38 L336 112"/><path d="M260 72 L260 50 L278 50 L278 82"/>'+
'<path class="thin" d="M262 46 q4 -6 0 -12 M272 44 q5 -7 0 -14"/>'+
'<path d="M52 112 L52 286 M328 112 L328 286"/><path d="M52 112 L328 112 M52 196 L328 196"/>'+
'<path d="M212 112 L212 196 M162 196 L162 286 M222 196 L222 286"/><path d="M24 286 L356 286"/>'+
'<path class="thin" d="M34 286 l3 -6 M40 286 l2 -5 M340 286 l3 -6 M346 286 l2 -5 M30 286 l-2 -5"/>'+
'<path class="thin" d="M150 100 l14 -10 l14 10 l0 10 l-28 0 z M200 104 l22 0 l0 8 l-22 0 z M206 104 l4 -6 l6 0 l2 6"/>'+
'<rect x="150" y="128" width="34" height="28" rx="1"/><path class="thin" d="M167 128 L167 156 M150 142 L184 142"/>'+
'<path d="M66 186 L66 160 M66 170 L146 170 L146 186 M66 186 L146 186"/><path class="thin" d="M72 170 q0 -9 14 -9 q14 0 14 9"/><path class="thin" d="M104 172 q20 -4 40 0"/>'+
'<path d="M226 168 L304 168 q0 18 -14 18 L240 186 q-14 0 -14 -18"/><path class="thin" d="M296 168 L296 152 q0 -5 -6 -5 L286 147"/>'+
'<ellipse cx="250" cy="134" rx="10" ry="13"/>'+
'<rect x="62" y="246" width="30" height="40"/><circle cx="70" cy="252" r="3"/><circle cx="84" cy="252" r="3"/><path class="thin" d="M66 262 L88 262"/>'+
'<path d="M104 262 L150 262 M110 262 L110 286 M144 262 L144 286"/><path class="thin" d="M118 262 l0 -6 q4 -3 8 0 l0 6 M132 262 l2 -9 l6 0 l2 9"/>'+
'<path class="thin" d="M98 214 q0 -6 6 -6 l14 0 q6 0 6 6"/>'+
'<path d="M166 286 L166 276 L174 276 L174 266 L182 266 L182 256 L190 256 L190 246 L198 246 L198 236 L206 236 L206 226 L214 226 L214 216 L220 216"/><path class="thin" d="M166 262 L218 208"/>'+
'<path d="M240 260 q0 -10 10 -10 L296 250 q10 0 10 10 L310 260 L310 280 L236 280 L236 260 z"/><path class="thin" d="M240 268 L306 268 M240 280 L240 286 M306 280 L306 286"/>'+
'<rect x="260" y="212" width="30" height="22"/><path class="thin" d="M264 230 l8 -10 l6 6 l4 -4 l6 8"/>'+
'<path class="thin" d="M318 286 L318 236 M310 236 L326 236 L322 224 L314 224 z"/>',
spots:[
{k:"vind",s:'<path d="M56 110 L190 42 L324 110 z"/>',sv:"el desván",en:"the attic",b:"un desván",room:1,lx:92,ly:104},
{k:"sov",s:'<rect x="53" y="113" width="158" height="82"/>',sv:"el dormitorio",en:"the bedroom",b:"un dormitorio",room:1,lx:62,ly:130},
{k:"bad",s:'<rect x="213" y="113" width="114" height="82"/>',sv:"el baño",en:"the bathroom",b:"un baño",room:1,lx:268,ly:130},
{k:"kok",s:'<rect x="53" y="197" width="108" height="88"/>',sv:"la cocina",en:"the kitchen",b:"una cocina",room:1,lx:60,ly:232},
{k:"hall",s:'<rect x="163" y="197" width="58" height="88"/>',sv:"la entrada",en:"the hall",b:"una entrada",room:1,lx:166,ly:211},
{k:"var",s:'<rect x="223" y="197" width="104" height="88"/>',sv:"el salón",en:"the living room",b:"un salón",room:1,lx:226,ly:211},
{k:"sang",s:'<rect x="62" y="154" width="88" height="34"/>',sv:"la cama",en:"the bed",b:"una cama"},
{k:"fon",s:'<rect x="146" y="124" width="42" height="36"/>',sv:"la ventana",en:"the window",b:"una ventana"},
{k:"bk",s:'<rect x="222" y="150" width="86" height="40"/>',sv:"la bañera",en:"the bath",b:"una bañera"},
{k:"spe",s:'<rect x="236" y="118" width="28" height="31"/>',sv:"el espejo",en:"the mirror",b:"un espejo"},
{k:"spis",s:'<rect x="58" y="242" width="38" height="44"/>',sv:"el horno",en:"the cooker",b:"un horno"},
{k:"bord",s:'<rect x="100" y="248" width="56" height="38"/>',sv:"la mesa",en:"the table",b:"una mesa"},
{k:"trp",s:'<path d="M164 286 L222 212 L222 286 z"/>',sv:"la escalera",en:"the stairs",b:"una escalera"},
{k:"sof",s:'<rect x="232" y="246" width="76" height="40"/>',sv:"el sofá",en:"the sofa",b:"un sofá"},
{k:"tav",s:'<rect x="255" y="207" width="40" height="32"/>',sv:"el cuadro",en:"the picture",b:"un cuadro"},
{k:"lmp",s:'<rect x="308" y="220" width="22" height="66"/>',sv:"la lámpara",en:"the lamp",b:"una lámpara"}]},
body:{vb:"0 0 380 350",
ink:'<ellipse cx="190" cy="64" rx="26" ry="31"/>'+
'<path d="M164 60 q2 -32 26 -34 q25 1 27 34 q-8 -15 -27 -17 q-18 2 -26 17"/>'+
'<path class="thin" d="M176 63 q4 -3 8 0 M196 63 q4 -3 8 0"/><path class="thin" d="M190 67 l-3 9 l6 0"/><path d="M181 84 q9 6 18 0"/>'+
'<path d="M165 58 q-8 5 0 16 M215 58 q8 5 0 16"/>'+
'<path d="M182 94 L182 106 M198 94 L198 106"/>'+
'<path d="M182 106 Q160 106 147 116 M198 106 Q220 106 233 116"/>'+
'<path d="M152 132 L158 212 M228 132 L222 212 M158 212 L222 212"/>'+
'<path d="M147 116 L120 212 M156 140 L137 212 M233 116 L260 212 M224 140 L243 212"/>'+
'<path d="M120 212 q-5 16 6 20 q11 1 11 -20 M243 212 q0 21 11 20 q11 -4 6 -20"/>'+
'<path d="M158 212 L164 328 M190 218 L182 328 M190 218 L198 328 M222 212 L216 328"/>'+
'<path class="thin" d="M165 270 q8 5 16 0 M199 270 q8 5 16 0"/><circle class="thin" cx="190" cy="178" r="1.6"/>'+
'<path d="M164 328 L146 338 L182 338 L182 328 M198 328 L198 338 L234 338 L216 328"/>',
spots:[
{k:"huv",s:'<rect x="160" y="24" width="60" height="72"/>',sv:"la cabeza",en:"the head",b:"una cabeza"},
{k:"har",s:'<path d="M162 58 q2 -36 28 -38 q27 1 29 38 q-8 -16 -29 -19 q-19 3 -28 19 z"/>',sv:"el pelo",en:"the hair",b:"el pelo"},
{k:"oga",s:'<rect x="172" y="56" width="36" height="13"/>',sv:"el ojo",en:"the eye",b:"un ojo"},
{k:"ora1",s:'<rect x="152" y="54" width="14" height="24"/>',sv:"la oreja",en:"the ear",b:"una oreja"},
{k:"ora2",s:'<rect x="214" y="54" width="14" height="24"/>',sv:"la oreja",en:"the ear",b:"una oreja"},
{k:"nas",s:'<rect x="183" y="69" width="14" height="10"/>',sv:"la nariz",en:"the nose",b:"una nariz"},
{k:"mun",s:'<rect x="177" y="80" width="26" height="11"/>',sv:"la boca",en:"the mouth",b:"una boca"},
{k:"hal",s:'<rect x="176" y="95" width="28" height="13"/>',sv:"el cuello",en:"the neck",b:"un cuello"},
{k:"mag",s:'<rect x="160" y="148" width="60" height="60"/>',sv:"la barriga",en:"the stomach",b:"una barriga"},
{k:"bro",s:'<rect x="156" y="112" width="68" height="34"/>',sv:"el pecho",en:"the chest",b:"un pecho"},
{k:"ax1",s:'<rect x="134" y="104" width="30" height="20"/>',sv:"el hombro",en:"the shoulder",b:"un hombro"},
{k:"ax2",s:'<rect x="216" y="104" width="30" height="20"/>',sv:"el hombro",en:"the shoulder",b:"un hombro"},
{k:"arm1",s:'<path d="M142 124 L158 136 L138 210 L118 210 z"/>',sv:"el brazo",en:"the arm",b:"un brazo"},
{k:"arm2",s:'<path d="M238 124 L222 136 L242 210 L262 210 z"/>',sv:"el brazo",en:"the arm",b:"un brazo"},
{k:"hand1",s:'<rect x="110" y="210" width="32" height="28"/>',sv:"la mano",en:"the hand",b:"una mano"},
{k:"hand2",s:'<rect x="238" y="210" width="32" height="28"/>',sv:"la mano",en:"the hand",b:"una mano"},
{k:"ben1",s:'<path d="M158 214 L190 218 L182 326 L164 326 z"/>',sv:"la pierna",en:"the leg",b:"una pierna"},
{k:"ben2",s:'<path d="M222 214 L190 218 L198 326 L216 326 z"/>',sv:"la pierna",en:"the leg",b:"una pierna"},
{k:"kna1",s:'<rect x="160" y="258" width="28" height="24"/>',sv:"la rodilla",en:"the knee",b:"una rodilla"},
{k:"kna2",s:'<rect x="194" y="258" width="28" height="24"/>',sv:"la rodilla",en:"the knee",b:"una rodilla"},
{k:"fot1",s:'<rect x="142" y="326" width="44" height="16"/>',sv:"el pie",en:"the foot",b:"un pie"},
{k:"fot2",s:'<rect x="194" y="326" width="44" height="16"/>',sv:"el pie",en:"the foot",b:"un pie"}]}
};
let PICMODE="ex", PICT=null;
function picHTML(key){
  const P=PICS[key];
  return '<div class="pic" id="pic">'+
    '<div class="seg picseg"><button class="segb'+(PICMODE==="ex"?" on":"")+'" data-pm="ex">'+T("pic_ex")+'</button><button class="segb'+(PICMODE==="te"?" on":"")+'" data-pm="te">'+T("pic_te")+'</button></div>'+
    '<svg viewBox="'+P.vb+'" role="img" aria-label="'+esc(T("pic_aria"))+'"><g class="pink">'+P.ink+'</g>'+
    '<g>'+P.spots.map(s=>s.s.replace(/^<(\w+)/,'<$1 class="hs'+(s.room?" room":"")+'" data-hs="'+s.k+'"')).join("")+'</g>'+
    P.spots.filter(s=>s.room).map(s=>'<text class="plb" data-pl="'+s.k+'" x="'+s.lx+'" y="'+s.ly+'">'+esc(s.sv)+'</text>').join("")+
    '</svg><div class="picout" id="picout"></div></div>';
}
function wirePic(key){
  const P=PICS[key], out=document.getElementById("picout"), root=document.getElementById("pic");
  const spot=k=>P.spots.find(s=>s.k===k);
  const clear=()=>root.querySelectorAll(".hs").forEach(h=>h.classList.remove("on","ok","no"));
  const labels=show=>root.querySelectorAll(".plb").forEach(l=>l.classList.toggle("show",show));
  const ask=()=>{
    const ks=Array.from(new Set(P.spots.map(s=>s.sv))).filter(k=>k!==PICT);
    PICT=ks[Math.floor(Math.random()*ks.length)];
    clear(); out.innerHTML='<span class="picq">'+esc(T("pic_where"))+' <b>'+esc(PICT)+'</b>?</span>';
    if(audioOn())say(T("pic_where")+" "+PICT+"?");
  };
  const mode=m=>{PICMODE=m;root.querySelectorAll("[data-pm]").forEach(b=>b.classList.toggle("on",b.dataset.pm===m));clear();
    if(m==="ex"){labels(true);out.innerHTML='<span class="pichint">'+esc(T("pic_tap"))+'</span>'}else{labels(false);ask()}};
  root.querySelectorAll("[data-pm]").forEach(b=>b.onclick=()=>mode(b.dataset.pm));
  root.querySelectorAll(".hs").forEach(h=>h.addEventListener("click",e=>{
    e.stopPropagation();
    const s=spot(h.dataset.hs);
    clear();
    if(PICMODE==="ex"){
      h.classList.add("on");
      out.innerHTML='<b>'+esc(s.sv)+'</b> <span class="pictag">'+esc(T("pic_from",s.b))+'</span><br><span class="picen">'+esc(s.en)+'</span>';
      if(audioOn())say(s.sv);
    } else if(s.sv===PICT){
      h.classList.add("ok");
      out.innerHTML='<span class="picq">'+esc(T("pic_yes"))+' <b>'+esc(s.sv)+'</b>, '+esc(s.en)+'.</span>';
      if(audioOn())say(LC.yes+s.sv);
      setTimeout(()=>{if(PICMODE==="te"&&document.getElementById("pic"))ask()},1500);
    } else {
      h.classList.add("no");
      out.innerHTML='<span class="picq">'+esc(T("pic_no",s.sv))+' <b>'+esc(PICT)+'</b>?</span>';
    }
  }));
  mode(PICMODE);
}
