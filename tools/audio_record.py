#!/usr/bin/env python3
"""Records every item in tools/audio/manifest_src.json with Microsoft's Spanish voice, skipping anything already recorded.
Needs:  pip install --break-system-packages requests azure-cognitiveservices-speech
Key:    put the Azure speech key in tools/.azure_key (never commit it; .gitignore covers it) or set AZURE_SPEECH_KEY.
Voice:  tools/audio/voice.txt (default es-ES-XimenaNeural). Changing it later means re-recording everything.
Run:    python3 tools/audio_record.py          (safe to re-run; it only records what's missing)"""
import json,os,re,sys,time,threading
from concurrent.futures import ThreadPoolExecutor
from xml.sax.saxutils import escape
import requests
import azure.cognitiveservices.speech as sdk
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
KEY=os.environ.get("AZURE_SPEECH_KEY") or open(HERE+"/.azure_key").read().strip()
REG="uksouth"
VOICE=(open(HERE+"/audio/voice.txt").read().strip() if os.path.exists(HERE+"/audio/voice.txt") else "es-ES-XimenaNeural")
LANG=VOICE[:5]
OUT=ROOT+"/audio"; os.makedirs(OUT,exist_ok=True)
M=json.load(open(HERE+"/audio/manifest_src.json"))
BAD=re.compile(r"\b(the|why|wrong|which|what)\b",re.I)     # English that slipped into the list: never record
TIM_F=HERE+"/audio/timings.json"; TIM=json.load(open(TIM_F)) if os.path.exists(TIM_F) else {}
lock=threading.Lock(); stats={"ok":0,"429":0,"err":0}
def ssml(t): return f'<speak version="1.0" xml:lang="{LANG}"><voice name="{VOICE}">'+escape(t)+'</voice></speak>'
def clip(k,t):
    fn=f"{OUT}/{k}.mp3"
    if os.path.exists(fn) and os.path.getsize(fn)>500: return
    for a in range(8):
        r=requests.post(f"https://{REG}.tts.speech.microsoft.com/cognitiveservices/v1",data=ssml(t).encode(),
          headers={"Ocp-Apim-Subscription-Key":KEY,"Content-Type":"application/ssml+xml","X-Microsoft-OutputFormat":"audio-24khz-48kbitrate-mono-mp3","User-Agent":"espanol-app"},timeout=60)
        if r.status_code==200 and len(r.content)>500:
            open(fn,"wb").write(r.content)
            with lock: stats["ok"]+=1
            return
        if r.status_code==429:
            with lock: stats["429"]+=1
            time.sleep(min(60,4*(a+1))); continue
        with lock: stats["err"]+=1
        print("ERROR",r.status_code,k,t[:40],r.text[:120]); 
        if r.status_code in (401,403): sys.exit("The key was refused. Check tools/.azure_key, and that this session may reach "+REG+".tts.speech.microsoft.com")
        time.sleep(3)
def para(k,t):
    """passages: one natural take, plus the time each sentence starts (for highlighting)"""
    fn=f"{OUT}/{k}.mp3"
    if os.path.exists(fn) and k in TIM: return
    cfg=sdk.SpeechConfig(subscription=KEY, region=REG)
    cfg.set_speech_synthesis_output_format(sdk.SpeechSynthesisOutputFormat.Audio24Khz48KBitRateMonoMp3)
    cfg.speech_synthesis_voice_name=VOICE
    cfg.set_property(sdk.PropertyId.SpeechServiceResponse_RequestSentenceBoundary,"true")
    for a in range(6):
        syn=sdk.SpeechSynthesizer(speech_config=cfg, audio_config=None); marks=[]
        syn.synthesis_word_boundary.connect(lambda e: marks.append([round(e.audio_offset/1e7,3),e.text_offset,len(e.text)]) if e.boundary_type==sdk.SpeechSynthesisBoundaryType.Sentence else None)
        r=syn.speak_text_async(t).get()
        if r.reason==sdk.ResultReason.SynthesizingAudioCompleted:
            open(fn,"wb").write(r.audio_data)
            with lock:
                TIM[k]=marks; stats["ok"]+=1; json.dump(TIM,open(TIM_F,"w"))
            return
        d=r.cancellation_details.error_details if r.cancellation_details else ""
        with lock: stats["429" if "429" in d or "Too many" in d else "err"]+=1
        time.sleep(min(60,5*(a+1)))
    print("PASSAGE FAILED",k,t[:40])
items=[(k,v) for k,v in M.items() if not BAD.search(v["t"])]
todo=[(k,v) for k,v in items if not (os.path.exists(f"{OUT}/{k}.mp3") and (not v.get("p") or k in TIM))]
chars=sum(len(v["t"]) for k,v in todo)
print(f"{len(todo)} of {len(items)} still to record ({chars} characters, voice {VOICE})")
t0=time.time()
with ThreadPoolExecutor(8) as ex: list(ex.map(lambda kv:(para if kv[1].get("p") else clip)(kv[0],kv[1]["t"]),todo))
json.dump(TIM,open(TIM_F,"w"))
print(stats,"in",round(time.time()-t0),"s")
