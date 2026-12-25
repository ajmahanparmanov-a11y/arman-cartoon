"""Shared procedural instruments (numpy/scipy), copied from the wheel soundtrack."""
import numpy as np
from scipy import signal

SR = 48000
rng = np.random.default_rng(7)


def tarr(d):
    return np.arange(int(d * SR)) / SR


def noise(d):
    return rng.standard_normal(int(d * SR))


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
