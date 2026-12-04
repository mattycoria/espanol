import asyncio,sys
from playwright.async_api import async_playwright
import os
URL=sys.argv[1] if len(sys.argv)>1 else "file://"+os.path.abspath(os.path.join(os.path.dirname(__file__),"..","index.html"))
CID=sys.argv[2] if len(sys.argv)>2 else "k1"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        pg=await b.new_page(viewport={"width":390,"height":844})
        errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(600)
        await pg.click('[data-tab="kurs"]'); await pg.click(f'[data-mod="{CID}"]'); await pg.click('[data-sec="test"]'); await pg.wait_for_timeout(200)
        btn=await pg.query_selector('#tstart, .go'); await btn.click(); await pg.wait_for_timeout(200)
        n=0
        while n<40:
            if not await pg.locator('.opt').count(): break
            await pg.click('.opt >> nth=0'); await pg.wait_for_timeout(30)
            nx=pg.locator('#tnext'); 
            if await nx.count(): await nx.click()
            else: break
            n+=1; await pg.wait_for_timeout(30)
        print("answered",n, "| result text:", (await pg.inner_text('#v'))[:120].replace("\n"," ") if await pg.locator('#v').count() else "")
        # practice a few incl. gender
        await pg.evaluate("go('kurs')"); await pg.click(f'[data-mod="{CID}"]'); await pg.click('[data-sec="practice"]'); await pg.wait_for_timeout(200)
        kinds=[]
        for i in range(12):
            t=await pg.evaluate("SESS&&SESS.q[SESS.i]?SESS.q[SESS.i].t:'done'"); kinds.append(t)
            if t=="done":break
            if await pg.locator('.opt').count(): await pg.click('.opt >> nth=0'); await pg.click('#chk')
            else: await pg.click('#skip')
            await pg.wait_for_timeout(60); await pg.click('#nx'); await pg.wait_for_timeout(60)
        print(kinds); print("ERRORS:",errs); await b.close()
asyncio.run(main())
