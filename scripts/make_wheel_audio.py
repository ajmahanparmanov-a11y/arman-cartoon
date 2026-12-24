"""Procedural soundtrack + sound design for the «Колесо Катастроф» reel.

Reads src/wheel/data.json (the timeline the animation uses) and writes
public/audio/wheel.wav (48 kHz stereo). Everything is synthesized here.
"""
import json
import os
import wave

import numpy as np
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open(os.path.join(ROOT, "src/wheel/data.json"), encoding="utf-8"))
SR = 48000
BEAT = 60 / D["bpm"]
BAR = 4 * BEAT
INTRO, BLOCK, FINALE = D["introSec"], D["blockSec"], D["finaleSec"]
NB = len(D["blocks"])
TOTAL = INTRO + NB * BLOCK + FINALE
FIN = INTRO + NB * BLOCK
LEN = int(TOTAL * SR)
rng = np.random.default_rng(11)

music = np.zeros((2, LEN))
sfx = np.zeros((2, LEN))
verb = np.zeros((2, LEN))


def bstart(k):
    return INTRO + (k - 1) * BLOCK


def tarr(d):
    return np.arange(int(d * SR)) / SR


def noise(d):
    return rng.standard_normal(int(d * SR))


def place(bus, sig, t0, gain=1.0, pan=0.0, send=0.0):
    if sig.ndim == 1:
        sig = np.vstack([sig * np.cos((pan + 1) * np.pi / 4) * 1.414, sig * np.sin((pan + 1) * np.pi / 4) * 1.414])
    i0 = int(round(t0 * SR))
    if i0 < 0:
        sig, i0 = sig[:, -i0:], 0
    n = min(sig.shape[1], LEN - i0)
    if n <= 0:
        return
    bus[:, i0 : i0 + n] += sig[:, :n] * gain
    if send:
        verb[:, i0 : i0 + n] += sig[:, :n] * gain * send


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def lp(x, f, o=2):
    b, a = signal.butter(o, min(f, SR / 2 - 100) / (SR / 2), "low")
    return signal.lfilter(b, a, x)


def hp(x, f, o=2):
    b, a = signal.butter(o, f / (SR / 2), "high")
    return signal.lfilter(b, a, x)


def bp(x, f1, f2, o=2):
    b, a = signal.butter(o, [f1 / (SR / 2), min(f2, SR / 2 - 100) / (SR / 2)], "band")
    return signal.lfilter(b, a, x)


def fade(x, fin=0.004, fout=0.02):
    n = len(x)
    a, b = min(int(fin * SR), n // 2), min(int(fout * SR), n // 2)
    if a:
        x[:a] *= np.linspace(0, 1, a)
    if b:
        x[-b:] *= np.linspace(1, 0, b)
    return x


def saw(f, t):
    ph = np.cumsum(np.broadcast_to(f, t.shape) / SR) if np.ndim(f) else f * t
    return 2 * (ph % 1.0) - 1


def env_ad(n, a, d, sus=0.0):
    t = np.arange(n) / SR
    return np.where(t < a, t / max(a, 1e-4), np.exp(-(t - a) / max(d, 1e-4)) * (1 - sus) + sus)


# ---------------------------------------------------------------- instruments
def kick(g=1.0):
    t = tarr(0.45)
    f = 45 + 95 * np.exp(-t * 28)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7.5)
    s[: int(0.004 * SR)] += hp(noise(0.004), 2000) * 0.4
    return fade(s * g)


def snare(g=1.0):
    t = tarr(0.25)
    return fade((np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.6 + bp(noise(0.25), 900, 9000) * np.exp(-t * 18) * 0.8) * g)


def hat(g=1.0, d=0.05):
    return fade(hp(noise(d), 7000) * np.exp(-tarr(d) / (d / 3)) * g)


def crash(g=1.0):
    t = tarr(1.8)
    return fade(hp(noise(1.8), 4500) * np.exp(-t * 2.2) * g * 0.5)


def thump(f0=90, f1=40, d=0.5, g=1.0):
    t = tarr(d)
    f = f1 + (f0 - f1) * np.exp(-t * 20)
    return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * (6 / d)) * g)


def taiko(g=1.0):
    s = thump(110, 55, 0.7, 1.2)
    s[: int(0.03 * SR)] += lp(noise(0.03), 1200) * 0.6
    return s * g


def bass(m, d, cutoff=700):
    t = tarr(d)
    f = mtof(m)
    s = lp(saw(f, t) * 0.6 + np.sin(2 * np.pi * f * t) * 0.6, cutoff)
    return fade(s * env_ad(len(t), 0.005, d * 0.6, 0.3), 0.004, 0.03)


def pad(notes, d, cutoff=1500, trem=0.0):
    t = tarr(d)
    s = np.zeros(len(t))
    for m in notes:
        for det in (-0.12, 0.0, 0.11):
            s += saw(mtof(m + det), t + rng.random())
    s = lp(s / (len(notes) * 3), cutoff)
    a = np.minimum(1, t / 0.3) * np.minimum(1, (d - t) / 0.3)
    if trem:
        a = a * (1 - trem * 0.5 * (1 + np.sin(2 * np.pi * 8 * t)))
    return s * a * 0.5


def pluck(m, d=0.45):
    t = tarr(d)
    f = mtof(m)
    return fade(lp(saw(f, t) * 0.5 + np.sin(2 * np.pi * f * t), 2600) * np.exp(-t * 9) * 0.5)


def musicbox(m, d=1.2):
    t = tarr(d)
    f = mtof(m)
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 6) + 0.2 * np.sin(2 * np.pi * f * 5.2 * t) * np.exp(-t * 12)
    return fade(s * np.exp(-t * 3.2) * 0.45, 0.002, 0.05)


def lead(m, d):
    t = tarr(d)
    f = mtof(m) * (1 + 0.006 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t * 3))
    s = lp(signal.square(2 * np.pi * np.cumsum(f) / SR, 0.35), 2400)
    return fade(s * env_ad(len(t), 0.02, d, 0.65) * 0.28, 0.01, 0.06)


def riser(d, f0=300, f1=6000):
    n = noise(d)
    out = np.zeros(len(n))
    seg = int(0.02 * SR)
    for k in range(0, len(n), seg):
        fc = f0 * (f1 / f0) ** (k / len(n))
        chunk = n[max(0, k - 2048) : k + seg]
        out[k : k + seg] = bp(chunk, fc * 0.7, fc * 1.3)[-len(out[k : k + seg]) :]
    return out * (tarr(d) / d) ** 2 * 0.6


def metal(freqs, d, decay=5.0, g=1.0):
    t = tarr(d)
    s = sum(np.sin(2 * np.pi * f * t + rng.random() * 6) * np.exp(-t * decay * (1 + i * 0.4)) for i, f in enumerate(freqs))
    return fade(s / len(freqs) * g, 0.001)


def whoosh(d=0.7, peak=0.6, f0=500, f1=3500):
    n = noise(d)
    t = tarr(d)
    out = np.zeros(len(n))
    seg = int(0.01 * SR)
    for k in range(0, len(n), seg):
        fc = f0 * (f1 / f0) ** (min(1, k / (peak * len(n))))
        if k > peak * len(n):
            fc = f1 * (f0 / f1) ** ((k - peak * len(n)) / ((1 - peak) * len(n)))
        chunk = n[max(0, k - 2048) : k + seg]
        out[k : k + seg] = bp(chunk, fc * 0.6, fc * 1.6)[-len(out[k : k + seg]) :]
    e = np.where(t < peak * d, (t / (peak * d)) ** 2, np.exp(-(t - peak * d) * 10))
    return out * e * 0.7


def blip(f0, f1, d=0.09, g=1.0):
    t = tarr(d)
    f = f0 * (f1 / f0) ** (t / d)
    return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * (5 / d)) * g, 0.001)


def bell(f0, d=2.5, g=1.0):
    ratios = (0.5, 1.0, 1.19, 1.5, 2.0, 2.52, 3.0, 4.07)
    t = tarr(d)
    s = sum(np.sin(2 * np.pi * f0 * r * t + rng.random() * 6) * np.exp(-t * (0.8 + i * 0.55)) / (1 + i * 0.3) for i, r in enumerate(ratios))
    s[: int(0.01 * SR)] += hp(noise(0.01), 2000) * 0.5
    return fade(s * g / 3, 0.001, 0.2)


def voice(f0, d, vowel=(700, 1150, 2700)):
    t = tarr(d)
    f = f0 * (1 + 0.04 * np.sin(2 * np.pi * 5 * t)) * (1 + 0.2 * np.sin(np.pi * t / d))
    src = saw(f, t) + 0.4 * noise(d)
    v = bp(src, vowel[0] * 0.8, vowel[0] * 1.2) + bp(src, vowel[1] * 0.85, vowel[1] * 1.15) * 0.7 + bp(src, vowel[2] * 0.9, vowel[2] * 1.1) * 0.3
    return fade(np.tanh(v * 2) * np.sin(np.pi * t / d) ** 0.6 * 0.4, 0.01, 0.05)


# ---------------------------------------------------------------- music
CH = {
    "Dm": (38, [62, 65, 69]),
    "Bb": (34, [58, 62, 65]),
    "Gm": (31, [55, 58, 62]),
    "A": (33, [57, 61, 64]),
    "C": (36, [60, 64, 67]),
    "F": (29, [57, 60, 65]),
    "D": (38, [62, 66, 69]),
    "G": (31, [55, 59, 62]),
    "Bm": (35, [59, 62, 66]),
}


def groove(t0, dur, ch, style, energy=1.0):
    """Fill [t0, t0+dur) with one chord in a style."""
    root, notes = CH[ch]
    beats = int(round(dur / BEAT))
    if style in ("spin", "fire", "epic", "win", "spin2"):
        place(music, pad(notes, dur + 0.2, 1700 if style != "fire" else 1200), t0, 0.32 if style != "fire" else 0.5, 0, 0.35)
        for e in range(beats * 2):
            m = root + (12 if e % 4 == 3 else 0)
            place(music, bass(m, BEAT / 2 * 0.9), t0 + e * BEAT / 2, 0.5)
        for b in range(beats):
            tb = t0 + b * BEAT
            place(music, kick(), tb, 0.85 * energy)
            if b % 2 == 1:
                place(music, snare(), tb, 0.5, 0, 0.25)
            for h in range(2 if style != "spin" else 4):
                step = BEAT / (2 if style != "spin" else 4)
                place(music, hat(0.45 if h % 2 else 0.3), tb + h * step, 0.45, 0.3)
        arp = [notes[0] + 12, notes[1] + 12, notes[2] + 12, notes[1] + 12]
        div = 4 if style in ("spin", "spin2") else 2
        for e in range(beats * div):
            place(music, pluck(arp[e % 4] + (12 if style == "win" else 0)), t0 + e * BEAT / div, 0.26, 0.35 * (1 if e % 2 else -1), 0.3)
        if style == "epic":
            for b in range(beats):
                place(music, taiko(0.8), t0 + b * BEAT + BEAT / 2, 0.35, -0.2, 0.3)
    elif style == "quake":
        place(music, pad(notes, dur + 0.2, 1300, trem=1.0), t0, 0.5, 0, 0.4)
        place(music, bass(root, dur * 0.98, 220), t0, 0.7)
        for b in range(beats):
            place(music, taiko(1.0 if b % 2 == 0 else 0.7), t0 + b * BEAT, 0.8, 0, 0.35)
    elif style == "night":
        place(music, pad(notes, dur + 0.3, 900), t0, 0.55, 0, 0.6)
        place(music, bass(root, dur * 0.95, 200), t0, 0.6)
        place(music, kick(0.7), t0, 0.6)
        for e in range(4):
            place(music, musicbox(notes[e % 3] + 12 + (12 if e == 3 else 0)), t0 + e * BEAT, 0.34, 0.4 * (-1) ** e, 0.7)
    elif style == "dawn":
        place(music, pad(notes, dur + 0.3, 1600), t0, 0.65, 0, 0.5)
        place(music, bass(root, dur * 0.95, 500), t0, 0.75)
        for b in range(beats):
            place(music, kick(0.7 if b % 2 else 0.9), t0 + b * BEAT, 0.7)
        arp = [notes[0] + 12, notes[2] + 12, notes[1] + 24, notes[2] + 12]
        for e in range(beats):
            place(music, pluck(arp[e % 4]), t0 + e * BEAT, 0.42, 0.3 * (-1) ** e, 0.4)
    elif style == "choice":
        place(music, pad(notes, dur + 0.2, 900), t0, 0.7, 0, 0.3)
        for b in range(beats):
            place(music, bass(root, BEAT * 0.3, 600), t0 + b * BEAT, 1.0)
            place(music, hat(0.4, 0.03), t0 + b * BEAT + BEAT / 2, 0.5, -0.3)
            if b % 2 == 0:
                place(music, kick(0.8), t0 + b * BEAT, 0.8)
    elif style == "morning":
        place(music, pad(notes, dur + 0.3, 1800), t0, 0.35, 0, 0.6)
        for e, m in enumerate([74, 78, 81, 78][: beats]):
            place(music, musicbox(m), t0 + e * BEAT, 0.4, 0.3 * (-1) ** e, 0.7)
    elif style == "memorial":
        place(music, pad(notes, dur + 0.5, 1000), t0, 0.5, 0, 0.7)
        place(music, musicbox(notes[2] + 12, 2.0), t0, 0.35, 0.2, 0.8)
        place(music, musicbox(notes[0] + 12, 2.0), t0 + BEAT * 2, 0.3, -0.2, 0.8)
    elif style == "hold":
        place(music, pad(notes + [notes[0] + 12], dur + 0.4, 2000), t0, 0.5, 0, 0.6)
        place(music, bass(root, dur, 500), t0, 0.7)


def seq(t0, t1, chords, style, energy=1.0):
    """Lay chords bar by bar from t0 to t1 (last bar may be shorter)."""
    t = t0
    i = 0
    while t < t1 - 1e-6:
        d = min(BAR, t1 - t)
        groove(t, d, chords[i % len(chords)], style, energy)
        t += d
        i += 1


# intro
seq(0.5, 5.8, ["Dm", "Bb", "Gm", "A"], "spin")
seq(5.8, 7.7, ["Dm"], "hold")
seq(8.6, INTRO, ["D"], "morning")
place(music, riser(1.0, 300, 7000), 7.7, 0.5)
place(music, crash(1.2), 5.8, 0.7, 0.2, 0.3)
place(music, crash(1.4), 8.6, 0.8, -0.2, 0.5)

EVENT = ["quake", "fire", "night", "dawn"]
CONSEQ = ["epic", "fire", "dawn", "win"]
CONSEQ_CH = [["Dm", "Bb", "A"], ["Dm", "Bb", "A"], ["F", "C", "Dm"], ["D", "G", "A"]]
for k in range(1, NB + 1):
    s = bstart(k)
    seq(s, s + 7.0, ["Dm", "Bb", "Gm", "A"] if k != 4 else ["Dm", "Bb", "F", "A"], EVENT[k - 1])
    seq(s + 7.0, s + 11.0, ["Dm", "A"], "choice")
    place(music, riser(1.0, 400, 6000), s + 10.0, 0.45)
    seq(s + 11.0, s + BLOCK, CONSEQ_CH[k - 1], CONSEQ[k - 1], 1.0 if k != 3 else 0.7)
    place(music, crash(), s + 11.0, 0.7, 0.2, 0.3)
    if k == 1:
        place(music, riser(1.0, 200, 5000), s + 13.0, 0.5)

# finale
seq(FIN, FIN + 3.0, ["D", "Bm", "G", "A"], "win")
seq(FIN + 3.0, FIN + 5.6, ["Bb", "A"], "memorial")
seq(FIN + 5.6, FIN + 9.6, ["Dm", "Bb", "Gm", "A"], "spin2")
place(music, crash(1.2), FIN, 0.8, 0.2, 0.4)

# lead melody over the first consequence (tsunami)
LEAD = [(0, 69, 1), (1, 74, 1), (2, 72, 0.5), (2.5, 70, 0.5), (3, 69, 2), (5, 65, 1), (6, 64, 1), (7, 61, 1), (8, 62, 2)]
for b, m, d in LEAD:
    place(music, lead(m, d * BEAT), bstart(1) + 11.0 + b * BEAT, 0.32, 0.1, 0.4)


# ---------------------------------------------------------------- sound effects
def make(kind):
    """Returns (signal, gain, pan, reverb send)."""
    if kind == "slam":
        out = thump(130, 45, 0.6, 1.0)
        out[: int(0.08 * SR)] += hp(noise(0.08), 1200) * np.exp(-tarr(0.08) * 50) * 0.5
        return out, 0.7, 0, 0.3
    if kind == "land":
        boom = thump(110, 32, 1.4, 1.3)
        cl = metal([660, 1320, 1980, 2970], 1.4, 2.5, 0.7)
        out = boom.copy()
        out[: len(cl)] += cl
        return np.tanh(out * 1.2), 0.75, 0, 0.5
    if kind == "stamp":
        out = thump(150, 60, 0.35, 1.0)
        out[: int(0.05 * SR)] += bp(noise(0.05), 400, 4000) * np.exp(-tarr(0.05) * 60)
        return out, 0.7, 0, 0.3
    if kind == "portal":
        d = 1.1
        t = tarr(d)
        f = 200 * (12 ** (t / d))
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + whoosh(d, 0.8, 300, 6000)[: len(t)]
        return fade(s * (t / d)), 0.7, 0, 0.6
    if kind == "fall":
        d = 0.6
        t = tarr(d)
        f = 1400 * (0.35 ** (t / d))
        return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4 * np.minimum(1, t / 0.05)), 0.55, 0, 0.2
    if kind == "thud":
        out = thump(120, 50, 0.4, 1.2)
        out[: int(0.06 * SR)] += lp(noise(0.06), 2000) * np.exp(-tarr(0.06) * 40) * 0.6
        return out, 0.75, 0, 0.2
    if kind == "bells_calm":
        out = np.zeros(int(2.5 * SR))
        for k2, f in enumerate((392, 330)):
            b = bell(f, 2.0, 0.6)
            o = int(k2 * 0.6 * SR)
            out[o : o + len(b)] += b[: len(out) - o]
        return out, 0.35, 0.4, 0.7
    if kind == "card":
        return thump(160, 70, 0.4, 1.0) + np.pad(whoosh(0.3, 0.3, 800, 3000)[: int(0.4 * SR)], (0, max(0, int(0.4 * SR) - int(0.3 * SR))))[: int(0.4 * SR)] * 0.5, 0.6, 0, 0.3
    if kind == "question":
        return metal([880, 1320, 1760], 0.8, 4, 1.0), 0.4, 0, 0.4
    if kind == "pop":
        return blip(500, 1300, 0.08, 1.0), 0.45, 0.2, 0.15
    if kind in ("tick", "tick_hi"):
        f = (2200, 3300) if kind == "tick" else (3300, 4950)
        return metal(f, 0.08, 50, 1.0), 0.6, 0, 0.15
    if kind == "reveal":
        out = thump(120, 45, 0.6, 1.1)
        ch = np.zeros(int(1.2 * SR))
        for k2, m in enumerate((74, 78, 81, 86)):
            b = metal([mtof(m), mtof(m) * 2.01], 1.0, 3, 0.7)
            o = int(k2 * 0.06 * SR)
            ch[o : o + len(b)] += b[: len(ch) - o]
        o2 = np.zeros(len(ch))
        o2[: len(out)] += out
        return o2 + ch / 2.5, 0.6, 0, 0.4
    if kind in ("quake", "quake_small"):
        d = 5.6 if kind == "quake" else 1.8
        t = tarr(d)
        r = lp(noise(d), 90) * 6 + lp(noise(d), 300) * 1.5 * np.abs(lp(noise(d), 6)) * 4
        e = np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 1.2)
        crack = np.zeros(len(t))
        for _ in range(int(d * 6)):
            p = int(rng.random() * (len(t) - 3000))
            c = hp(noise(0.03), 900) * np.exp(-tarr(0.03) * 90)
            crack[p : p + len(c)] += c * rng.random()
        return np.tanh((r * e + crack * 0.4 * e) * 1.2) * 0.8, 0.8 if kind == "quake" else 0.65, 0, 0.3
    if kind == "bells_chaos":
        d = 5.4
        out = np.zeros(int(d * SR))
        for k2 in range(14):
            f = rng.choice([262, 311, 349, 415, 466])
            b = bell(f, 1.8, 0.5)
            o = int((k2 * 0.36 + rng.random() * 0.15) * SR)
            out[o : o + len(b)] += b[: len(out) - o]
        return out * np.linspace(1, 0.3, len(out)), 0.4, 0.3, 0.7
    if kind in ("crash", "crash_big"):
        d = 1.4 if kind == "crash" else 2.2
        t = tarr(d)
        out = thump(70, 30, d, 1.4 if kind == "crash_big" else 1.0)
        rubble = np.zeros(len(t))
        for _ in range(30 if kind == "crash_big" else 16):
            p = int(rng.random() * 0.8 * len(t))
            c = bp(noise(0.06), 300, 3000) * np.exp(-tarr(0.06) * 50)
            rubble[p : p + len(c)] += c * rng.random()
        out = out + rubble * 0.6 + lp(noise(d), 900) * np.exp(-t * 3) * 0.5
        return np.tanh(out * 1.3) * 0.8, 0.8, -0.2 if kind == "crash" else 0.2, 0.45
    if kind == "crowd":
        d = 3.2
        out = np.zeros((2, int(d * SR)))
        for k2 in range(10):
            dd = 0.5 + rng.random() * 0.9
            v = voice(180 + rng.random() * 220, dd, [(700, 1150, 2700), (400, 2000, 2600), (600, 1000, 2500)][k2 % 3])
            o = int(rng.random() * (d - dd) * SR)
            pan = rng.random() * 2 - 1
            out[0, o : o + len(v)] += v * (1 - pan) / 2
            out[1, o : o + len(v)] += v * (1 + pan) / 2
        return out * 0.7, 0.6, 0, 0.5
    if kind == "run":
        out = np.zeros(int(0.9 * SR))
        for k2 in range(6):
            s = thump(140, 80, 0.08, 0.8) + np.pad(bp(noise(0.03), 800, 3000) * 0.3, (0, int(0.05 * SR)))[: int(0.08 * SR)]
            o = int(k2 * 0.14 * SR)
            out[o : o + len(s)] += s
        return out, 0.5, -0.3, 0.1
    if kind == "whoosh":
        w = whoosh(0.7, 0.55)
        return np.vstack([w * np.linspace(0.4, 1.3, len(w)), w * np.linspace(1.3, 0.4, len(w))]), 0.7, 0, 0.1
    if kind == "sea_suck":
        d = 0.9
        t = tarr(d)
        s = lp(noise(d), 600) * (1 - t / d) * 1.5 + bp(noise(d), 1500, 4000) * 0.2 * (1 - t / d)
        return fade(s), 0.6, 0.3, 0.4
    if kind == "wave":
        d = 2.4
        t = tarr(d)
        roar = lp(noise(d), 500) * 3 + bp(noise(d), 600, 4000) * 0.8
        e = np.minimum(1, t / 0.5) ** 2 * np.exp(-np.maximum(0, t - 1.0) * 1.6)
        return np.tanh(roar * e * 1.2) * 0.8, 0.6, 0.2, 0.5
    if kind in ("fire", "fire_far"):
        d = 5.7 if kind == "fire" else 3.7
        t = tarr(d)
        roar = lp(noise(d), 400) * 1.2 * (0.7 + 0.3 * np.abs(lp(noise(d), 3)) * 8).clip(0, 1.5)
        cr = np.zeros(len(t))
        for _ in range(int(d * 22)):
            p = int(rng.random() * (len(t) - 2000))
            c = hp(noise(0.01), 2000) * np.exp(-tarr(0.01) * 300)
            cr[p : p + len(c)] += c * rng.random() * 1.5
        e = np.minimum(1, t / 0.8) * np.minimum(1, (d - t) / 0.6)
        g = 0.7 if kind == "fire" else 0.4
        return (roar + cr) * e * 0.6, g, -0.1, 0.3
    if kind == "cough":
        out = np.zeros(int(0.6 * SR))
        for k2 in range(2):
            dd = 0.16
            c = bp(noise(dd), 300, 2500) * np.exp(-tarr(dd) * 18) + thump(160, 90, dd, 0.4)[: int(dd * SR)]
            o = int(k2 * 0.24 * SR)
            out[o : o + len(c)] += c
        return out, 0.6, 0.1, 0.2
    if kind == "steps":
        out = np.zeros(int(3.2 * SR))
        for k2 in range(9):
            s = bp(noise(0.06), 200, 1800) * np.exp(-tarr(0.06) * 40)
            o = int(k2 * 0.34 * SR)
            out[o : o + len(s)] += s
        return out, 0.45, -0.2, 0.1
    if kind in ("night", "dawn_wind"):
        d = 5.6
        t = tarr(d)
        w = bp(noise(d), 300, 1200) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.25 * t + rng.random()))
        e = np.minimum(1, t / 1.0) * np.minimum(1, (d - t) / 1.0)
        out = w * e * 0.6
        if kind == "dawn_wind":
            for k2 in range(5):
                ch = blip(2600 + rng.random() * 900, 3600 + rng.random() * 600, 0.12, 0.25)
                o = int((0.8 + k2 * 0.9 + rng.random() * 0.3) * SR)
                out[o : o + len(ch)] += ch
        return out, 0.5, 0, 0.4
    if kind == "shiver":
        d = 1.2
        t = tarr(d)
        s = voice(140, d, (400, 900, 2400)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 9 * t)))
        return s, 0.45, 0, 0.2
    if kind == "water":
        d = 3.0
        t = tarr(d)
        s = bp(noise(d), 800, 5000) * (0.6 + 0.4 * np.abs(lp(noise(d), 20)) * 5).clip(0, 1.4)
        return fade(s * 0.4 * np.minimum(1, t / 0.3), 0.01, 0.4), 0.5, -0.2, 0.3
    if kind == "gulp":
        return blip(300, 160, 0.14, 0.9) + np.pad(lp(noise(0.03), 900) * 0.3, (0, int(0.11 * SR)))[: int(0.14 * SR)], 0.6, 0, 0.1
    if kind == "looters":
        out = np.zeros(int(2.5 * SR))
        for k2 in range(8):
            s = thump(120, 70, 0.07, 0.7)
            o = int((k2 * 0.13) * SR)
            out[o : o + len(s)] += s
        cl = metal([1200, 1900, 2700], 0.3, 12, 0.5)
        out[int(0.5 * SR) : int(0.5 * SR) + len(cl)] += cl
        return out, 0.55, 0.3, 0.2
    if kind == "camp":
        d = 3.0
        out = np.zeros((2, int(d * SR)))
        for k2 in range(8):
            dd = 0.4 + rng.random() * 0.5
            v = voice(150 + rng.random() * 160, dd, (500, 1300, 2500)) * 0.35
            o = int(rng.random() * (d - dd) * SR)
            pan = rng.random() * 2 - 1
            out[0, o : o + len(v)] += v * (1 - pan) / 2
            out[1, o : o + len(v)] += v * (1 + pan) / 2
        return out, 0.45, 0, 0.4
    if kind == "bread":
        return blip(400, 900, 0.1, 0.9), 0.5, 0, 0.2
    if kind == "win":
        out = np.zeros(int(1.6 * SR))
        for k2, m in enumerate((62, 66, 69, 74)):
            b = metal([mtof(m + 12), mtof(m + 12) * 2.0], 1.2, 2.5, 0.8)
            o = int(k2 * 0.08 * SR)
            out[o : o + len(b)] += b[: len(out) - o]
        return out / 2.2, 0.6, 0, 0.6
    if kind == "memorial":
        return bell(196, 3.0, 0.8), 0.45, 0, 0.8
    raise ValueError(kind)


def add(kind, t0):
    s, g, p, send = make(kind)
    place(sfx, s, t0, g, p, send)


for t0, kind in D["sfx"]["intro"]:
    add(kind, t0)
for k in range(1, NB + 1):
    for t0, kind in D["sfx"]["blockCommon"] + D["sfx"]["blocks"][k - 1]:
        add(kind, bstart(k) + t0)
    if k < NB:
        add("whoosh", bstart(k + 1) - 0.45)
for t0, kind in D["sfx"]["finale"]:
    add(kind, FIN + t0)


# wheel pegs: the same angle curve as src/wheel/time.ts
SEG = 360 / len(D["wheel"])


def spin_end(s, base_from):
    target = (-(s["land"] + 0.5) * SEG) % 360
    base = base_from + s["turns"] * 360
    return base + ((target - base % 360 + 360) % 360)


S1 = spin_end(D["spin1"], 0)
S2 = spin_end(D["spin2"], S1)


def ease4(k):
    return 1 - (1 - k) ** 4


def angle(t):
    k1 = np.clip((t - D["spin1"]["from"]) / (D["spin1"]["to"] - D["spin1"]["from"]), 0, 1)
    tf = t - FIN
    k2 = np.clip((tf - D["spin2"]["from"]) / (D["spin2"]["to"] - D["spin2"]["from"]), 0, 1)
    return S1 * ease4(k1) + (S2 - S1) * ease4(k2)


ts = np.arange(0, TOTAL, 0.001)
peg = np.floor(angle(ts) / SEG)
for i in np.nonzero(np.diff(peg) != 0)[0]:
    tt = ts[i + 1]
    place(sfx, metal([2600, 3900], 0.05, 70, 1.0), tt, 0.42, 0.05, 0.1)


# ---------------------------------------------------------------- mix
ir_len = int(1.6 * SR)
tir = np.arange(ir_len) / SR
irs = [hp(rng.standard_normal(ir_len), 200) * np.exp(-tir * 3.2) for _ in range(2)]
wet = np.vstack([signal.fftconvolve(verb[c], irs[c])[:LEN] for c in range(2)]) * 0.06

env = lp(np.abs(sfx).mean(axis=0), 8)
duck = 1 - 0.35 * np.clip(env / (env.max() + 1e-9) * 3, 0, 1)
mix = music * 0.55 * duck + sfx * 0.8 + wet
fi = int(0.02 * SR)
mix[:, :fi] *= np.linspace(0, 1, fi)
fo = int(0.4 * SR)
mix[:, -fo:] *= np.linspace(1, 0, fo) ** 2


def limiter(x, ceiling=0.8, release=0.08):
    a = np.abs(x).max(axis=0)
    win = int(0.005 * SR)
    env = np.maximum.reduce([np.roll(a, k) for k in range(-win, win + 1, max(1, win // 8))])
    g = np.minimum(1.0, ceiling / np.maximum(env, 1e-9))
    coef = np.exp(-1 / (release * SR))
    g = signal.lfilter([1 - coef], [1, -coef], g[::-1])[::-1]
    g = np.minimum(g, np.minimum(1.0, ceiling / np.maximum(env, 1e-9)) * 1.02)
    return np.tanh(x * g / ceiling * 1.05) * ceiling / np.tanh(1.05)


# section leveller: pull each section part-way toward the average loudness
SECTIONS = [(0, INTRO)]
for k in range(1, NB + 1):
    b = bstart(k)
    SECTIONS += [(b, b + 7.0), (b + 7.0, b + 11.0), (b + 11.0, b + BLOCK)]
SECTIONS += [(FIN, FIN + 3.0), (FIN + 3.0, FIN + 5.6), (FIN + 5.6, TOTAL)]
weighted = np.vstack([hp(mix[c], 150) for c in range(2)])
levels = [np.sqrt((weighted[:, int(a * SR) : int(b * SR)] ** 2).mean()) for a, b in SECTIONS]
ref = np.exp(np.mean(np.log(levels)))
gain = np.ones(LEN)
for (a, b), lv in zip(SECTIONS, levels):
    gain[int(a * SR) : int(b * SR)] = np.clip((ref / lv) ** 0.7, 0.5, 2.5)
gain = signal.filtfilt(*signal.butter(1, 4 / (SR / 2)), gain)
mix = mix * gain
mix = mix * (0.18 / np.sqrt((mix**2).mean()))
mix = limiter(mix)
mix = np.vstack([lp(mix[c], 17000, 4) for c in range(2)])
tp = np.abs(signal.resample_poly(mix, 4, 1, axis=1)).max()
mix *= min(1.0, 0.84 / tp)

out = os.path.join(ROOT, "public/audio/wheel.wav")
os.makedirs(os.path.dirname(out), exist_ok=True)
pcm = (np.clip(mix.T, -1, 1) * 32767).astype("<i2")
with wave.open(out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print(out, f"{TOTAL:.2f}s", "ticks", int((np.diff(peg) != 0).sum()))
