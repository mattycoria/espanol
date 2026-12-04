#!/usr/bin/env python3
"""Tells the app which recordings exist (src/p6b_audman.js). Run after audio_record.py, then build."""
import json,os,subprocess
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
M=json.load(open(HERE+"/audio/manifest_src.json")); TF=HERE+"/audio/timings.json"; TIM=json.load(open(TF)) if os.path.exists(TF) else {}
D=ROOT+"/audio"; have={f[:-4] for f in os.listdir(D) if f.endswith('.mp3') and os.path.getsize(D+'/'+f)>500} if os.path.isdir(D) else set()
def dur(k): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"{D}/{k}.mp3"]).decode().strip())
clips=[];paras={}
for k,v in M.items():
    if k not in have: continue
    if v.get('p'):
        if k in TIM: paras[k]=[round(dur(k),2),TIM[k]]
    else: clips.append(k)
open(ROOT+"/src/p6b_audman.js","w").write('const AUDK=new Set("'+" ".join(clips)+'".split(" ").filter(Boolean));\nconst AUDP='+json.dumps(paras,separators=(',',':'))+';\nconst AUDN=AUDK.size+Object.keys(AUDP).length;\n')
missing=[v["t"] for k,v in M.items() if k not in have]
print(len(clips),"clips and",len(paras),"passages ready;",len(missing),"not recorded yet")
