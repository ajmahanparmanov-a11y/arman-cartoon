#!/usr/bin/env python3
"""Voice-over for «Судная ночь»: offline RHVoice TTS + per-character sox processing.

Reads src/<set>/script.json (set = night | flat, first argument), writes public/audio/<set>/<id>.wav (48 kHz mono) and
src/<set>/lines.json (start/end per line + a per-frame mouth envelope for lip flaps).
Needs: apt install rhvoice rhvoice-russian sox
"""
import json
import os
import subprocess
import sys
import tempfile

import numpy as np
import scipy.io.wavfile as wavfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SET = sys.argv[1] if len(sys.argv) > 1 else "night"  # night | flat
SCRIPT = json.load(open(os.path.join(ROOT, f"src/{SET}/script.json")))
OUT_DIR = os.path.join(ROOT, f"public/audio/{SET}")
os.makedirs(OUT_DIR, exist_ok=True)
FPS = SCRIPT["fps"]
SR = 48000

# RHVoice rate/pitch (percent) and sox effect chain per speaker
VOICE = {
    "N": dict(r=108, t=94, sox=["pitch", "-120", "bass", "+4", "reverb", "18", "50", "60"]),
    "max": dict(r=116, t=106, sox=[]),
    "lena": dict(r=112, t=102, sox=[]),
    "mikh": dict(r=98, t=86, sox=["pitch", "-60", "bass", "+3"]),
    "gosha": dict(r=124, t=112, sox=["pitch", "+60"]),
    "zina": dict(r=100, t=98, sox=["tremolo", "5.5", "12"]),
    "valera": dict(r=112, t=96, sox=["pitch", "-40"]),
    "boss": dict(r=104, t=82, sox=["pitch", "-260", "overdrive", "4", "bass", "+4"]),
}
FX = {
    "door": ["lowpass", "1400", "reverb", "30", "50", "40"],
    "radio": ["highpass", "450", "lowpass", "2800", "overdrive", "12", "gain", "-4"],
    "evil": ["pitch", "-380", "tempo", "0.9", "reverb", "35", "50", "70", "bass", "+5"],
}


def run(cmd, **kw):
    subprocess.run(cmd, check=True, **kw)


def synth(line):
    spk = line["spk"]
    v = VOICE[spk]
    voice = SCRIPT["speakers"][spk]["voice"]
    text = line.get("say", line["text"])
    with tempfile.TemporaryDirectory() as td:
        raw = os.path.join(td, "raw.wav")
        run(["RHVoice-test", "-p", voice, "-r", str(v["r"]), "-t", str(v["t"]), "-o", raw], input=text.encode())
        out = os.path.join(OUT_DIR, f"{line['id']}.wav")
        chain = list(v["sox"]) + list(FX.get(line.get("fx", ""), []))
        run(["sox", raw, "-r", str(SR), "-b", "16", out, *chain,
             "silence", "1", "0.02", "0.3%", "reverse", "silence", "1", "0.02", "0.3%", "reverse",
             "pad", "0.03", "0.12", "gain", "-n", "-3"])
    sr, x = wavfile.read(out)
    x = x.astype(np.float64) / 32768.0
    return x


def envelope(x):
    hop = SR // FPS
    n = int(np.ceil(len(x) / hop))
    rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(n)])
    ref = np.percentile(rms, 90) + 1e-9
    lv = np.clip(rms / ref, 0, 1)
    q = np.digitize(lv, [0.12, 0.4, 0.75])  # 0 closed .. 3 wide open
    return "".join(str(int(v)) for v in q)


def main():
    scenes = SCRIPT["scenes"]
    lines = []
    t = 0.0
    for ln in SCRIPT["lines"]:
        x = synth(ln)
        dur = len(x) / SR
        start = ln["at"] if "at" in ln else t + ln.get("gap", 0.3)
        if "at" in ln and start < t:
            print(f"!! {ln['id']} at {start:.2f} overlaps previous line ending {t:.2f}")
        end = start + dur
        t = end
        lines.append(dict(id=ln["id"], spk=ln["spk"], text=ln["text"], fx=ln.get("fx", ""),
                          start=round(start, 3), end=round(end, 3), env=envelope(x)))
    # report fit per scene
    for i, sc in enumerate(scenes):
        nxt = scenes[i + 1]["at"] if i + 1 < len(scenes) else SCRIPT["totalSec"]
        own = [l for l in lines if sc["at"] <= l["start"] < nxt]
        last = max((l["end"] for l in own), default=sc["at"])
        flag = "  <-- OVERRUN" if last > nxt - 0.2 else ""
        print(f"{sc['id']:9s} {sc['at']:6.1f}-{nxt:6.1f}  speech ends {last:6.2f}{flag}")
    for l in lines:
        print(f"  {l['id']:3s} {l['start']:6.2f}-{l['end']:6.2f} ({l['end'] - l['start']:.2f}s) {l['text']}")
    json.dump(dict(lines=lines), open(os.path.join(ROOT, f"src/{SET}/lines.json"), "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
