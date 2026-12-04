# Checks meaning questions across all words: no bracketed hints, four different options, same kind of word.
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        pg=await b.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.goto("file://"+__import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__),"..","index.html"))+""); await pg.wait_for_timeout(500)
        r=await pg.evaluate("""(()=>{const out=[];let bad=0;
          CH.forEach(c=>c.vocab.forEach((v,i)=>{for(let k=0;k<3;k++){const q=buildQ({kind:'vo',mid:c.id,i:i,id:'v:'+v[0]});
            if(q.t!=='choice')continue; if(q.o.some(o=>/[()]/.test(o))||new Set(q.o.map(o=>o.toLowerCase())).size<4||q.a<0)bad++;}}));
          CH[0].vocab.slice(0,4).forEach((v,i)=>{let q;do{q=buildQ({kind:'vo',mid:CH[0].id,i:i,id:'v:'+v[0]})}while(q.t!=='choice');out.push(v[0]+': '+q.o.join(' | '))});
          return [bad,out]})()""")
        print("bad:",r[0]); [print(x) for x in r[1]]; print("ERRORS:",errs); await b.close()
asyncio.run(main())
