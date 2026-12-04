/* can-do goals shown on the home screen. Each id is linked from chapters via their cando:[...] list.
   "t"/"sv" hold the Spanish, "ten"/"en" the English. */
const MODULES=[];   /* legacy, unused */
const TAGS={};      /* filled automatically from chapter vocab (word type and gender) */
const CANDO={
A1:[
{t:"presentarse",ten:"introducing yourself",items:[
{id:"c1",sv:"decir cómo te llamas y de dónde eres",en:"say your name and where you are from"},
{id:"c2",sv:"decir cuántos años tienes y a qué te dedicas",en:"say your age and what you do"},
{id:"c21",sv:"describir a tu familia",en:"describe your family"},
{id:"c22",sv:"decir quién es alguien y de qué os conocéis",en:"say who someone is and how you know them"}]},
{t:"charlar",ten:"small talk",items:[
{id:"c3",sv:"decir qué te gusta y qué no",en:"say what you like and do not like"},
{id:"c4",sv:"hacer preguntas sencillas",en:"ask someone simple questions"},
{id:"c7",sv:"decir que no y explicar brevemente por qué",en:"say no and briefly explain why"},
{id:"c19",sv:"describir cómo es algo o alguien",en:"describe what something or someone is like"}]},
{t:"el día a día",ten:"everyday life",items:[
{id:"c10",sv:"contar qué haces un día normal",en:"say what you do on an ordinary day"},
{id:"c11",sv:"decir cuándo haces las cosas",en:"say when you do things"},
{id:"c17",sv:"decir qué vas a hacer",en:"say what you are going to do"},
{id:"c18",sv:"proponer hacer algo juntos",en:"suggest doing something together"}]},
{t:"por el mundo",ten:"out in the world",items:[
{id:"c8",sv:"nombrar cosas cotidianas a tu alrededor",en:"name everyday things around you"},
{id:"c9",sv:"preguntar dónde está algo",en:"ask where something is"},
{id:"c12",sv:"comprar comida y preguntar cuánto cuesta",en:"shop for food and ask what things cost"},
{id:"c20",sv:"describir dónde vives",en:"describe where you live"}]},
{t:"lo que ha pasado",ten:"things that happened",items:[
{id:"c13",sv:"contar qué hiciste el fin de semana",en:"say what you did at the weekend"},
{id:"c14",sv:"contar una historia sencilla en pasado",en:"tell a simple story in the past"},
{id:"c15",sv:"decir qué has hecho y dónde has estado",en:"say what you have done and where you have been"},
{id:"c16",sv:"contar lo que dijo otra persona",en:"report what someone else said"}]}],
A2:[
{t:"expresarse",ten:"expressing yourself",items:[
{id:"d1",sv:"dar tu opinión y una razón",en:"give an opinion and a reason"},
{id:"d2",sv:"comparar dos cosas",en:"compare two things"},
{id:"d3",sv:"decir qué harías",en:"say what you would do"},
{id:"d4",sv:"ser educado y pedir cosas",en:"be polite and make requests"}]},
{t:"conversaciones más largas",ten:"longer conversations",items:[
{id:"d5",sv:"mantener una conversación con más preguntas",en:"keep a conversation going with follow-up questions"},
{id:"d6",sv:"hablar de tus planes",en:"talk about your plans ahead"},
{id:"d7",sv:"explicar un problema",en:"explain a problem"},
{id:"d8",sv:"entender lo principal de una noticia corta",en:"get the main points of a short news piece"}]}],
B1:[
{t:"razonar",ten:"reasoning things through",items:[
{id:"e1",sv:"defender una opinión",en:"argue a point of view"},
{id:"e2",sv:"seguir lo principal de un artículo",en:"follow the main points of a news article"},
{id:"e3",sv:"hablar de trabajo y negocios",en:"talk about work and business"},
{id:"e4",sv:"seguir una conversación entre españoles",en:"keep up with Spaniards talking to each other"}]}]
};

const SOON=[];
/* the small grey label under a word in Words: its type, plus gender for nouns ("noun · el") */
function tagOf(sv){
  const t=TAGS[sv]; if(!t)return null;
  const pos=T('pos_'+t[0]);
  if(!t[1])return pos;
  if(LC.art.includes(t[1]))return pos+' · '+t[1];
  if(t[1]==='plural')return pos+' · '+T('pos_plural');
  return pos+' · '+t[1];
}
