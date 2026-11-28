"""uso: dados_remotion.py <projeto>  — gera remotion/src/dados.ts (palavras, grupos de legenda, 1 destaque por frase, rosto, duração).
Destaques: <projeto>/destaques.json (lista de palavras) se existir; senão, a palavra mais longa de cada frase."""
import json, re, os, sys, subprocess
P = sys.argv[1]; R = os.path.join(os.path.dirname(__file__), '..')
W = json.load(open(f'{P}/palavras.json'))
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{P}/master.mp4'], capture_output=True, text=True).stdout)
face = json.load(open(f'{P}/rosto.json')) if os.path.exists(f'{P}/rosto.json') else [[540, 870, 420]] * int(dur * 30 + 1)
keys = [k.upper() for k in json.load(open(f'{P}/destaques.json'))] if os.path.exists(f'{P}/destaques.json') else None
sent = []; cur = []
for i, w in enumerate(W):
    cur.append(i)
    if re.search(r'[.?!]$', w[2]): sent.append(cur); cur = []
if cur: sent.append(cur)
clean = lambda s: re.sub(r'[^\wÀ-ÿ]', '', s).upper()
HL = []
for s in sent:
    up = [clean(W[i][2]) for i in s]
    if keys:
        for k in keys:
            if k in up: HL.append(s[up.index(k)]); break
    else:
        j = max(range(len(s)), key=lambda k: len(up[k])); HL.append(s[j])
G = []; cur = []
for i, w in enumerate(W):
    cur.append(i); nxt = W[i + 1] if i + 1 < len(W) else None
    if len(cur) >= 3 or re.search(r'[.,?!]$', w[2]) or sum(len(W[j][2]) for j in cur) > 15 or not nxt or nxt[0] - w[1] > 0.3: G.append(cur); cur = []
open(f'{R}/remotion/src/dados.ts', 'w').write(
    "// gerado por scripts/dados_remotion.py\n"
    f"export const DUR = {int(round(dur * 30))};\n"
    f"export const WORDS: [number, number, string][] = {json.dumps(W, ensure_ascii=False)};\n"
    f"export const HL: number[] = {json.dumps(HL)};\n"
    f"export const GROUPS: number[][] = {json.dumps(G)};\n"
    f"export const FACE: [number, number, number][] = {json.dumps(face)};\n")
p = f'{P}/plano.json'
if os.path.exists(p): open(f'{R}/remotion/src/plano.json', 'w').write(open(p).read())
print('dados.ts ok', len(W), 'palavras', len(G), 'grupos', round(dur, 2), 's')
