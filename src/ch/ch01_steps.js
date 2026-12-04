/* chapter 1 lesson: guess first, then the rule, then do something with it.
   Colour markup: {m:word} masculine, {f:word} feminine, {pl:word} plural, {own:..}/{other:..} for "same person / someone else".
   tasks: {t:"build",prompt,tiles,ans,why}  {t:"find",paras,words,prompt,why}  {t:"mcq",q:[question,[correct,...wrong],why]} */
VIS.artGrid=()=>'<table class="vgrid"><tr><th></th><th class="k-m">masculine</th><th class="k-f">feminine</th></tr>'+
  '<tr><td class="vrow">the</td><td class="k-m">el piso</td><td class="k-f">la cocina</td></tr>'+
  '<tr><td class="vrow">a, an</td><td class="k-m">un piso</td><td class="k-f">una cocina</td></tr>'+
  '<tr><td class="vrow">the (more than one)</td><td class="k-pl">los pisos</td><td class="k-pl">las cocinas</td></tr></table>';
CH.find(c=>c.id==="k1").steps=[
{h:"El or la",
guess:{q:"How would you say “the kitchen”?",hint:"Kitchen is cocina, ending in -a.",o:["la cocina","el cocina"]},
rule:"Every noun is masculine or feminine. Most -o words take el, most -a words take la.",
ex:[{sv:"{m:el} piso",en:"the flat"},{sv:"{f:la} cocina",en:"the kitchen"},{sv:"{m:el} día",en:"the day: a sneaky one"}],
why:"For other endings, learn the word with its el or la: {m:el} salón, {f:la} pared. A few break the pattern, like {m:el} día and {f:la} mano.",
vis:"artGrid",
tasks:[{t:"find",paras:[1],words:["la"],prompt:"Tap every la.",why:"Six: la entrada, la izquierda, la cocina twice, la ventana, la mañana. Every one of those words ends in -a."},
{t:"mcq",q:["___ ventana (the window)",["la","el"],"Ends in -a, so {f:la}."]}]},

{h:"Un, una, and more than one",
guess:{q:"How would you say “a table”?",hint:"Table is mesa.",o:["una mesa","un mesa"]},
rule:"“A” is un for el-words and una for la-words. For more than one, add -s, and el and la become los and las.",
ex:[{sv:"{m:un} libro → {pl:los} libros",en:"a book, the books"},{sv:"{f:una} silla → {pl:las} sillas",en:"a chair, the chairs"},{sv:"{m:un} balcón → {pl:los} balcones",en:"after a consonant, -es"}],
why:"Balcón loses its accent in the plural. Spanish moves accents around to keep the stress in the same place.",
tasks:[{t:"build",prompt:"I have two chairs.",tiles:["Tengo","dos","sillas","sillaes","Hay"],ans:["Tengo","dos","sillas"],why:"Silla ends in a vowel, so just -s."},
{t:"mcq",q:["una pared → dos ___",["paredes","pareds","paredas"],"Ends in a consonant, so add -es."]}]},

{h:"Hay: there is",
guess:{q:"“There’s a fridge in the kitchen.”",o:["Hay una nevera en la cocina.","Está una nevera en la cocina."]},
rule:"Hay means there is or there are. It never changes.",
ex:[{sv:"Hay una nevera en la cocina.",en:"there’s a fridge"},{sv:"Hay dos dormitorios.",en:"there are two bedrooms"},{sv:"No hay ascensor.",en:"there’s no lift"}],
why:"After no hay, you usually drop un and una: No hay bañera.",
tasks:[{t:"find",paras:[1,2],words:["hay"],prompt:"Tap every hay.",why:"Three: hay una nevera, hay un sofá, and no hay ruido."},
{t:"build",prompt:"There is a sofa in the living room.",tiles:["Hay","un","sofá","en","el","salón","Está"],ans:["Hay","un","sofá","en","el","salón"],why:"Something new, so hay."}]},

{h:"Está: where things are",
guess:{q:"“The kitchen is on the left.”",o:["La cocina está a la izquierda.","La cocina es a la izquierda."]},
rule:"To say where something is, use está, or están for more than one.",
ex:[{sv:"La cocina está a la izquierda.",en:"the kitchen is on the left"},{sv:"Las llaves están en la mesa.",en:"the keys are on the table"},{sv:"Mi piso está cerca del centro.",en:"my flat is near the centre"}],
why:"Hay brings in something new: hay una nevera. Está says where a particular thing is: la nevera está en la cocina.",
tasks:[{t:"find",paras:[0,1],words:["está","están"],prompt:"Tap every está and están.",why:"Three: mi piso está, allí están mis zapatillas, a la izquierda está la cocina."},
{t:"mcq",q:["Las llaves ___ en la mesa.",["están","está","hay"],"More than one thing, so están."]},
{t:"mcq",q:["___ un ascensor en el edificio.",["Hay","Está","Es"],"Something new, so hay."]}]}
];
CH.find(c=>c.id==="k1").sheetVis="artGrid";
CH.find(c=>c.id==="k1").sheet=[
"{m:el} / {m:un} for masculine, usually -o. {f:la} / {f:una} for feminine, usually -a.",
"More than one: add -s (or -es after a consonant). {pl:los} pisos, {pl:las} paredes.",
"Hay = there is, there are. No hay = there isn’t any.",
"Está / están = where a particular thing is: La cocina está a la izquierda."];
