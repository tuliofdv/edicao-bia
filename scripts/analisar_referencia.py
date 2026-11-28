"""uso: analisar_referencia.py <video_referencia> <pasta_saida>
Assiste a uma trend: mede duração, cortes (troca de cena), ritmo, batidas do áudio, e gera folhas de quadros
para o Claude olhar (texto na tela, enquadramento, transições). Saída: <pasta>/analise.json + folhas *.jpg"""
import subprocess, sys, os, json, re, numpy as np, tempfile
src, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout)
# cortes: diferença entre quadros (imagem + histograma) com limite adaptativo — pega cortes secos e trocas de plano
import cv2
cap = cv2.VideoCapture(src); vfps = cap.get(cv2.CAP_PROP_FPS) or 30; prev = None; d = []
while True:
    ok, im = cap.read()
    if not ok: break
    g = cv2.cvtColor(cv2.resize(im, (96, 170)), cv2.COLOR_BGR2GRAY).astype(np.float32)
    h = cv2.calcHist([g.astype(np.uint8)], [0], None, [32], [0, 256]).ravel(); h /= h.sum() + 1e-9
    d.append(0 if prev is None else np.mean(np.abs(g - prev[0])) + 300 * np.abs(h - prev[1]).sum()); prev = (g, h)
d = np.array(d); cuts = []
for i in range(2, len(d) - 2):
    if d[i] > max(4 * np.median(d[max(0, i - 15):i + 15]), 6) and d[i] == d[max(0, i - 3):i + 4].max():
        if not cuts or i / vfps - cuts[-1] > 0.2: cuts.append(round(i / vfps, 2))
shots = np.diff([0] + cuts + [dur]) if dur else []
# batidas do áudio (envelope de energia + autocorrelação)
bpm = None; beats = []
wav = tempfile.mktemp(suffix='.wav')
if subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vn', '-ac', '1', '-ar', '11025', wav]).returncode == 0:
    import soundfile as sf
    a, sr = sf.read(wav); hop = 256
    e = np.array([np.sqrt(np.mean(a[i:i + hop] ** 2)) for i in range(0, len(a) - hop, hop)])
    on = np.maximum(0, np.diff(e)); on = (on - on.mean()) / (on.std() + 1e-9)
    fps = sr / hop; ac = np.correlate(on, on, 'full')[len(on) - 1:]
    lo, hi = int(fps * 60 / 180), int(fps * 60 / 70)
    if hi < len(ac): lag = lo + int(np.argmax(ac[lo:hi])); bpm = round(60 * fps / lag, 1)
    pk = [i for i in range(1, len(on) - 1) if on[i] > 1.5 and on[i] >= on[i - 1] and on[i] >= on[i + 1]]
    beats = [round(i / fps, 2) for i in pk][:200]
# folhas de quadros: 2 por segundo, e 1 quadro logo depois de cada corte
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vf', "fps=2,scale=240:-2,drawtext=text='%{pts\\:hms}':x=6:y=6:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6,tile=8x4", f'{out}/folha_%02d.jpg'])
for k, c in enumerate(cuts[:24]):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(c + 0.05), '-i', src, '-frames:v', '1', '-vf', 'scale=360:-2', f'{out}/corte_{k:02d}_{c}s.jpg'])
res = {"duracao_s": round(dur, 2), "num_cortes": len(cuts), "cortes_s": cuts,
       "duracao_media_plano_s": round(float(np.mean(shots)), 2) if len(shots) else None,
       "planos_s": [round(float(x), 2) for x in shots], "bpm_estimado": bpm, "batidas_s": beats}
json.dump(res, open(f'{out}/analise.json', 'w'), ensure_ascii=False, indent=1)
print(json.dumps({k: v for k, v in res.items() if k not in ('batidas_s', 'planos_s')}, ensure_ascii=False))
