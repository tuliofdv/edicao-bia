"""Bônus: "passar a roupa" (tira amassados da camiseta). uso: passar_roupa.py <pasta_png_entrada> <pasta_saida>"""
import cv2, numpy as np, sys, os, glob
import onnxruntime as ort
import os
R = os.path.join(os.path.dirname(__file__), '..', 'models', 'rvm.onnx')
sess = ort.InferenceSession(R, providers=['CPUExecutionProvider'])
casc = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

def nblur(x, m, s):
    a = cv2.GaussianBlur(x * m, (0, 0), s); b = cv2.GaussianBlur(m, (0, 0), s)
    return a / np.maximum(b, 1e-4)

def iron(im, pha, face, strength=0.93):
    lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
    L = lab[..., 0]
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(np.float32)
    S = hsv[..., 1] / 255; V = hsv[..., 2] / 255; Hh = hsv[..., 0]
    skin = (((Hh < 12) | (Hh > 165)) & (S > 0.37) & (V > 0.28)).astype(np.uint8)
    fx, fy, fw = face
    yy = np.arange(im.shape[0])[:, None] * np.ones((1, im.shape[1]))
    chin = fy + 0.55 * fw
    shirt = ((S < 0.37) & (V > 0.22) & (V < 0.92) & (pha > 0.6) & (yy > chin)).astype(np.uint8)
    # protect neckline/skin border, beard and logo
    prot = cv2.dilate(skin, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(fw * 0.16) | 1,) * 2))
    logo = cv2.dilate(((V < 0.16) & (pha > 0.5) & (yy > chin + 0.3 * fw)).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25)))
    prot = prot | logo
    m = (shirt & (1 - prot)).astype(np.float32)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    m = cv2.GaussianBlur(m, (0, 0), 6) * m  # soft inner edges
    m = cv2.GaussianBlur(m, (0, 0), 3)
    sh = (shirt > 0).astype(np.float32)
    L8 = np.clip(L, 0, 255).astype(np.uint8); Lf = nblur(L, sh, 1.0)
    ep = cv2.edgePreservingFilter(cv2.cvtColor(np.clip(Lf,0,255).astype(np.uint8), cv2.COLOR_GRAY2BGR), flags=1, sigma_s=120, sigma_r=0.12)[..., 0].astype(np.float32)
    base = nblur(ep, sh, 6)          # broad lighting incl. hard light/shadow edges
    mid = nblur(L, sh, 2.2)          # keep fine fabric grain above this
    fine = L - mid
    wr = mid - base                  # wrinkle band
    newL = base + wr * (1 - strength) + fine * 0.9
    out = lab.copy(); out[..., 0] = L * (1 - m) + newL * m
    return cv2.cvtColor(np.clip(out, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR), m

if __name__ == '__main__':
    src, dst = sys.argv[1], sys.argv[2]
    os.makedirs(dst, exist_ok=True)
    files = sorted(glob.glob(src + '/*.png'))
    rec = [np.zeros([1, 1, 1, 1], np.float32)] * 4; dr = np.array([0.25], np.float32)
    last = None; F = []
    for f in files:
        im = cv2.imread(f)
        g = cv2.resize(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), (270, 480))
        d = casc.detectMultiScale(g, 1.1, 5, minSize=(50, 50))
        if len(d): x, y, w, h = max(d, key=lambda r: r[2]); cur = np.array([(x + w / 2) * 4, (y + h / 2) * 4, w * 4.0])
        else: cur = last
        last = cur if last is None else last * 0.6 + cur * 0.4
        x = im[:, :, ::-1].astype(np.float32)[None].transpose(0, 3, 1, 2) / 255
        _, pha, *rec = sess.run([], {'src': x, 'r1i': rec[0], 'r2i': rec[1], 'r3i': rec[2], 'r4i': rec[3], 'downsample_ratio': dr})
        out, m = iron(im, pha[0, 0], last)
        cv2.imwrite(os.path.join(dst, os.path.basename(f)), out)
