/* ---------- expand the compact chapter format ---------- */
function shufA(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function mcq(x){ // [q,[correct,...],why?,extra?] -> {q,o,a,why}
  const o=shufA(x[1]);
  return {q:x[0],o,a:o.indexOf(x[1][0]),why:x[2]||""};
}
(function(){
  CH.forEach(c=>{
    c.lvl="A1"; c.cando=c.cando||[];
    c.vocab.forEach(v=>{ if(v[2]) TAGS[v[0]]=v[3]?[v[2],v[3]]:[v[2]]; });
    c.vocab=c.vocab.map(v=>[v[0],v[1]]);
    c.read.q=c.read.q.map(mcq);
    c.dr=c.dr.map(d=>{
      switch(d[0]){
        case "g": {const a=LC.art.indexOf(d[2])===1?1:0; return {t:"gender",w:d[1],a:a,why:LC.art[a]+" "+d[1]+"."};}
        case "c": { const m=mcq([d[1],d[2],d[3]]); return {t:"choice",q:m.q,o:m.o,a:m.a,why:m.why}; }
        case "f": return {t:"fill",sv:d[1],a:d[2],en:d[3]||"",alt:d[4]||[]};
        case "o": return {t:"order",en:d[1],sv:d[2],x:d[3]||[]};
        case "t": return {t:"type",en:d[1],sv:d[2],alt:d[3]||[]};
      }
      return d;
    });
  });
})();
function chapter(id){return CH.find(c=>c.id===id)}
