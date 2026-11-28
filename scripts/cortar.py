"""uso: cortar.py <projeto>
Lê <projeto>/trechos.json: [["tag", inicio, fim] ou ["tag", inicio, fim, {"manter_pausa":0.4}], ...] (tempos do prep.mp4)
Remove silêncios internos > 0,25 s (por energia), ajusta pontas sem comer palavra, gera master.mp4, voz.wav, bounds.json."""
import numpy as np, soundfile as sf, subprocess, json, os, sys, tempfile
P = sys.argv[1]; src = f'{P}/prep.mp4'
wav = tempfile.mktemp(suffix='.wav'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ac', '1', '-ar', '16000', wav], check=True)
a, SR = sf.read(wav); hop = int(0.02 * SR)
E = np.array([20 * np.log10(np.sqrt(np.mean(a[i:i + hop] ** 2)) + 1e-9) for i in range(0, len(a) - hop, hop)])
thr = np.percentile(E, 15) + 11
cuts = []
for t in json.load(open(f'{P}/trechos.json')):
    tag, st, en = t[:3]; opt = t[3] if len(t) > 3 else {}
    keep = opt.get('manter_pausa', 0.25)
    i0, i1 = int(st / 0.02), int(en / 0.02); iv = []; cur = None
    for k, v in enumerate(E[i0:i1] > thr):
        tt = (i0 + k) * 0.02
        if v and cur is None: cur = [tt, tt + 0.02]
        elif v: cur[1] = tt + 0.02
        elif cur is not None and tt - cur[1] > 0.06: iv.append(cur); cur = None
    if cur: iv.append(cur)
    m = []
    for x in iv:
        if m and x[0] - m[-1][1] <= keep: m[-1][1] = x[1]
        else: m.append(list(x))
    for x in [x for x in m if x[1] - x[0] > 0.10]:
        cuts.append((tag, max(st, x[0] - 0.06), min(en, x[1] + 0.09)))
d0 = f'{P}/cortes'; os.makedirs(d0, exist_ok=True); lst = []; t = 0; bounds = []
for i, (tag, st, en) in enumerate(cuts):
    fr = max(1, round((en - st) * 30)); d = fr / 30
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{st:.3f}', '-i', src, '-t', f'{d:.4f}', '-vf', 'fps=30',
                    '-af', f'aresample=48000,afade=t=in:d=0.015,afade=t=out:st={max(0, d - 0.025):.3f}:d=0.025',
                    '-c:v', 'libx264', '-crf', '14', '-preset', 'veryfast', '-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '2', f'{d0}/s{i:03d}.mov'], check=True)
    lst.append(f"file 's{i:03d}.mov'"); bounds.append([round(t, 3), round(t + d, 3), tag, st, en]); t += d
open(f'{d0}/lista.txt', 'w').write('\n'.join(lst))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{d0}/lista.txt', '-c:v', 'libx264', '-crf', '15', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', f'{P}/master.mp4'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{d0}/lista.txt', '-vn', '-c:a', 'pcm_s16le', f'{P}/voz.wav'], check=True)
json.dump(bounds, open(f'{P}/bounds.json', 'w'))
print(f'{len(cuts)} cortes, duração {t:.2f} s')
