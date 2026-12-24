import sherpa_onnx as so, glob, sys, numpy as np, soundfile as sf
import os
S=os.environ.get('VOICE_MODELS','.')  # папка с dl/dmitri/vits-piper-* и dl/asr/sherpa-onnx-small-zipformer-ru-*
def tts(v):
    from piper import PiperVoice
    return PiperVoice.load(glob.glob(f'{S}/dl/{v}/vits*/*.onnx')[0])
def say(voice,text,length=0.9,ns=0.6,nw=0.7):
    from piper import SynthesisConfig
    c=list(voice.synthesize(text,SynthesisConfig(length_scale=length,noise_scale=ns,noise_w_scale=nw)))
    return np.concatenate([k.audio_float_array for k in c]),c[0].sample_rate
def asr():
    d=glob.glob(f'{S}/dl/asr/sherpa*')[0]
    g=lambda p:[x for x in sorted(glob.glob(f'{d}/{p}*.onnx')) if 'int8' not in x][0]
    return so.OfflineRecognizer.from_transducer(encoder=g('encoder'),decoder=g('decoder'),joiner=g('joiner'),tokens=d+'/tokens.txt',num_threads=2)
def rec(r,x,sr):
    s=r.create_stream(); s.accept_waveform(sr,x); r.decode_stream(s); return s.result
