"""Emotional piano + soft strings bed.  usage: music2.py TOTAL T_ASK T_END out.wav
Quiet, intimate piano for the home tour; strings and a fuller arpeggio rise at
the AI search (T_ASK); everything resolves home on D at T_END."""
import sys, numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
from scipy.io import wavfile

SR = 44100
TOTAL, T_ASK, T_END, START = map(float, sys.argv[1:5]); OUT = sys.argv[5]
N = int(SR * (TOTAL + 0.5))
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)

BPM = 72; BEAT = 60 / BPM; BAR = 4 * BEAT
def hz(m): return 440 * 2 ** ((m - 69) / 12)

def piano(m, t0, vel=0.5, dur=4.0, pan=0.0):
    f = hz(m); n = int(SR * dur); t = np.arange(n) / SR
    s = np.zeros(n)
    bright = 0.6 + 0.6 * vel
    for k in range(1, 11):
        fk = k * f * np.sqrt(1 + 0.00035 * k * k)
        if fk > 9000: break
        a = (1 / k ** (2.1 - bright)) * (1 if k == 1 else 0.85)
        dec = 0.55 + 0.22 * k + f / 900
        s += a * np.sin(2 * np.pi * fk * t + rng.uniform(0, 6.28)) * (0.75 * np.exp(-t * dec) + 0.25 * np.exp(-t * dec * 0.25))
    s *= np.minimum(1, t / 0.004) * vel
    s += 0.02 * vel * rng.standard_normal(n) * np.exp(-t * 60)   # soft hammer
    i = int(t0 * SR); j = min(N, i + n)
    if i >= N: return
    gl, gr = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    L[i:j] += gl * s[:j - i]; R[i:j] += gr * s[:j - i]

SL = np.zeros(N); SRr = np.zeros(N)
def strings(ms, t0, t1, amp):
    n = int(SR * (t1 - t0 + 2.5)); t = np.arange(n) / SR
    for m in ms:
        f = hz(m)
        for d, side in ((-6, 0), (-2, 1), (3, 0), (7, 1)):
            fd = f * 2 ** (d / 1200)
            ph = 2 * np.pi * fd * t + 0.003 * np.sin(2 * np.pi * 5.2 * t + rng.uniform(0, 6))
            v = sum(np.sin(k * ph) / k for k in range(1, 9) if k * fd < 5000)
            env = np.minimum(1, t / 2.2) * np.clip((t1 - t0 + 2.5 - t) / 2.5, 0, 1)
            (SL if side == 0 else SRr)[int(t0 * SR):int(t0 * SR) + n][:N - int(t0 * SR)] += (amp * env * v)[:max(0, N - int(t0 * SR))]

# progression (MIDI roots / voicings), two bars each
CH = [  # bass, chord tones
    (38, [62, 66, 69, 73]),   # Dmaj7
    (37, [61, 64, 69, 73]),   # A/C#
    (35, [62, 66, 69, 71]),   # Bm7
    (31, [62, 66, 67, 71]),   # Gmaj7
    (40, [62, 67, 71, 74]),   # Em7
    (33, [61, 64, 69, 76]),   # A
    (35, [62, 66, 69, 74]),   # Bm
    (31, [59, 62, 67, 74]),   # G
]
SPAN = 2 * BAR

def intensity(t):  # 0 quiet .. 1 full
    if t < T_ASK - 2: return 0.0
    if t < T_ASK + 6: return (t - (T_ASK - 2)) / 8
    if t < T_END - 6: return 1.0
    return max(0.25, 1 - (t - (T_END - 6)) / 6)

t = START + 0.3; ci = 0
while t < T_END - 0.2:
    bass, tones = CH[ci % len(CH)]
    if t + SPAN > T_END - 0.2: break
    x = intensity(t)
    piano(bass + 12, t, 0.32 + 0.12 * x, 6, -0.25)
    if x > 0.3: piano(bass, t, 0.22 * x, 6, -0.35)
    # arpeggio: quarters while quiet, eighths once it opens up
    step = BEAT if x < 0.5 else BEAT / 2
    pat = [0, 2, 1, 3, 2, 1] if step < BEAT else [0, 1, 2, 3]
    k = 0; tt = t + (BEAT if step == BEAT else step)
    while tt < t + SPAN - 0.05:
        m = tones[pat[k % len(pat)]]
        piano(m, tt, (0.2 + 0.1 * x) * (1.0 if k % 2 == 0 else 0.8), 4, 0.15 * ((k % 3) - 1))
        k += 1; tt += step
    # a gentle top-line once the strings are in
    if x > 0.6 and ci % 2 == 0:
        piano(tones[-1] + 12, t + BEAT * 2, 0.22, 5, 0.3)
        piano(tones[-2] + 12, t + BEAT * 5, 0.18, 5, 0.3)
    if x > 0.05:
        strings([bass + 12] + tones[:3], t, t + SPAN, 0.010 + 0.030 * x)
    t += SPAN; ci += 1

if START > 0:
    strings([38, 45], 0.0, START + 0.6, 0.012)

# resolution: home on D, let it ring
t_res = T_END - 0.2
piano(26, t_res, 0.30, 9, -0.3); piano(38, t_res, 0.35, 9, -0.2)
for i, m in enumerate([62, 66, 69, 74, 78]):
    piano(m, t_res + 0.09 * i, 0.26 - 0.02 * i, 9, -0.2 + 0.12 * i)
strings([50, 57, 62, 66], t_res - 0.5, min(TOTAL - 1, t_res + 4), 0.022)

# gentle low-pass on strings, mix, reverb
sos = butter(2, 2600, 'low', fs=SR, output='sos')
L += sosfilt(sos, SL); R += sosfilt(sos, SRr)
ir_n = int(SR * 3.2); ti = np.arange(ir_n) / SR
irL = rng.standard_normal(ir_n) * np.exp(-ti * 2.1); irR = rng.standard_normal(ir_n) * np.exp(-ti * 2.1)
irL = sosfilt(butter(1, 5000, 'low', fs=SR, output='sos'), irL); irR = sosfilt(butter(1, 5000, 'low', fs=SR, output='sos'), irR)
irL /= np.sqrt((irL ** 2).sum()); irR /= np.sqrt((irR ** 2).sum())
wl = fftconvolve(L, irL)[:N]; wr = fftconvolve(R, irR)[:N]
L = 0.72 * L + 0.55 * wl; R = 0.72 * R + 0.55 * wr
# fade in/out
env = np.ones(N); fi = int(SR * 1.2); env[:fi] = np.linspace(0, 1, fi)
fo = int(SR * 2); env[-fo:] = np.linspace(1, 0, fo) ** 2
y = np.stack([L * env, R * env], 1)
y /= np.abs(y).max() / 0.8
wavfile.write(OUT, SR, y.astype(np.float32))
print('ok', OUT, N / SR)
