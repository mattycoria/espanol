/* Lists every piece of Spanish the app can speak, so each can be recorded once.
   Run: node tools/audio_collect.js   (after python3 tools/build.py). Writes tools/audio/manifest_src.json */
const fs=require('fs'),vm=require('vm'),path=require('path');
const ROOT=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');

const js=html.slice(html.lastIndexOf('<script>')+8, html.lastIndexOf('</script>'));
const el=()=>({style:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},setAttribute(){},getAttribute(){return null},appendChild(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return []},innerHTML:"",dataset:{}});
const ctx={console,Math,Date,JSON,Set,Map,RegExp,Promise,Object,Array,String,Number,Boolean,Error,parseInt,parseFloat,isNaN,encodeURIComponent,
  setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},
  localStorage:{getItem(){return null},setItem(){},removeItem(){}},
  navigator:{userAgent:"node"},location:{href:"",search:"",hash:""},
  document:{addEventListener(){},removeEventListener(){},querySelector(){return null},querySelectorAll(){return []},getElementById(){return null},createElement:el,body:el(),documentElement:el(),activeElement:null},
  MutationObserver:class{observe(){}},Audio:class{constructor(){this.addEventListener=()=>{}}},matchMedia:()=>({matches:false,addEventListener(){}}),
  requestAnimationFrame:()=>0,addEventListener(){},scrollTo(){},fetch:()=>Promise.reject()};
ctx.window=ctx; ctx.self=ctx; ctx.globalThis=ctx;
vm.createContext(ctx);
try{ vm.runInContext(js,ctx,{filename:"app.js"}); }catch(e){ /* the page itself needs a browser; the data we need is loaded by then */ }
const expr=fs.readFileSync(path.join(__dirname,'audio','collect_expr.js'),'utf8');
const out=vm.runInContext(expr,ctx);
fs.writeFileSync(path.join(__dirname,'audio','manifest_src.json'),JSON.stringify(out,null,0));
console.log(Object.keys(out).length,"things to record,",Object.values(out).filter(v=>v.p).length,"of them passages,",Object.values(out).reduce((a,v)=>a+v.t.length,0),"characters");
