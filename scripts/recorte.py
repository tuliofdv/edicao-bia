"""uso: recorte.py <projeto>  — recorta o sujeito (RVM), rastreia o rosto e prepara o Remotion:
remotion/public/master.mp4, remotion/public/cut/00001.webp... e <projeto>/rosto.json"""
import onnxruntime as ort, numpy as np, cv2, os, sys, json, subprocess, glob, shutil
P = sys.argv[1]; R = os.path.join(os.path.dirname(__file__), '..'); PUB = f'{R}/remotion/public'
fr = f'{P}/quadros'; os.makedirs(fr, exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{P}/master.mp4', '-q:v', '2', f'{fr}/%05d.jpg'], check=True)
shutil.copy(f'{P}/master.mp4', f'{PUB}/master.mp4')
cut = f'{PUB}/cut'; shutil.rmtree(cut, ignore_errors=True); os.makedirs(cut)
s = ort.InferenceSession(f'{R}/models/rvm.onnx', providers=['CPUExecutionProvider'])
casc = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
rec = [np.zeros([1, 1, 1, 1], np.float32)] * 4; dr = np.array([0.25], np.float32); face = []; last = [540, 870, 420]
for f in sorted(glob.glob(f'{fr}/*.jpg')):
    im = cv2.imread(f)
    _, pha, *rec = s.run([], {'src': (im[:, :, ::-1].astype(np.float32) / 255).transpose(2, 0, 1)[None], 'r1i': rec[0], 'r2i': rec[1], 'r3i': rec[2], 'r4i': rec[3], 'downsample_ratio': dr})
    m = np.clip((pha[0, 0] - 0.08) / 0.84, 0, 1); m = cv2.GaussianBlur(m, (0, 0), 0.8)
    cv2.imwrite(f'{cut}/' + os.path.basename(f).replace('.jpg', '.webp'), np.dstack([im, (m * 255).astype(np.uint8)]), [cv2.IMWRITE_WEBP_QUALITY, 92])
    d = casc.detectMultiScale(cv2.resize(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), (270, 480)), 1.1, 5, minSize=(50, 50))
    if len(d): x, y, w, h = max(d, key=lambda r: r[2]); last = [(x + w / 2) * 4, (y + h / 2) * 4, w * 4]
    face.append(last)
face = np.array(face, float); k = np.ones(9) / 9
for c in range(3): face[:, c] = np.convolve(np.pad(face[:, c], 4, mode='edge'), k, 'valid')
json.dump(face.round(1).tolist(), open(f'{P}/rosto.json', 'w'))
print('recorte ok', len(face), 'quadros')
