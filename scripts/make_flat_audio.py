#!/usr/bin/env python3
"""Soundtrack for «Судная ночь: квартира»: procedural music + sound design + the RHVoice voice-over.

Run scripts/make_night_voice.py first (it writes public/audio/night/*.wav and src/flat/lines.json).
Writes public/audio/flat.wav (48 kHz stereo). Event times mirror src/flat/time.ts (EV).
"""
import json
import os
import sys
import wave

import numpy as np
from scipy import signal
from scipy.io import wavfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth import (  # noqa: E402
    SR, bass, bell, blip, bp, crash, fade, hat, hp, kick, lp, metal, mtof, musicbox, noise, pad, pluck, riser,
    rng, saw, snare, taiko, tarr, thump, voice, whoosh,
)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SC = json.load(open(os.path.join(ROOT, "src/flat/script.json"), encoding="utf-8"))
LN = {l["id"]: l for l in json.load(open(os.path.join(ROOT, "src/flat/lines.json"), encoding="utf-8"))["lines"]}
TOTAL = SC["totalSec"]
LEN = int(TOTAL * SR)
S = {s["id"]: s["at"] for s in SC["scenes"]}


def LS(i):
    return LN[i]["start"]


def LE(i):
    return LN[i]["end"]


BANGS = [S["reveal"] + d for d in (0.4, 1.2, 2.0, 3.1, 4.0, 5.3, 6.5, 8.0, 9.6)]
EV = dict(
    cityOff=5.0,
    mikhDoor=S["intro"] + 0.3,
    valeraOut=S["intro"] + 1.5,
    knock1=LS("v1") - 0.6,
    doorOpen2=LE("v1") + 0.25,
    locks=LS("m1") - 0.2,
    chair=LS("m1") + 1.3,
    boom=LE("m1") + 1.0,
    blanket=LS("l2") + 0.6,
    lightOff=LE("l2") - 0.4,
    valeraOn=LS("v2") - 0.25,
    yard=LS("v2") + 0.4,
    lightOff2=LS("m2") - 0.5,
    knock2=S["rule3"] + 0.3,
    peep=LS("b1") - 0.2,
    peepEnd=LE("b1") + 0.3,
    block=LS("x2") - 0.3,
    gangLeave1=LE("x2") + 0.3,
    phonesOff=LS("m3") + 2.0,
    gangPass=LE("v4") + 0.3,
    buzz=LE("l3") + 1.4,
    torchOn=LS("l4") - 0.2,
    bolt=LE("l4") + 0.3,
    chairOff=LE("l4") + 1.7,
    unlock=LE("l4") + 2.1,
    tackle=LE("x3") - 0.4,
    taped=LE("x3") + 0.4,
    chairBack=LE("v5") + 0.4,
    gangGone=LE("m4") + 0.2,
    timelapse=LE("m5") + 0.3,
    sunrise=S["dawn"],
    endCard=S["outro"],
)

RULE_AT = [LS(f"r{n}") for n in range(1, 7)]

music = np.zeros((2, LEN))
sfx = np.zeros((2, LEN))
vox = np.zeros((2, LEN))
verb = np.zeros((2, LEN))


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


def env_lin(d, a=0.3, r=0.3):
    t = tarr(d)
    return np.minimum(1, t / max(a, 1e-3)) * np.minimum(1, (d - t) / max(r, 1e-3)).clip(0)


# ------------------------------------------------------------------ sfx kit
def addp(*sigs):
    """Sum signals of different lengths (zero-padded)."""
    n = max(len(x) for x in sigs)
    out = np.zeros(n)
    for x in sigs:
        out[: len(x)] += x
    return out


def knock(g=1.0):
    return addp(thump(160, 70, 0.22, 1.0), lp(noise(0.05), 1500) * np.exp(-tarr(0.05) * 60) * 0.8) * g


def door_slam():
    s = thump(110, 40, 0.6, 1.4)
    s[: int(0.08 * SR)] += lp(noise(0.08), 2500) * np.exp(-tarr(0.08) * 30) * 1.2
    return addp(s, metal([820, 1310], 0.4, 12, 0.3))


def creak(d=0.9, f0=180, f1=320):
    t = tarr(d)
    f = f0 + (f1 - f0) * (t / d) + 30 * np.sin(2 * np.pi * 3 * t)
    pulses = (np.sin(2 * np.pi * np.cumsum(f) / SR) > 0.95).astype(float)
    return fade(bp(pulses, 300, 2400) * env_lin(d, 0.1, 0.3) * 1.4)


def steps(n, rate, g=0.6, run=False):
    out = np.zeros(int((n / rate + 0.3) * SR))
    for k in range(n):
        s = addp(thump(120 if run else 90, 50, 0.12, 1.0), lp(noise(0.03), 2500) * np.exp(-tarr(0.03) * 80) * 0.5)
        i = int(k / rate * SR)
        out[i : i + len(s)] += s * (0.8 + 0.4 * rng.random())
    return out * g


def static(d, g=0.5):
    s = bp(noise(d), 1200, 6000)
    s *= 0.6 + 0.4 * (rng.random(len(s)) > 0.97)
    return fade(s * g * env_lin(d, 0.05, 0.1))


def hum(d, f=55):
    t = tarr(d)
    s = saw(f, t) * 0.4 + np.sin(2 * np.pi * f * 2 * t) * 0.3 + bp(noise(d), 200, 900) * 0.15
    return lp(s, 600) * env_lin(d, 0.4, 0.2)


def power_down(d=1.2):
    t = tarr(d)
    f = 120 * np.exp(-t * 2.5) + 20
    s = saw(f, t) * np.exp(-t * 2)
    return fade(lp(s, 900) * 0.7 + whoosh(d, 0.15, 3000, 200) * 0.6)


def power_up(d=1.0):
    t = tarr(d)
    f = 20 + 100 * (t / d) ** 0.6
    return fade(lp(saw(f, t), 900) * np.minimum(1, t / d * 2) * 0.5)


def siren(d=4.0, g=1.0):
    t = tarr(d)
    f = 520 + 300 * (0.5 - 0.5 * np.cos(2 * np.pi * t / 2.0))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(2 * np.pi * np.cumsum(f * 2) / SR)
    return fade(np.tanh(s * 1.5) * env_lin(d, 0.6, 1.2) * g * 0.5)


def police(d=5.0):
    t = tarr(d)
    f = np.where((t * 2.6) % 1 < 0.5, 950, 720)
    s = signal.square(2 * np.pi * np.cumsum(f) / SR, 0.5)
    return fade(lp(s, 3000) * env_lin(d, 1.5, 1.5) * 0.25)


def sting(root=45, g=1.0):
    d = 2.2
    t = tarr(d)
    s = sum(saw(mtof(root + iv), t + rng.random()) for iv in (0, 1, 6, 12, 13))
    s = lp(s / 5, 3000) * np.exp(-t * 1.8)
    return fade(addp(s, crash(0.7) * 0.6, thump(70, 30, 1.2, 1.5)) * g)


def boom(g=1.0):
    s = thump(60, 25, 2.2, 1.6)
    s += lp(noise(2.2), 300) * np.exp(-tarr(2.2) * 2) * 0.6
    return s * g


def laugh(f0=110, n=5, g=1.0):
    out = np.zeros(int((n * 0.2 + 0.4) * SR))
    for k in range(n):
        v = voice(f0 * (1 - 0.04 * k), 0.16, (650, 1100, 2500))
        i = int(k * 0.2 * SR)
        out[i : i + len(v)] += v
    return out * g


def scream(f0=420, d=1.0, g=1.0, vowel=(800, 1200, 2800)):
    t = tarr(d)
    f = f0 * (1.25 - 0.55 * t / d)
    src = saw(f, t) + 0.3 * noise(d)
    v = bp(src, vowel[0] * 0.8, vowel[0] * 1.2) + bp(src, vowel[1] * 0.85, vowel[1] * 1.15) * 0.7 + bp(src, vowel[2] * 0.9, vowel[2] * 1.1) * 0.4
    return fade(np.tanh(v * 2.5) * env_lin(d, 0.03, 0.3) * 0.45 * g)


def heartbeat(n, rate=1.25, g=1.0):
    out = np.zeros(int((n / rate + 0.6) * SR))
    for k in range(n):
        for off, a in ((0, 1.0), (0.22, 0.7)):
            s = thump(70, 40, 0.25, a)
            i = int((k / rate + off) * SR)
            out[i : i + len(s)] += s
    return out * g


def tick_tock(n, g=0.5):
    out = np.zeros(int((n * 0.5 + 0.2) * SR))
    for k in range(n):
        s = blip(3200 if k % 2 else 2500, 2000, 0.03, 1.0)
        i = int(k * 0.5 * SR)
        out[i : i + len(s)] += s
    return out * g


def pour(d=1.6):
    s = bp(noise(d), 500, 2200) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * tarr(d)))
    return fade(s * env_lin(d, 0.15, 0.3) * 0.6)


def clink():
    return metal([2600, 3900, 5200], 0.6, 9, 0.6)


def tape_rip(d=0.5):
    t = tarr(d)
    s = bp(noise(d), 1500, 7000) * (0.5 + 0.5 * signal.square(2 * np.pi * 60 * t))
    return fade(s * np.exp(-t * 3) * 0.8)


def typing(n, g=0.5):
    out = np.zeros(int((n * 0.09 + 0.2) * SR))
    for k in range(n):
        s = blip(1800 + rng.random() * 300, 1500, 0.025, 1.0)
        i = int(k * (0.07 + rng.random() * 0.04) * SR)
        out[i : i + len(s)] += s
    return out * g


def birds(d=6.0):
    out = np.zeros(int(d * SR))
    for k in range(18):
        t0 = rng.random() * (d - 0.4)
        ch = np.concatenate([blip(3000 + rng.random() * 1500, 4500, 0.06, 1.0), np.zeros(int(0.03 * SR))] * 3)
        i = int(t0 * SR)
        out[i : i + len(ch)] += ch * (0.3 + 0.4 * rng.random())
    return out


def rewind(d=0.9):
    t = tarr(d)
    f = 300 + 2500 * (t / d) ** 2
    s = saw(f, t) * 0.3 + bp(noise(d), 1000, 8000) * 0.5
    return fade(lp(s, 6000) * (0.6 + 0.4 * np.sin(2 * np.pi * 14 * t)) * 0.7)


# ------------------------------------------------------------------ music
BPM = 100
BEAT = 60 / BPM
CH = {
    "Am": (33, [57, 60, 64]),
    "F": (29, [57, 60, 65]),
    "Dm": (38, [57, 62, 65]),
    "E": (28, [56, 59, 64]),
    "C": (36, [55, 60, 64]),
    "G": (31, [55, 59, 62]),
    "Bb": (34, [58, 62, 65]),
}


def drone(t0, t1, root=33, g=0.5, cutoff=500):
    d = t1 - t0
    t = tarr(d)
    s = saw(mtof(root), t) + saw(mtof(root) * 1.005, t + 0.3) + 0.6 * saw(mtof(root + 7), t + 0.1)
    s = lp(s / 3, cutoff) * env_lin(d, 0.8, 0.8)
    place(music, s, t0, g, 0, 0.4)


def section(t0, t1, prog, style, g=1.0):
    bars = []
    t = t0
    i = 0
    bar = 4 * BEAT
    while t < t1 - 0.05:
        d = min(bar, t1 - t)
        bars.append((t, d, prog[i % len(prog)]))
        t += bar
        i += 1
    for tb, d, ch in bars:
        root, notes = CH[ch]
        beats = int(round(d / BEAT))
        if style == "suspect":  # sneaky pizzicato
            place(music, pad(notes, d + 0.2, 900), tb, 0.35 * g, 0, 0.4)
            for e in range(beats * 2):
                if e % 2 == 0 or e % 8 == 5:
                    m = (notes[e // 2 % 3] if e % 2 == 0 else notes[0]) - 12
                    place(music, pluck(m, 0.25), tb + e * BEAT / 2, 0.55 * g, 0.3 * (-1) ** e, 0.2)
            place(music, bass(root, BEAT * 0.4, 400), tb, 0.6 * g)
            place(music, bass(root, BEAT * 0.4, 400), tb + 2 * BEAT, 0.6 * g)
        elif style == "dread":
            place(music, pad(notes, d + 0.3, 700, trem=0.4), tb, 0.5 * g, 0, 0.6)
            place(music, bass(root, d * 0.95, 180), tb, 0.6 * g)
            place(music, taiko(0.7), tb, 0.5 * g, 0, 0.3)
        elif style == "pulse":
            place(music, pad(notes, d + 0.2, 800), tb, 0.35 * g, 0, 0.5)
            for e in range(beats * 2):
                place(music, bass(root + (12 if e % 4 == 3 else 0), BEAT / 2 * 0.8, 500), tb + e * BEAT / 2, 0.45 * g)
            for b in range(beats):
                place(music, hat(0.35, 0.03), tb + b * BEAT + BEAT / 2, 0.4 * g, 0.3)
                if b % 2 == 0:
                    place(music, kick(0.6), tb + b * BEAT, 0.55 * g)
        elif style == "lullaby":
            place(music, pad(notes, d + 0.3, 1000), tb, 0.3 * g, 0, 0.6)
            for e, m in enumerate([notes[2] + 12, notes[1] + 12, notes[0] + 12, notes[1] + 12][:beats]):
                place(music, musicbox(m), tb + e * BEAT, 0.4 * g, 0.3 * (-1) ** e, 0.7)
        elif style == "action":
            place(music, pad(notes, d + 0.2, 1600), tb, 0.3 * g, 0, 0.35)
            for e in range(beats * 2):
                place(music, bass(root + (12 if e % 4 == 3 else 0), BEAT / 2 * 0.9, 800), tb + e * BEAT / 2, 0.5 * g)
            for b in range(beats):
                place(music, kick(), tb + b * BEAT, 0.8 * g)
                if b % 2 == 1:
                    place(music, snare(), tb + b * BEAT, 0.55 * g, 0, 0.25)
                place(music, hat(0.4), tb + b * BEAT + BEAT / 2, 0.4 * g, 0.3)
                place(music, taiko(0.6), tb + b * BEAT + BEAT * 0.75, 0.3 * g, -0.2, 0.3)
        elif style == "dawn":
            place(music, pad(notes, d + 0.3, 1800), tb, 0.5 * g, 0, 0.5)
            place(music, bass(root, d * 0.95, 500), tb, 0.6 * g)
            arp = [notes[0] + 12, notes[2] + 12, notes[1] + 24, notes[2] + 12]
            for e in range(beats * 2):
                place(music, pluck(arp[e % 4], 0.5), tb + e * BEAT / 2, 0.32 * g, 0.3 * (-1) ** e, 0.4)
            for b in range(beats):
                place(music, kick(0.6), tb + b * BEAT, 0.45 * g)
        elif style == "outro":
            place(music, pad(notes, d + 0.2, 1500), tb, 0.4 * g, 0, 0.4)
            for e in range(beats * 2):
                place(music, bass(root, BEAT / 2 * 0.9, 700), tb + e * BEAT / 2, 0.45 * g)
            for b in range(beats):
                place(music, kick(), tb + b * BEAT, 0.7 * g)
                if b % 2 == 1:
                    place(music, snare(), tb + b * BEAT, 0.5 * g, 0, 0.25)
                place(music, hat(0.35), tb + b * BEAT + BEAT / 2, 0.35 * g, 0.3)


# ------------------------------------------------------------------ timeline
E = EV
# hook: city goes quiet, the siren starts the night
place(music, tick_tock(10), 0.1, 0.55)
drone(0.0, 5.2, 33, 0.45, 400)
place(sfx, heartbeat(6, 1.3), 0.3, 0.6)
place(sfx, riser(1.0, 200, 4000), 4.0, 0.5)
place(sfx, boom(1.0), E["cityOff"], 0.7, 0, 0.4)
place(sfx, siren(5.5), E["cityOff"] + 0.1, 0.22, -0.3, 0.6)
place(sfx, siren(5.0), E["cityOff"] + 0.6, 0.15, 0.4, 0.6)
section(E["cityOff"] + 0.2, S["intro"] - 0.1, ["Am", "Am", "F", "E"], "pulse", 0.7)
place(sfx, whoosh(0.7, 0.7), S["intro"] - 0.55, 0.6)

# intro: neighbours arrive
section(S["intro"], S["rule1"] - 0.1, ["Am", "F", "Dm", "E"], "suspect", 0.9)
place(sfx, creak(0.8), E["mikhDoor"], 0.6, -0.4, 0.2)
place(sfx, steps(5, 3.0, 0.5), E["mikhDoor"] + 0.2, 0.35, -0.3)
place(sfx, door_slam(), E["mikhDoor"] + 2.35, 0.3, -0.4, 0.2)
place(sfx, creak(0.6, 220, 380), E["valeraOut"] - 0.1, 0.4, -0.6, 0.3)
place(sfx, steps(5, 4.5, 0.45, True), E["valeraOut"], 0.55, -0.6)
for dt in (0, 0.2, 0.4):
    place(sfx, knock(1.1), E["knock1"] + dt, 0.9, -0.5, 0.2)
place(sfx, creak(0.7), E["doorOpen2"], 0.6, -0.4, 0.2)
place(sfx, door_slam(), E["doorOpen2"] + 1.75, 0.55, -0.4, 0.2)
place(sfx, sting(45, 0.8), LS("n3") - 0.05, 0.55, 0, 0.4)

# rule 1: locks + chair, then the blast outside
place(sfx, whoosh(0.5, 0.6), RULE_AT[0] - 0.4, 0.45)
place(sfx, bell(880, 1.0, 0.8), RULE_AT[0] - 0.1, 0.3, 0, 0.4)
section(S["rule1"] + 0.2, E["boom"] - 0.1, ["Am", "Am", "Dm", "E"], "pulse", 0.6)
for k, dt in enumerate((0, 0.35, 0.8, 1.1)):
    place(sfx, metal([1400 + 300 * k, 2100], 0.25, 18, 0.6), E["locks"] + 0.2 + dt, 0.6, -0.3)
place(sfx, thump(140, 60, 0.3, 1.0), E["chair"], 0.8, -0.3, 0.2)
place(sfx, boom(1.6), E["boom"], 1.0, 0.2, 0.5)
place(sfx, crash(1.2), E["boom"] + 0.05, 0.4, 0.3, 0.4)
place(sfx, scream(520, 0.9, 0.8), E["boom"] + 0.7, 0.3, 0.6, 0.6)
place(sfx, siren(4.0), E["boom"] + 0.6, 0.18, 0.5, 0.6)
drone(E["boom"] + 0.2, S["rule2"] - 0.1, 33, 0.4, 500)
place(sfx, whoosh(0.6, 0.7), S["rule2"] - 0.5, 0.55)

# rule 2: blanket, lights out ... and back on
place(sfx, bell(880, 1.0, 0.8), RULE_AT[1] - 0.1, 0.3, 0, 0.4)
section(S["rule2"] + 0.2, E["valeraOn"] - 0.05, ["Am", "F", "Dm", "E"], "suspect", 0.75)
place(sfx, whoosh(0.6, 0.4, 1800, 300), E["blanket"], 0.5, 0.1)
place(sfx, blip(2400, 900, 0.03), E["lightOff"], 0.8, -0.2)
place(sfx, power_down(0.6), E["lightOff"], 0.35)
place(sfx, blip(2400, 900, 0.03), E["valeraOn"], 0.9, -0.2)
place(sfx, sting(44, 1.1), E["valeraOn"] + 0.05, 0.45, 0, 0.4)
place(sfx, hum(2.6, 60), E["valeraOn"], 0.12)
place(sfx, laugh(105, 5, 1.0), E["yard"] + 0.6, 0.5, 0.2, 0.6)
place(sfx, laugh(140, 4, 0.8), E["yard"] + 0.8, 0.35, -0.3, 0.6)
drone(E["valeraOn"], E["lightOff2"] + 0.3, 34, 0.45, 600)
place(sfx, blip(2400, 900, 0.03), E["lightOff2"], 0.9, -0.2)
place(sfx, heartbeat(4, 1.3), E["lightOff2"] + 0.4, 0.5)
section(E["lightOff2"] + 0.2, S["rule3"] - 0.1, ["Dm", "E"], "dread", 0.6)

# rule 3: "police" at the door
for k, dt in enumerate([0, 0.3, 0.6, 1.1, 1.4]):
    place(sfx, knock(1.3), E["knock2"] + dt, 1.0, -0.5, 0.2)
place(sfx, sting(40, 1.0), E["knock2"] + 0.05, 0.55, 0, 0.4)
drone(S["rule3"], E["gangLeave1"] + 1.0, 31, 0.4, 450)
place(sfx, heartbeat(4, 1.4), LE("v3"), 0.5)
place(sfx, steps(3, 3.0, 0.5), LS("v3") - 0.1, 0.3, -0.2)
place(sfx, bell(880, 1.0, 0.8), RULE_AT[2] - 0.1, 0.3, 0, 0.4)
place(sfx, thump(120, 50, 0.3, 1.0), E["block"] + 0.1, 0.6, -0.2)
for k in range(4):
    place(sfx, metal([900, 1300], 0.2, 25, 0.7), E["gangLeave1"] - 1.4 + k * 0.18, 0.4, -0.5)  # handle jiggle
place(sfx, steps(8, 4.0, 0.45), E["gangLeave1"] + 0.1, 0.5, -0.7)
place(sfx, laugh(110, 4, 0.9), E["gangLeave1"] + 0.4, 0.3, -0.7, 0.6)
place(sfx, whoosh(0.6, 0.7), S["rule4"] - 0.5, 0.55)

# rule 4: phones silent, the gang walks by
place(sfx, bell(880, 1.0, 0.8), RULE_AT[3] - 0.1, 0.3, 0, 0.4)
section(S["rule4"] + 0.2, E["gangPass"] - 0.1, ["Am", "F", "Dm", "E"], "lullaby", 0.9)
for k in range(3):
    place(sfx, blip(1600 - k * 200, 1200, 0.06), E["phonesOff"] + k * 0.25, 0.5, -0.1 + 0.1 * k)
place(sfx, thump(60, 30, 0.6, 0.5), E["gangPass"] - 0.2, 0.4)
drone(E["gangPass"], S["rule5"] + 0.3, 29, 0.4, 350)
place(sfx, steps(10, 2.6, 0.55), E["gangPass"] + 0.1, 0.6, -0.6, 0.2)
place(sfx, heartbeat(5, 1.6), E["gangPass"] + 0.4, 0.75)
place(sfx, steps(6, 3.0, 0.45), S["rule5"] - 1.2, 0.5, -0.7, 0.2)
place(sfx, whoosh(0.6, 0.7), S["rule5"] - 0.5, 0.5)

# rule 5: night watch, the phone lights up
place(sfx, bell(880, 1.0, 0.8), RULE_AT[4] - 0.1, 0.3, 0, 0.4)
section(S["rule5"] + 0.2, E["buzz"] - 0.1, ["Am", "F", "Dm", "E"], "lullaby", 0.8)
place(music, tick_tock(int((E["buzz"] - S["rule5"]) * 2) - 1, 0.5), S["rule5"] + 0.2, 0.3)
place(sfx, thump(60, 40, 0.15, 0.6), E["buzz"], 0.5, 0.4)
place(sfx, thump(60, 40, 0.15, 0.6), E["buzz"] + 0.2, 0.5, 0.4)
place(sfx, typing(14), E["buzz"] + 0.6, 0.4, 0.4)
drone(E["buzz"], E["bolt"], 34, 0.45, 500)
place(sfx, blip(2000, 1200, 0.04), E["torchOn"], 0.7, -0.1)
place(sfx, sting(46, 1.0), E["torchOn"] + 0.05, 0.6, 0, 0.4)

# reveal: the run for the door
place(sfx, steps(8, 6.5, 0.7, True), E["bolt"], 0.7, 0.1)
place(sfx, thump(120, 40, 0.5, 1.2), E["chairOff"] + 0.1, 0.8, -0.3, 0.3)
for k in range(3):
    place(sfx, metal([1500 + 300 * k, 2200], 0.25, 18, 0.6), E["unlock"] + 0.3 * k, 0.7, -0.3)
section(E["bolt"], E["gangGone"], ["Am", "F", "C", "E"], "action", 0.6)
for b in BANGS:
    if not (LS("x3") - 0.5 < b < LE("x3") + 0.1):
        place(sfx, door_slam(), b, 0.75, -0.5, 0.3)
place(sfx, laugh(110, 5, 1.0), S["reveal"] + 1.0, 0.4, -0.5, 0.5)
place(sfx, thump(90, 35, 0.6, 1.4), E["tackle"] + 0.35, 0.8, -0.1, 0.3)
place(sfx, scream(300, 0.6, 0.8, (650, 1100, 2500)), E["tackle"] + 0.4, 0.3, 0)
place(sfx, tape_rip(0.5), E["taped"], 0.8, 0.1)
place(sfx, tape_rip(0.4), E["taped"] + 0.5, 0.7, -0.1)
place(sfx, sting(43, 1.2), E["taped"] - 0.1, 0.6, 0, 0.4)
place(sfx, thump(140, 60, 0.3, 1.0), E["chairBack"], 0.8, -0.3, 0.2)
place(sfx, steps(8, 4.0, 0.45), E["gangGone"] + 0.1, 0.45, -0.7)
place(sfx, police(5.0), E["gangGone"] + 0.5, 0.15, 0.5, 0.5)
place(sfx, whoosh(0.6, 0.7), S["rule6"] - 0.5, 0.5)

# rule 6 + time-lapse
place(sfx, bell(880, 1.0, 0.8), RULE_AT[5] - 0.1, 0.3, 0, 0.4)
section(S["rule6"] + 0.2, E["timelapse"], ["Dm", "E"], "dread", 0.55)
place(music, tick_tock(int((S["dawn"] - E["timelapse"]) * 4), 0.6), E["timelapse"], 0.35)
section(E["timelapse"], S["dawn"] - 0.1, ["Am", "F", "C", "E"], "pulse", 0.55)
place(sfx, riser(1.6, 200, 5000), S["dawn"] - 1.6, 0.45)

# dawn
section(S["dawn"], S["outro"] - 0.1, ["C", "G", "Am", "F"], "dawn", 0.75)
place(sfx, birds(8.0), S["dawn"] + 0.3, 0.25, 0.3, 0.3)
place(sfx, bell(523, 2.0, 0.8), S["dawn"] + 0.05, 0.35, 0, 0.5)
place(sfx, sting(45, 0.7), LE("v6") + 0.05, 0.5, 0, 0.4)

# outro
place(sfx, boom(1.0), E["endCard"], 0.7, 0, 0.4)
section(E["endCard"] + 0.1, TOTAL, ["Am", "F", "C", "E"], "outro", 0.7)

# ------------------------------------------------------------------ voice
for l in LN.values():
    sr, x = wavfile.read(os.path.join(ROOT, f"public/audio/flat/{l['id']}.wav"))
    x = x.astype(np.float64) / 32768.0
    pan = 0.0
    send = 0.12 if l["spk"] == "N" else 0.05
    g = 1.0
    if l["fx"] == "door":
        g, pan, send = 1.15, -0.2, 0.2
    if l["fx"] == "radio":
        g = 1.05
    if l["id"] in ("v5", "m4", "l4", "v2", "v3", "x2", "x1"):
        g = 1.3
    if l["id"] in ("x3", "b1"):
        g = 1.6
    place(vox, x, l["start"], g, pan, send)

# ------------------------------------------------------------------ mix
ir_len = int(1.8 * SR)
tir = np.arange(ir_len) / SR
irs = [hp(rng.standard_normal(ir_len), 200) * np.exp(-tir * 3.0) for _ in range(2)]
wet = np.vstack([signal.fftconvolve(verb[c], irs[c])[:LEN] for c in range(2)]) * 0.05

venv = lp(np.abs(vox).mean(axis=0), 6)
vdk = np.clip(venv / (np.percentile(venv[venv > 1e-4], 70) + 1e-9), 0, 1)
duck_m = 1 - 0.78 * vdk
duck_s = 1 - 0.6 * vdk
senv = lp(np.abs(sfx).mean(axis=0), 8)
duck_ms = 1 - 0.3 * np.clip(senv / (senv.max() + 1e-9) * 3, 0, 1)

mix = music * 0.5 * duck_m * duck_ms + sfx * 0.75 * duck_s + vox * 1.25 + wet
fi = int(0.02 * SR)
mix[:, :fi] *= np.linspace(0, 1, fi)
fo = int(0.8 * SR)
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


mix = mix * (0.17 / np.sqrt((mix**2).mean()))
mix = limiter(mix)
mix = np.vstack([lp(mix[c], 17000, 4) for c in range(2)])
tp = np.abs(signal.resample_poly(mix, 4, 1, axis=1)).max()
mix *= min(1.0, 0.84 / tp)

out = os.path.join(ROOT, "public/audio/flat.wav")
pcm = (np.clip(mix.T, -1, 1) * 32767).astype("<i2")
with wave.open(out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print(out, f"{TOTAL:.2f}s")

if os.environ.get("NIGHT_DEBUG"):
    rest = music * 0.5 * duck_m * duck_ms + sfx * 0.75 * duck_s
    for l in LN.values():
        a, b = int(l["start"] * SR), int(l["end"] * SR)
        v = np.sqrt((vox[:, a:b] * 1.25) ** 2).mean() + 1e-9
        r = np.sqrt((rest[:, a:b]) ** 2).mean() + 1e-9
        print(f"{l['id']:3s} voice/rest {20 * np.log10(v / r):5.1f} dB")
