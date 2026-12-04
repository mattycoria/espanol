import asyncio,sys
from playwright.async_api import async_playwright
CH=sys.argv[1].split(",")
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
        pg=await b.new_page(viewport={"width":390,"height":844},device_scale_factor=1.5)
        errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.goto("file://"+__import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__),"..","index.html"))+""); await pg.wait_for_timeout(700)
        await pg.click('#themebtn')
        for cid in CH:
            await pg.click('[data-tab="kurs"]'); await pg.click(f'[data-mod="{cid}"]'); await pg.click('[data-sec="rules"]'); await pg.wait_for_timeout(200)
            n=await pg.evaluate(f"mod('{cid}').steps.length")
            for s in range(n):
                await pg.click('.lguess .opt >> nth=0'); await pg.click('.lguess .lchk'); await pg.wait_for_timeout(80)
                for k in await pg.eval_on_selector_all('#lbody .lq','els=>els.map(e=>e.dataset.k)'):
                    sel=f'.lq[data-k="{k}"]'
                    t=await pg.get_attribute(sel,'data-t')
                    if t=="mcq": await pg.click(sel+' .opt >> nth=0')
                    elif t=="find": await pg.click(sel+' .ftok >> nth=0')
                    elif t=="build": await pg.click(sel+' .bpool .btile >> nth=0')
                    await pg.click(sel+' .lchk')
                await pg.wait_for_timeout(60)
                await pg.screenshot(path=f"/tmp/all_{cid}_{s}.png",full_page=True)
                await pg.click('#lnext'); await pg.wait_for_timeout(80)
            await pg.screenshot(path=f"/tmp/all_{cid}_sheet.png",full_page=True)
            print(cid,"steps",n,"rules ticked",await pg.evaluate(f"!!chState(mod('{cid}')).rules"))
        print("ERRORS:",errs); await b.close()
asyncio.run(main())
