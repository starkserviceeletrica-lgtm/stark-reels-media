#!/usr/bin/env python3
"""Gera a trilha de efeitos sonoros (pop, bing, whoosh) sintetizados, sem samples de terceiros.
Uso: python3 sfx.py spec.json duracao_seg saida.wav   (usa spec["sfx"] = [{"t":1.2,"k":"ding"}, ...])"""
import sys, json, wave
import numpy as np
SR = 48000
rng = np.random.default_rng(7)

def env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)

def pop(f0=420, f1=980, dur=.09):        # bolha: tom curto que sobe de altura
    n = int(SR * dur); t = np.arange(n) / SR
    f = f0 + (f1 - f0) * (t / dur) ** .6
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .002, .025) * .9

def ding(f=1568, dur=.7):                  # "bingzinho": sino com harmônicos
    n = int(SR * dur); t = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * m * t) for m, a in [(1, 1), (2.01, .35), (3.02, .15), (4.2, .06)])
    return s * env(n, .003, .16) * .45

def click(dur=.03):
    n = int(SR * dur)
    return rng.standard_normal(n) * env(n, .0005, .004) * .5

def whoosh(dur=.38):                       # ar passando: ruído filtrado que cresce e some
    n = int(SR * dur); x = rng.standard_normal(n)
    y = np.convolve(x, np.ones(24) / 24, 'same')
    t = np.arange(n) / n
    return y * np.sin(np.pi * t) ** 2 * 1.6

def make(k):
    if k == "ding":
        a = ding(); b = pop(700, 1300, .05) * .5; a[:len(b)] += b; return a
    if k == "ding2": return ding(2093)
    return {"pop": pop, "whoosh": whoosh, "click": click}[k]()

spec = json.load(open(sys.argv[1])); dur = float(sys.argv[2])
out = np.zeros(int(SR * dur) + SR)
for ev in spec.get("sfx", []):
    s = make(ev["k"]) * ev.get("g", 1.0); i = int(ev["t"] * SR)
    out[i:i + len(s)] += s[:len(out) - i]
out = out[:int(SR * dur)]
peak = np.abs(out).max() or 1; out = out / max(peak, 1.0) * .9
pcm = (np.repeat(out[:, None], 2, axis=1) * 32767).astype(np.int16)
w = wave.open(sys.argv[3], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
print('sfx', len(spec.get('sfx', [])), 'eventos ->', sys.argv[3])
