import sys, json, soundfile as sf, numpy as np
sys.path.insert(0,'/home/claude/vo2')
from lines import LINES
from kokoro_onnx import Kokoro
k = Kokoro('models/kokoro.onnx', 'models/voices.bin')
d = {}
for key, t in LINES.items():
    a, sr = k.create(t, voice='af_heart', speed=0.92, lang='en-us')
    nz = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0]-240): nz[-1]+2400]
    sf.write(f'{key}.wav', a, sr); d[key] = round(len(a)/sr, 3)
    print(key, d[key], flush=True)
json.dump(d, open('durs.json','w'), indent=1)
print('total', sum(d.values()))
