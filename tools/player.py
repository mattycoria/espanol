import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--autoplay-policy=no-user-gesture-required"])
        pg=await b.new_page(viewport={"width":390,"height":844},device_scale_factor=2)
        errs=[]; pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("console",lambda m: errs.append(m.text) if m.type=="error" else None)
        await pg.goto("file://"+__import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__),"..","index.html"))+""); await pg.wait_for_timeout(700)
        await pg.click('#themebtn'); await pg.click('[data-tab="kurs"]'); await pg.click('[data-mod="k1"]'); await pg.click('[data-sec="read"]'); await pg.wait_for_timeout(300)
        print("player:",await pg.locator('.player').count(), "sentences:",await pg.locator('.snt').count())
        await pg.click('.plbtn'); await pg.wait_for_timeout(5000)
        print("after 5s:",await pg.inner_text('.pltime'), "| on:", await pg.evaluate("(document.querySelector('.snt.on')||{}).textContent"))
        await pg.screenshot(path="/tmp/pl1.png")
        await pg.click('.plbtn'); await pg.wait_for_timeout(1500); t1=await pg.inner_text('.pltime'); await pg.wait_for_timeout(1000)
        print("paused:",t1,"->",await pg.inner_text('.pltime'))
        await pg.click('.plspd'); print("speed:",await pg.inner_text('.plspd'), await pg.evaluate("AEL.playbackRate"))
        await pg.click('.plbtn'); await pg.wait_for_timeout(1500); print("resumed:",await pg.inner_text('.pltime'),"rate",await pg.evaluate("AEL.playbackRate"))
        await pg.click('.snt >> nth=5'); await pg.wait_for_timeout(300)
        print("tapped s5 at",await pg.evaluate("[PL.pi,AEL.currentTime.toFixed(2),JSON.stringify(PL.stopAt)]"))
        await pg.wait_for_timeout(9000)
        print("after sentence: playing",await pg.evaluate("PL.playing"), "t",await pg.evaluate("AEL.currentTime.toFixed(2)"))
        # a single clip
        await pg.click('#back'); await pg.click('[data-sec="words"]'); await pg.wait_for_timeout(300)
        await pg.click('.vrow .spk >> nth=0'); await pg.wait_for_timeout(400)
        print("clip src:",await pg.evaluate("AEL.src.split('/').pop()"), "paused?",await pg.evaluate("AEL.paused"))
        print("ERRORS:",errs); await b.close()
asyncio.run(main())
