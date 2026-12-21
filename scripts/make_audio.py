"""Procedural soundtrack + sound design for the zombie reel.

Reads src/reel/timeline.json (the same timeline the animation uses) and writes
public/audio/soundtrack.wav (48 kHz, stereo). Everything is synthesized here:
no samples, no external services.
"""
import json
import os
import wave

import numpy as np
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TL = json.load(open(os.path.join(ROOT, "src/reel/timeline.json"), encoding="utf-8"))
SR = 48000
BPM = TL["bpm"]
BEAT = 60 / BPM
BAR = 4 * BEAT
INTRO, RULE, OUTRO = TL["introSec"], TL["ruleSec"], TL["outroSec"]
N = len(TL["rules"])
WORLD = INTRO + N * RULE + OUTRO
# horror interludes are spliced into the (frozen) world timeline, like math.ts
INSERTS = []
_acc = 0.0
for _ins in TL["inserts"]:
    _at = INTRO + _ins["afterRule"] * RULE
    INSERTS.append({"id": _ins["id"], "at": _at, "dur": _ins["sec"], "real": _at + _acc})
    _acc += _ins["sec"]
TOTAL = WORLD + _acc
LEN = int(TOTAL * SR)
rng = np.random.default_rng(7)


def rt(tw):
    """World time -> real (video) time."""
    return tw + sum(i["dur"] for i in INSERTS if tw >= i["at"] - 1e-9)


def world_start(i):
    return 0 if i == 0 else INTRO + (i - 1) * RULE if i <= N else INTRO + N * RULE


def scene_start(i):
    return rt(world_start(i))


music = np.zeros((2, LEN))
sfx = np.zeros((2, LEN))
verb_send = np.zeros((2, LEN))


def tarr(d):
    return np.arange(int(d * SR)) / SR


def place(bus, sig, t0, gain=1.0, pan=0.0, send=0.0):
    if sig.ndim == 1:
        l = np.cos((pan + 1) * np.pi / 4)
        r = np.sin((pan + 1) * np.pi / 4)
        sig = np.vstack([sig * l * 1.414, sig * r * 1.414])
    i0 = int(round(t0 * SR))
    if i0 < 0:
        sig = sig[:, -i0:]
        i0 = 0
    n = min(sig.shape[1], LEN - i0)
    if n <= 0:
        return
    bus[:, i0 : i0 + n] += sig[:, :n] * gain
    if send:
        verb_send[:, i0 : i0 + n] += sig[:, :n] * gain * send


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def lp(x, f, order=2):
    b, a = signal.butter(order, min(f, SR / 2 - 100) / (SR / 2), "low")
    return signal.lfilter(b, a, x)


def hp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), "high")
    return signal.lfilter(b, a, x)


def bp(x, f1, f2, order=2):
    b, a = signal.butter(order, [f1 / (SR / 2), min(f2, SR / 2 - 100) / (SR / 2)], "band")
    return signal.lfilter(b, a, x)


def env_ad(n, a, d, sus=0.0):
    t = np.arange(n) / SR
    e = np.where(t < a, t / max(a, 1e-4), np.exp(-(t - a) / max(d, 1e-4)) * (1 - sus) + sus)
    return e


def fade(x, fin=0.004, fout=0.02):
    n = len(x)
    a = min(int(fin * SR), n // 2)
    b = min(int(fout * SR), n // 2)
    if a:
        x[:a] *= np.linspace(0, 1, a)
    if b:
        x[-b:] *= np.linspace(1, 0, b)
    return x


def saw(f, t):
    ph = np.cumsum(np.broadcast_to(f, t.shape) / SR) if np.ndim(f) else f * t
    return 2 * (ph % 1.0) - 1


def noise(d):
    return rng.standard_normal(int(d * SR))


# ---------------------------------------------------------------- instruments
def kick(g=1.0):
    t = tarr(0.45)
    f = 45 + 95 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * 7.5)
    s[: int(0.004 * SR)] += hp(noise(0.004), 2000) * 0.4
    return fade(s * g)


def snare(g=1.0):
    t = tarr(0.25)
    body = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30)
    n = bp(noise(0.25), 900, 9000) * np.exp(-t * 18)
    return fade((body * 0.6 + n * 0.8) * g)


def hat(g=1.0, d=0.05):
    t = tarr(d)
    return fade(hp(noise(d), 7000) * np.exp(-t / (d / 3)) * g)


def crash(g=1.0):
    t = tarr(1.8)
    return fade(hp(noise(1.8), 4500) * np.exp(-t * 2.2) * g * 0.5)


def bass(m, d, cutoff=700):
    t = tarr(d)
    f = mtof(m)
    s = saw(f, t) * 0.6 + np.sin(2 * np.pi * f * t) * 0.6
    s = lp(s, cutoff)
    return fade(s * env_ad(len(t), 0.005, d * 0.6, 0.3), 0.004, 0.03)


def pad(notes, d):
    t = tarr(d)
    s = np.zeros(len(t))
    for m in notes:
        for det in (-0.12, 0.0, 0.11):
            s += saw(mtof(m + det), t + rng.random())
    s = lp(s / (len(notes) * 3), 1500)
    a = np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.4)
    return s * a * 0.5


def pluck(m, d=0.45):
    t = tarr(d)
    f = mtof(m)
    s = saw(f, t) * 0.5 + np.sin(2 * np.pi * f * t)
    s = lp(s, 2600) * np.exp(-t * 9)
    return fade(s * 0.5)


def musicbox(m, d=1.2):
    t = tarr(d)
    f = mtof(m)
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 6) + 0.2 * np.sin(2 * np.pi * f * 5.2 * t) * np.exp(-t * 12)
    return fade(s * np.exp(-t * 3.2) * 0.45, 0.002, 0.05)


def lead(m, d):
    t = tarr(d)
    f = mtof(m) * (1 + 0.006 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t * 3))
    s = signal.square(2 * np.pi * np.cumsum(f) / SR, 0.35)
    s = lp(s, 2400)
    return fade(s * env_ad(len(t), 0.02, d, 0.65) * 0.28, 0.01, 0.06)


def riser(d, f0=300, f1=6000):
    n = noise(d)
    t = tarr(d)
    out = np.zeros(len(n))
    seg = int(0.02 * SR)
    for k in range(0, len(n), seg):
        fc = f0 * (f1 / f0) ** (k / len(n))
        chunk = n[max(0, k - 2048) : k + seg]
        out[k : k + seg] = bp(chunk, fc * 0.7, fc * 1.3)[-len(out[k : k + seg]) :]
    return out * (t / d) ** 2 * 0.6


# ---------------------------------------------------------------- harmony plan
CH = {
    "Dm": (38, [62, 65, 69]),
    "Bb": (34, [58, 62, 65]),
    "A": (33, [57, 61, 64]),
    "C": (36, [60, 64, 67]),
    "D": (38, [62, 66, 69]),
    "Bm": (35, [59, 62, 66]),
    "G": (31, [55, 59, 62]),
}
bars = []  # (start, chord, section)
for b in range(4):
    bars.append((b * BAR, "A" if b == 3 else "Dm", "intro"))
for r in range(1, N + 1):
    s0 = scene_start(r)
    prog = ["Bb", "C", "A"] if r == N else ["Dm", "Bb", "A"]
    sec = "groove" if r <= 5 else "lead" if r <= 7 else "night" if r <= 9 else "build"
    for k in range(3):
        bars.append((s0 + k * BAR, prog[k], sec))
o = scene_start(N + 1)
bars += [(o, "D", "outro"), (o + BAR, "Bm", "outro"), (o + 2 * BAR, "G", "outro"), (o + 2.5 * BAR, "A", "outro_half"), (o + 3 * BAR, "D", "final")]

LEAD_PHRASE = [(0, 69, 1), (1.5, 65, 0.5), (2, 74, 1.5), (4, 74, 1), (5, 72, 0.5), (5.5, 70, 0.5), (6, 65, 2), (8, 64, 1), (9, 73, 1), (10, 69, 2)]

for idx, (s0, ch, sec) in enumerate(bars):
    root, notes = CH[ch]
    dur = BAR / 2 if sec == "outro_half" or (sec == "outro" and ch == "G") else BAR
    if sec == "outro" and ch == "G":
        dur = BAR / 2
    # pad
    padg = 0.55 if sec in ("intro", "night") else 0.35
    if sec != "final":
        place(music, pad(notes, dur + 0.25), s0, padg, 0, 0.4)
    else:
        place(music, pad(notes + [74], 2.0), s0, 0.6, 0, 0.6)
    # bass
    if sec in ("groove", "lead", "build", "outro", "outro_half"):
        for e in range(int(dur / (BEAT / 2))):
            if sec == "build" and idx % 3 == 0 and e % 2:
                continue
            m = root + (12 if e % 4 == 3 else 0)
            place(music, bass(m, BEAT / 2 * 0.9), s0 + e * BEAT / 2, 0.55)
    elif sec == "night":
        place(music, bass(root, BAR * 0.95, 260), s0, 0.75)
    elif sec == "intro":
        place(music, bass(root, BAR * 0.95, 200), s0, 0.6 if s0 >= 2 * BAR else 0.0)
    elif sec == "final":
        place(music, bass(root, 2.0, 400), s0, 0.8)
    # drums
    beats = int(round(dur / BEAT))
    for bt in range(beats):
        tb = s0 + bt * BEAT
        if sec in ("groove", "lead", "outro", "outro_half"):
            if bt in (0, 2):
                place(music, kick(), tb, 0.9)
            if bt == 1:
                place(music, kick(0.6), tb + BEAT / 2, 0.8)
            if bt in (1, 3):
                place(music, snare(), tb, 0.55, 0, 0.25)
            for h in range(2):
                place(music, hat(0.5 if h else 0.3), tb + h * BEAT / 2, 0.5, 0.3)
            if sec == "lead" and bt == 3:
                for h in range(2):
                    place(music, hat(0.35), tb + BEAT / 2 + h * BEAT / 4, 0.5, 0.3)
        elif sec == "night":
            if bt == 0:
                place(music, kick(0.8), tb, 0.8)
            if bt == 2:
                place(music, snare(0.7), tb, 0.45, 0, 0.5)
            place(music, hat(0.25, 0.03), tb + BEAT / 2, 0.4, -0.3)
        elif sec == "build":
            k = idx % 3
            place(music, kick(), tb, 0.85)
            if k >= 1:
                sub = 2 if k == 1 else 4
                for sstep in range(sub):
                    place(music, snare(0.3 + 0.5 * ((bt * sub + sstep) / (beats * sub))), tb + sstep * BEAT / sub, 0.5, 0, 0.2)
        elif sec == "intro" and s0 >= 2 * BAR:
            if s0 < 3 * BAR:
                if bt in (0, 2):
                    place(music, kick(0.7), tb, 0.7)
            else:
                for sstep in range(4):
                    place(music, snare(0.2 + 0.7 * ((bt * 4 + sstep) / 16)), tb + sstep * BEAT / 4, 0.45, 0, 0.2)
    # melodic layer
    if sec in ("groove", "lead", "outro", "outro_half", "build"):
        arp = [notes[0] + 12, notes[1] + 12, notes[2] + 12, notes[1] + 12]
        for e in range(int(dur / (BEAT / 2))):
            place(music, pluck(arp[e % 4]), s0 + e * BEAT / 2, 0.32 if sec != "lead" else 0.22, 0.35 * (1 if e % 2 else -1), 0.35)
    if sec == "night":
        for e in range(4):
            place(music, musicbox(notes[e % 3] + 12 + (12 if e == 3 else 0)), s0 + e * BEAT, 0.38, 0.4 * (-1) ** e, 0.7)

# lead melody over rules 6–7
for r in (6, 7):
    s0 = scene_start(r)
    for (b, m, d) in LEAD_PHRASE:
        place(music, lead(m + 12 if r == 7 else m, d * BEAT), s0 + b * BEAT, 0.55, 0.1, 0.4)

# intro music-box motif + risers
motif = [74, 77, 81, 80, 81, 77, 74, 73, 74, 77, 81, 85]
for k, m in enumerate(motif):
    place(music, musicbox(m, 1.6), 0.0 + k * BEAT, 0.42, 0.3 * (-1) ** k, 0.8)
place(music, riser(2.0), INTRO - 2.0, 0.5)
place(music, riser(2.0, 200, 7000), scene_start(N + 1) - 2.0, 0.55)
for tcrash in (INTRO, scene_start(6), scene_start(N), scene_start(N + 1)):
    place(music, crash(), tcrash, 0.7, 0.2, 0.3)
place(music, crash(1.2), scene_start(N + 1) + 3 * BAR, 0.8, -0.2, 0.5)

# night section: low-pass the whole music bus a bit
n0, n1 = int(scene_start(8) * SR), int(scene_start(10) * SR)
for ch in range(2):
    seg = music[ch, n0:n1]
    filt = lp(seg, 1800)
    xf = int(0.3 * SR)
    w = np.ones(len(seg))
    w[:xf] = np.linspace(0, 1, xf)
    w[-xf:] = np.linspace(1, 0, xf)
    music[ch, n0:n1] = seg * (1 - w) + filt * w



def drone(m, d, cutoff=500):
    t = tarr(d)
    s = np.zeros(len(t))
    for det in (-0.08, 0.0, 0.07):
        s += saw(mtof(m + det), t + rng.random())
    s = lp(s / 3, cutoff) + 0.6 * np.sin(2 * np.pi * mtof(m - 12) * t)
    a = np.minimum(1, t / 0.15) * np.minimum(1, (d - t) / 0.3)
    return s * a * (0.8 + 0.2 * np.sin(2 * np.pi * 0.7 * t))


def choir(notes, d):
    t = tarr(d)
    s = np.zeros(len(t))
    for m in notes:
        for det in (-0.15, 0.0, 0.13):
            f = mtof(m + det) * (1 + 0.008 * np.sin(2 * np.pi * (5 + rng.random()) * t + rng.random() * 6))
            s += saw(f, t)
    s /= len(notes) * 3
    v = bp(s, 600, 850) * 1.2 + bp(s, 1000, 1250) * 0.8 + bp(s, 2500, 2900) * 0.3
    a = np.minimum(1, t / 0.8) * np.minimum(1, (d - t) / 0.4)
    return v * a * 1.6


def war_drum(g=1.0):
    out = thump(75, 34, 0.9, 1.3)
    out[: int(0.03 * SR)] += lp(noise(0.03), 900) * 0.5
    return out * g


# ---------------------------------------------------------------- sound effects


def thump(f0=90, f1=40, d=0.5, g=1.0):
    t = tarr(d)
    f = f1 + (f0 - f1) * np.exp(-t * 20)
    return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * (6 / d)) * g)


def metal(freqs, d, decay=5.0, g=1.0):
    t = tarr(d)
    s = sum(np.sin(2 * np.pi * f * t + rng.random() * 6) * np.exp(-t * decay * (1 + i * 0.4)) for i, f in enumerate(freqs))
    return fade(s / len(freqs) * g, 0.001)


def groan(f0=95, d=1.1):
    t = tarr(d)
    vib = 1 + 0.05 * np.sin(2 * np.pi * 4.5 * t) + 0.03 * np.sin(2 * np.pi * 11 * t)
    f = f0 * vib * (1 + 0.15 * np.sin(np.pi * t / d))
    src = saw(f, t) + 0.25 * noise(d)
    s = bp(src, 420, 700) * 1.2 + bp(src, 950, 1300) * 0.8 + bp(src, 2400, 2800) * 0.25
    e = np.sin(np.pi * np.minimum(1, t / d)) ** 0.7
    am = 1 + 0.25 * np.sin(2 * np.pi * 7 * t)
    return fade(np.tanh(s * 2.5) * e * am * 0.45, 0.02, 0.1)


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


def rustle(d=0.5, f=(1500, 6000)):
    n = bp(noise(d), *f)
    am = np.abs(lp(noise(d), 30)) * 3
    return fade(n * am * 0.5)


def make(kind):
    """Returns (signal, gain, pan, reverb send)."""
    if kind == "heart":
        s = thump(70, 40, 0.3, 1.2)
        s2 = thump(60, 38, 0.3, 0.8)
        out = np.zeros(int(0.6 * SR))
        out[: len(s)] += s
        out[int(0.18 * SR) : int(0.18 * SR) + len(s2)] += s2
        return lp(out, 200), 1.0, 0, 0.2
    if kind in ("titlehit", "titlehit2"):
        boom = thump(110, 32, 1.6, 1.4)
        n = lp(noise(0.5), 3000) * np.exp(-tarr(0.5) * 9)
        clang = metal([180, 410, 655, 1020], 1.5, 3.0, 0.6) if kind == "titlehit" else metal([140, 330, 520], 1.2, 3.5, 0.5)
        out = np.zeros(len(boom))
        out += boom
        out[: len(n)] += n * 0.5
        out[: len(clang)] += clang
        return np.tanh(out * 1.3), 0.9, 0, 0.5
    if kind == "slam":
        out = thump(130, 45, 0.6, 1.0)
        out[: int(0.08 * SR)] += hp(noise(0.08), 1200) * np.exp(-tarr(0.08) * 50) * 0.5
        return out, 0.6, 0, 0.2
    if kind == "crack":
        out = np.zeros(int(1.2 * SR))
        for k in range(14):
            p = int(rng.random() * 0.7 * SR)
            c = hp(noise(0.03), 1500) * np.exp(-tarr(0.03) * 120)
            out[p : p + len(c)] += c * (0.5 + rng.random())
        th = thump(80, 30, 1.0, 1.4)
        out[: len(th)] += th
        return out, 0.75, -0.2, 0.4
    if kind == "stamp":
        out = thump(150, 60, 0.35, 1.0)
        out[: int(0.05 * SR)] += bp(noise(0.05), 400, 4000) * np.exp(-tarr(0.05) * 60)
        return out, 0.75, 0, 0.3
    if kind == "groan":
        return groan(98, 1.2), 0.9, 0.35, 0.35
    if kind == "groan2":
        return groan(74, 1.4), 0.95, -0.35, 0.35
    if kind == "kick_can":
        return thump(220, 120, 0.12, 0.6) + metal([1250, 2100], 0.12, 30, 0.4)[: int(0.12 * SR)], 0.8, -0.1, 0.1
    if kind == "clang":
        out = np.zeros(int(1.4 * SR))
        a = metal([523, 1340, 2210, 3170, 4400], 1.2, 2.5, 1.0)
        b = metal([523, 1340, 2210], 0.6, 6, 0.6)
        out[: len(a)] += a
        o2 = int(0.35 * SR)
        out[o2 : o2 + len(b)] += b
        return out, 0.75, 0.25, 0.5
    if kind == "plop":
        return blip(700, 180, 0.14, 0.9) + np.pad(hp(noise(0.01), 3000), (0, int(0.13 * SR))) * 0.2, 0.7, 0.1, 0.15
    if kind == "zip":
        d = 0.32
        n = noise(d)
        teeth = (np.sin(2 * np.pi * np.cumsum(np.linspace(40, 120, len(n))) / SR) > 0.3).astype(float)
        return fade(bp(n, 2000, 8000) * teeth * 0.6), 0.6, 0, 0.1
    if kind == "ding":
        return metal([1318, 2637, 3950], 1.2, 2.2, 1.0), 0.45, 0.3, 0.5
    if kind == "clunk":
        out = thump(160, 80, 0.4, 1.0) + np.pad(metal([300, 720], 0.3, 10, 0.5), (0, int(0.1 * SR)))
        return out, 0.85, 0.15, 0.3
    if kind == "pop":
        return blip(500, 1300, 0.08, 1.0), 0.45, 0.2, 0.15
    if kind == "popbig":
        p = blip(300, 1100, 0.12, 1.0)
        w = whoosh(0.3, 0.4, 800, 3000)
        out = np.zeros(max(len(p), len(w)))
        out[: len(w)] += w * 0.6
        out[: len(p)] += p
        return out, 0.6, -0.2, 0.2
    if kind == "paper":
        return rustle(0.55, (1200, 7000)), 0.55, 0.1, 0.15
    if kind == "buzz":
        t = tarr(0.42)
        s = signal.square(2 * np.pi * 104 * t) * 0.5 + signal.square(2 * np.pi * 110 * t) * 0.5
        return fade(lp(s, 1600) * 0.35), 0.65, 0, 0.1
    if kind == "marker":
        d = 1.6
        t = tarr(d)
        n = bp(noise(d), 2500, 5500) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3.2 * t)))
        return fade(n * 0.25, 0.05, 0.1), 0.6, 0.15, 0.05
    if kind == "clap":
        out = np.zeros(int(0.4 * SR))
        for k, off in enumerate((0, 0.012, 0.024)):
            c = bp(noise(0.25), 900, 4000) * np.exp(-tarr(0.25) * (40 if k < 2 else 14))
            out[int(off * SR) : int(off * SR) + len(c)] += c
        return out * 0.7, 0.7, 0, 0.4
    if kind == "tick":
        return metal([2200, 3300], 0.06, 60, 1.0), 0.45, 0.4, 0.1
    if kind == "chime":
        out = np.zeros(int(1.8 * SR))
        for k, m in enumerate((74, 78, 81, 86)):
            b = metal([mtof(m), mtof(m) * 2.01], 1.4, 2.5, 0.8)
            o = int(k * 0.09 * SR)
            out[o : o + len(b)] += b
        return out / 3, 0.5, 0, 0.6
    if kind == "step":
        return metal([620, 1480], 0.15, 25, 1.0) + np.pad(thump(140, 80, 0.1, 0.5), (0, int(0.05 * SR))), 0.55, -0.15, 0.2
    if kind == "ladder":
        d = 0.6
        scrape = bp(noise(d), 600, 2500) * np.linspace(0.2, 1, int(d * SR)) * 0.4
        cl = metal([420, 980, 1650], 0.6, 6, 1.0)
        out = np.zeros(int(1.1 * SR))
        out[: len(scrape)] += scrape
        out[int(0.45 * SR) : int(0.45 * SR) + len(cl)] += cl
        return out, 0.7, 0, 0.35
    if kind == "click":
        out = np.zeros(int(0.15 * SR))
        for off in (0, 0.07):
            c = hp(noise(0.012), 2500) * np.exp(-tarr(0.012) * 300)
            out[int(off * SR) : int(off * SR) + len(c)] += c
        return out * 0.35, 0.8, 0.1, 0.2
    if kind == "bang":
        out = thump(95, 45, 0.5, 1.3)
        out[: int(0.12 * SR)] += lp(noise(0.12), 1500) * np.exp(-tarr(0.12) * 30) * 0.8
        return np.tanh(out * 1.4), 0.85, -0.4, 0.45
    if kind == "jump":
        return whoosh(0.45, 0.35, 400, 2500), 0.6, 0.3, 0.2
    if kind == "sunrise":
        d = 3.0
        t = tarr(d)
        s = sum(np.sin(2 * np.pi * mtof(m) * t + k) for k, m in enumerate((62, 66, 69, 74, 78, 81)))
        sh = sum(np.sin(2 * np.pi * mtof(m) * t) * (0.5 + 0.5 * np.sin(2 * np.pi * (3 + k) * t)) for k, m in enumerate((86, 90, 93)))
        e = np.minimum(1, t / 1.0) * np.exp(-np.maximum(0, t - 1.4) * 1.5)
        return fade((s / 6 + sh / 6) * e * 0.6), 0.6, 0, 0.7
    # ---- horror kit
    if kind in ("static_hit", "static_burst"):
        d = 0.55 if kind == "static_hit" else 0.9
        t = tarr(d)
        n = noise(d)
        hold = 8 if kind == "static_hit" else 5
        n = np.repeat(n[::hold], hold)[: len(t)]  # crushed
        crackle = (rng.random(len(t)) > 0.9985) * rng.standard_normal(len(t)) * 4
        e = np.exp(-t * 4) * 0.8 + 0.2 if kind == "static_hit" else np.minimum(1, t / 0.6) ** 2
        return fade(hp(n * 0.5 + crackle, 250) * e * 0.55, 0.002, 0.05), 0.65, 0, 0.1
    if kind == "alert":
        d = 2.35
        t = tarr(d)
        s = np.sin(2 * np.pi * 853 * t) + np.sin(2 * np.pi * 960 * t)
        gate = (((t / 0.55) % 1) < 0.82).astype(float)
        gate = lp(gate, 60)
        s = bp(np.tanh(s * 1.5), 300, 3400) * gate
        return fade(s * 0.3, 0.01, 0.05), 0.5, 0, 0.15
    if kind == "scream":
        d = 1.15
        t = tarr(d)
        f = 520 + 520 * (1 - np.exp(-t * 7)) - 260 * np.maximum(0, t - 0.7)
        f = f * (1 + 0.03 * np.sin(2 * np.pi * 7 * t) + 0.015 * rng.standard_normal(len(t)).cumsum() / np.sqrt(len(t)))
        src = saw(f, t) + 0.5 * noise(d)
        v = bp(src, 700, 950) * 1.0 + bp(src, 1100, 1400) * 0.9 + bp(src, 2700, 3300) * 0.5
        e = np.minimum(1, t / 0.04) * np.exp(-np.maximum(0, t - 0.5) * 3)
        return fade(np.tanh(v * 3) * e * 0.5, 0.004, 0.1), 0.85, 0, 0.6
    if kind == "horde_drone":
        d = 4.0
        out = np.zeros(int(d * SR))
        for k in range(16):
            g = groan(55 + rng.random() * 70, 0.9 + rng.random() * 1.2)
            o = int(rng.random() * (d - 1.0) * SR)
            out[o : o + len(g)] += g[: len(out) - o] * (0.25 + 0.2 * rng.random())
        t = tarr(d)
        out = out * np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.3)
        return lp(out, 2500), 0.5, 0, 0.5
    if kind == "crows":
        out = np.zeros(int(2.0 * SR))
        for k in range(5):
            dd = 0.18 + rng.random() * 0.1
            t = tarr(dd)
            f = (750 + rng.random() * 200) * np.exp(-t * 2.5)
            c = bp(saw(f, t) + 0.4 * noise(dd), 900, 2600) * np.sin(np.pi * t / dd) ** 0.5
            o = int((k * 0.32 + rng.random() * 0.08) * SR)
            out[o : o + len(c)] += np.tanh(c * 2) * (1 - k * 0.12)
        return out * 0.35, 0.55, 0.45, 0.5
    if kind == "rain":
        d = 4.0
        t = tarr(d)
        r = lp(hp(noise(d), 400), 7000) * 0.25
        drops = (rng.random(len(t)) > 0.9993) * rng.standard_normal(len(t))
        drops = hp(signal.lfilter([1], [1, -0.9], drops), 1500) * 0.6
        e = np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.4)
        return np.vstack([(r + drops) * e, (lp(hp(noise(d), 400), 7000) * 0.25 + np.roll(drops, 900)) * e]), 0.3, 0, 0.1
    if kind == "thunder":
        d = 2.6
        t = tarr(d)
        crack = hp(noise(0.25), 1200) * np.exp(-tarr(0.25) * 18)
        rum = lp(noise(d), 160) * 3 * (0.6 + 0.4 * np.abs(lp(noise(d), 4)) * 6).clip(0, 1.5)
        rum = rum * np.minimum(1, t / 0.08) * np.exp(-t * 1.4)
        out = rum
        out[: len(crack)] += crack * 0.8
        return np.tanh(out * 1.2) * 0.8, 0.48, -0.1, 0.6
    if kind == "whispers":
        d = 1.8
        out = np.zeros((2, int(d * SR)))
        for k in range(4):
            dd = 1.0 + rng.random() * 0.6
            t = tarr(dd)
            n = noise(dd)
            v = bp(n, 1800, 2600) * 0.8 + bp(n, 3800, 5200) * 0.6 + bp(n, 600, 900) * 0.3
            am = np.clip(np.sin(2 * np.pi * (5 + rng.random() * 3) * t + rng.random() * 6), 0, 1) ** 2
            w = v * am * np.sin(np.pi * t / dd)
            o = int(rng.random() * (d - dd) * SR)
            pan = -0.8 if k % 2 else 0.8
            out[0, o : o + len(w)] += w * (1 - pan) / 2
            out[1, o : o + len(w)] += w * (1 + pan) / 2
        return out * 0.5, 0.5, 0, 0.8
    if kind == "creak":
        d = 1.1
        t = tarr(d)
        rate = 28 + 55 * np.abs(np.sin(np.pi * t / d * 1.3))
        ph = np.cumsum(rate) / SR
        pulses = (np.diff(np.floor(ph), prepend=0) > 0).astype(float)
        s = bp(pulses, 500, 900) * 3 + bp(pulses, 1300, 1700) * 2
        return fade(s * np.sin(np.pi * t / d) * 0.9), 0.65, -0.35, 0.4
    if kind == "squelch":
        d = 0.45
        t = tarr(d)
        b = blip(380, 70, d, 1.0)
        wet = lp(noise(d), 900) * np.exp(-t * 12) * 1.5
        bub = np.zeros(len(t))
        for _ in range(3):
            bl = blip(900 + 500 * rng.random(), 300, 0.05, 0.4)
            o = int(rng.random() * 0.3 * SR)
            bub[o : o + len(bl)] += bl
        return fade(b + wet + bub), 0.75, 0.15, 0.2
    if kind == "sting":
        d = 1.6
        t = tarr(d)
        s = np.zeros(len(t))
        for m in (38, 39, 50, 51, 56, 62, 63, 68):
            f = mtof(m) * (1 + 0.004 * rng.standard_normal())
            s += saw(f, t + rng.random())
        s = lp(s / 8, 3500)
        hi = sum(saw(mtof(m) * (1 + 0.06 * t), t) for m in (86, 87, 92)) / 3
        hi = bp(hi, 1500, 6000) * (0.5 + 0.5 * np.sin(2 * np.pi * 11 * t))
        e = np.minimum(1, t / 0.008) * np.exp(-t * 2.4)
        return fade(np.tanh((s + hi * 0.5) * 2) * e * 0.6, 0.001, 0.1), 0.75, 0, 0.6
    if kind == "horde_small":
        out = np.zeros(int(1.8 * SR))
        for k in range(5):
            g = groan(70 + rng.random() * 50, 0.9 + rng.random() * 0.6)
            o = int(rng.random() * 0.5 * SR)
            out[o : o + len(g)] += g[: len(out) - o] * 0.35
        return out, 0.8, -0.3, 0.4
    if kind == "buzz_elec":
        d = 0.5
        t = tarr(d)
        s = signal.square(2 * np.pi * 120 * t) * 0.4 + hp(noise(d), 3000) * 0.3
        f = np.floor(t * 30).astype(int)
        gate = np.array([1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 1, 1, 0, 1, 0, 0])[np.minimum(f, 15)]
        return fade(lp(s, 4000) * lp(gate.astype(float), 200) * 0.4), 0.6, 0.2, 0.2
    raise ValueError(kind)


def add_sfx(kind, t0):
    s, g, p, send = make(kind)
    place(sfx, s, t0, g, p, send)


for t0, kind in TL["introSfx"]:
    add_sfx(kind, t0)
for r, rule in enumerate(TL["rules"], start=1):
    s0 = scene_start(r)
    add_sfx("slam", s0 + 0.06)
    for t0, kind in rule["sfx"]:
        add_sfx(kind, s0 + t0)
for t0, kind in TL["outroSfx"]:
    add_sfx(kind, scene_start(N + 1) + t0)
# whip-pan whooshes at every scene boundary (camera peak just before the cut)
for i in range(1, N + 2):
    w = whoosh(0.75, 0.55)
    st = np.vstack([w * np.linspace(0.4, 1.3, len(w)), w * np.linspace(1.3, 0.4, len(w))])  # sweeps right → left
    place(sfx, st, rt(world_start(i) - 0.05 - 0.55 * 0.75), 0.75)

for ins in INSERTS:
    r0, d = ins["real"], ins["dur"]
    if ins["id"] == "broadcast":
        place(music, drone(38, 2.65, 380), r0, 0.55)
        place(music, drone(39, 1.4, 900), r0 + 2.6, 0.45)  # it slides a semitone up as the face appears
    elif ins["id"] == "horde":
        place(music, drone(38, d, 300), r0, 0.6)
        place(music, choir([62, 65, 69, 75], d + 0.2), r0, 0.42, 0, 0.6)
        for k in range(int(d / BEAT)):
            place(music, war_drum(1.0 if k % 2 == 0 else 0.7), r0 + k * BEAT, 0.6, 0, 0.35)
        for k in range(4):
            place(music, war_drum(0.5 + 0.12 * k), r0 + d - BEAT + k * BEAT / 4, 0.7, 0, 0.3)
    elif ins["id"] == "lightning":
        place(music, drone(38, d, 220), r0, 0.6)
        place(music, choir([74, 75], 2.4), r0 + 0.2, 0.25, 0, 0.8)

for ins in INSERTS:
    for t0, kind in TL["insertSfx"][ins["id"]]:
        add_sfx(kind, ins["real"] + t0)

# outro: the music dies under the final jump scare
cut = int(rt(world_start(N + 1) + 7.3) * SR)
fcut = int(0.06 * SR)
music[:, cut : cut + fcut] *= np.linspace(1, 0, fcut)
music[:, cut + fcut :] = 0

# ---------------------------------------------------------------- reverb + mix
ir_len = int(1.6 * SR)
tir = np.arange(ir_len) / SR
irs = [hp(rng.standard_normal(ir_len), 200) * np.exp(-tir * 3.2) for _ in range(2)]
wet = np.vstack([signal.fftconvolve(verb_send[c], irs[c])[:LEN] for c in range(2)]) * 0.06

# sidechain-ish duck of the music under loud SFX
env = lp(np.abs(sfx).mean(axis=0), 8)
duck = 1 - 0.35 * np.clip(env / (env.max() + 1e-9) * 3, 0, 1)
mix = music * 0.55 * duck + sfx * 0.8 + wet
# fades
fi = int(0.02 * SR)
mix[:, :fi] *= np.linspace(0, 1, fi)
fo = int(0.6 * SR)
mix[:, -fo:] *= np.linspace(1, 0, fo) ** 2


def limiter(x, ceiling=0.8, release=0.08):
    """Peak limiter: 5 ms look-around max envelope, smoothed release."""
    a = np.abs(x).max(axis=0)
    win = int(0.005 * SR)
    env = signal.convolve(a, np.ones(2 * win + 1), mode="same") * 0 + np.maximum.reduce(
        [np.roll(a, k) for k in range(-win, win + 1, max(1, win // 8))]
    )
    g = np.minimum(1.0, ceiling / np.maximum(env, 1e-9))
    coef = np.exp(-1 / (release * SR))
    g = signal.lfilter([1 - coef], [1, -coef], g[::-1])[::-1]  # smooth (anticausal = look-ahead attack)
    g = np.minimum(g, np.minimum(1.0, ceiling / np.maximum(env, 1e-9)) * 1.02)
    return np.tanh(x * g / ceiling * 1.05) * ceiling / np.tanh(1.05)


rms = np.sqrt((mix**2).mean())
mix = mix * (0.135 / rms)
mix = limiter(mix)
# keep the true (inter-sample) peak under -1 dBTP
mix = np.vstack([lp(mix[c], 17000, 4) for c in range(2)])
tp = np.abs(signal.resample_poly(mix, 4, 1, axis=1)).max()
mix *= min(1.0, 0.89 / tp)

out = os.path.join(ROOT, "public/audio/soundtrack.wav")
os.makedirs(os.path.dirname(out), exist_ok=True)
pcm = (np.clip(mix.T, -1, 1) * 32767).astype("<i2")
with wave.open(out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print(out, f"{TOTAL:.2f}s", "peak", np.abs(mix).max(), "rms", np.sqrt((mix**2).mean()))
