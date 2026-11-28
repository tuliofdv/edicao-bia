"""uso: audio.py <projeto> [--sfx]  — voz a -14 LUFS (2 passadas). --sfx: efeitos curtos baixos nas trocas de cartão (plano.json)."""
import sys, json, os, subprocess, numpy as np, soundfile as sf
P = sys.argv[1]; sfx = '--sfx' in sys.argv
v, SR = sf.read(f'{P}/voz.wav'); N = len(v)
if v.ndim == 1: v = v[:, None]
fx = np.zeros(N)
if sfx and os.path.exists(f'{P}/plano.json'):
    from scipy.signal import butter, sosfilt
    rng = np.random.default_rng(1)
    def whoosh(d=0.3):
        n = int(d * SR); x = sosfilt(butter(2, [500, 5000], 'bandpass', fs=SR, output='sos'), rng.normal(0, 1, n)); return x * np.sin(np.linspace(0, np.pi, n)) ** 2 * 0.4
    def pop(f=880, d=0.1):
        n = int(d * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.002) * np.exp(-t / 0.03) * 0.4
    pl = json.load(open(f'{P}/plano.json'))
    ts = [c['a'] for c in pl.get('cartoes', [])] + [pl.get('revela', 0)]
    for t in ts:
        i = int(t * SR); w = whoosh(); j = min(N, i + len(w)); fx[i:j] += w[:j - i] * 0.45
        p = pop(); i2 = i + int(0.1 * SR); j2 = min(N, i2 + len(p)); fx[i2:j2] += p[:j2 - i2] * 0.35
mix = v + np.clip(fx, -1, 1)[:, None] * 0.25
sf.write(f'{P}/mix.wav', mix, SR)
o = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'{P}/mix.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
d = json.loads(o[o.rindex('{'):o.rindex('}') + 1])
af = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}:linear=true,aresample=48000"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{P}/mix.wav', '-af', af, '-c:a', 'pcm_s16le', f'{P}/audio_final.wav'], check=True)
print('audio ok -> audio_final.wav')
