#!/usr/bin/env python3
"""Build the app: joins src/ into one index.html at the repo root, checks the JavaScript, and writes the offline worker.
Run from anywhere:  python3 tools/build.py      Then commit and push; GitHub Pages serves the repo root."""
import os, glob, subprocess, datetime, sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SRC=ROOT+"/src"
ORDER=["p0_lang.js","data.js","p3c_i18n.js","p3f_i18n2.js"]+sorted(os.path.relpath(p,SRC) for p in glob.glob(SRC+"/ch/ch*.js"))+\
      ["p9_chapters.js","p4_engine.js","p6_audio_games.js","p6b_audman.js","p6c_player.js","p7_cards.js","p8_triage.js","p10_pics.js","p11_chapter_ui.js","p12_lesson.js","p5_ui.js"]
if not os.path.exists(SRC+"/p6b_audman.js"):
    open(SRC+"/p6b_audman.js","w").write('const AUDK=new Set();const AUDP={};const AUDN=0;\n')
js="".join(open(SRC+"/"+f,encoding="utf-8").read()+"\n" for f in ORDER)
open("/tmp/app_check.js","w",encoding="utf-8").write(js)
r=subprocess.run(["node","--check","/tmp/app_check.js"],capture_output=True,text=True)
if r.returncode: print(r.stderr); sys.exit("JavaScript error, nothing was built.")
html=open(SRC+"/p1_head.html",encoding="utf-8").read()+js+"\n</script>\n</body>\n</html>\n"
open(ROOT+"/index.html","w",encoding="utf-8").write(html)
ASSETS=",".join('"./art/%s"'%f for f in sorted(os.listdir(ROOT+"/art")))
ver=datetime.datetime.now(datetime.timezone.utc).strftime("%Y%m%d%H%M%S")
open(ROOT+"/sw.js","w").write("""const PFX="espanol-";
const CACHE=PFX+"%s";
const AUD=PFX+"audio-1";
const ASSETS=["./","./index.html","./manifest.webmanifest",%s];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(ASSETS.map(a=>c.add(a)))).then(()=>self.skipWaiting()))});
/* only ever clear this app's own caches: other apps live at the same web address */
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(PFX)&&k!==CACHE&&k!==AUD).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request; if(r.method!=="GET")return;
  const u=new URL(r.url); if(u.origin!==self.location.origin)return;
  if(u.pathname.includes("/audio/")){e.respondWith(audio(r,u));return}
  const doc=r.mode==="navigate"||u.pathname.endsWith("/")||/\\.html?$/.test(u.pathname);
  if(doc){e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(CACHE).then(k=>k.put(r,c)).catch(()=>{});return res}).catch(()=>caches.match(r).then(m=>m||caches.match("./index.html"))))}
  else{e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const c=res.clone();caches.open(CACHE).then(k=>k.put(r,c)).catch(()=>{});return res})))}
});
/* recordings: kept between app updates, and served in pieces when the player asks for a range */
async function audio(r,u){
  const c=await caches.open(AUD); let m=await c.match(u.pathname);
  if(!m){ try{ const res=await fetch(u.pathname); if(!res.ok)return res; await c.put(u.pathname,res.clone()); m=res }catch(e){ return new Response("",{status:504}) } }
  const range=r.headers.get("range"); if(!range)return m;
  const buf=await m.clone().arrayBuffer(), n=buf.byteLength, mm=/bytes=(\\d*)-(\\d*)/.exec(range)||[];
  let a=mm[1]?parseInt(mm[1]):0, b=mm[2]?parseInt(mm[2]):n-1; if(b>=n)b=n-1;
  return new Response(buf.slice(a,b+1),{status:206,headers:{"Content-Type":"audio/mpeg","Content-Range":"bytes "+a+"-"+b+"/"+n,"Content-Length":String(b-a+1),"Accept-Ranges":"bytes"}});
}"""%(ver,ASSETS))
print("built index.html (%.0f KB) and sw.js, version %s"%(os.path.getsize(ROOT+"/index.html")/1024,ver))
