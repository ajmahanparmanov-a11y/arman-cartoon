"""Разборчивость: распознаём голос прямо из готового микса (argv[1]); argv[2] — timeline.json ролика"""
from tts import *
import json,os
from scipy.signal import resample_poly
x,sr=sf.read(sys.argv[1]); x=x.mean(1).astype(np.float32); r=asr()
for k,v in json.load(open(sys.argv[2] if len(sys.argv)>2 else os.path.dirname(os.path.abspath(__file__))+'/../src/reel/timeline.json'))['voice'].items():
    a=int(max(0,v['at']-.25)*sr); b=int((v['at']+v['dur']+.25)*sr); print(f"{k:7}",rec(r,x[a:b],sr).text)
