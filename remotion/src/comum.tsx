import React, { useEffect, useState } from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, continueRender, delayRender, OffthreadVideo } from "remotion";
import { WORDS, HL, GROUPS, FACE } from "./dados";
import { ACC, INK, FONT, MONO } from "./brand";
import plano from "./plano.json";

export const FPS = 30;
export type Plano = typeof plano;
export const PL: any = plano;
export const sec = (s: number) => Math.round(s * FPS);
export const EO = Easing.bezier(0.23, 1, 0.32, 1);
export const EIO = Easing.bezier(0.77, 0, 0.175, 1);
export const ci = (f: number, a: number[], b: number[], e = EO) =>
  interpolate(f, a, b, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
export const pad = (n: number) => String(n).padStart(5, "0");
export const win = (frame: number, a: number, b: number, din = 9, dout = 7) =>
  Math.min(ci(frame, [sec(a), sec(a) + din], [0, 1]), ci(frame, [sec(b) - dout, sec(b)], [1, 0], EIO));

// fontes locais (public/*.woff2). Fonte da marca: instale @fontsource/<fonte> e copie os .woff2 para public/.
export const useFonts = () => {
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => {
    const slug = (s: string) => s.toLowerCase().replace(/\s+/g, "-");
    const list: [string, string][] = [[FONT, "400"], [FONT, "700"], [FONT, "900"], [MONO, "400"], [MONO, "700"]];
    Promise.all(list.map(([f, w]) => new FontFace(f, `url(${staticFile(`${slug(f)}-latin-${w}-normal.woff2`)})`, { weight: w })
      .load().then((x) => { document.fonts.add(x); }).catch(() => null))).then(() => continueRender(h));
  }, [h]);
};

export const faceAt = (frame: number) => FACE[Math.min(frame, FACE.length - 1)] || [540, 870, 420];
// punch-in alternando 100% / 108% a cada 2 s (primeiro em ~1,8 s)
export const punch = (frame: number, every = 60) => {
  if (frame < 55) return 1.0;
  const k = Math.floor(frame / every), local = frame - k * every;
  const from = k % 2 ? 1.0 : 1.08, to = k % 2 ? 1.08 : 1.0;
  return interpolate(local, [0, 5], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EO });
};
export const place = (fx: number, fy: number, x: number, y: number, s: number): React.CSSProperties => ({
  transformOrigin: "0 0", transform: `translate(${x - fx * s}px, ${y - fy * s}px) scale(${s})`,
});
const EDGE = "linear-gradient(to right, transparent 0%, #000 9%, #000 91%, transparent 100%)";
export const Cut: React.FC<{ frame: number; style?: React.CSSProperties }> = ({ frame, style }) => (
  <Img src={staticFile(`cut/${pad(frame + 1)}.webp`)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, maskImage: EDGE, WebkitMaskImage: EDGE, ...style }} />
);
export const Full: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <OffthreadVideo src={staticFile("master.mp4")} muted style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, ...style }} />
);

// legenda palavra por palavra (máx. 3), 1 destaque por frase
export const Legenda: React.FC<{ y: number; size?: number; fim?: number; style?: React.CSSProperties; peso?: number }> = ({ y, size = 64, fim = 1e9, style, peso = 700 }) => {
  const frame = useCurrentFrame(); const t = frame / FPS;
  const g = GROUPS.find((g) => t >= WORDS[g[0]][0] - 0.06 && t < WORDS[g[g.length - 1]][1] + 0.2);
  if (!g || t >= fim) return null;
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: y, display: "flex", justifyContent: "center", gap: size * 0.28, ...style }}>
      {g.map((i) => {
        const p = ci(frame, [sec(WORDS[i][0]) - 2, sec(WORDS[i][0]) + 3], [0, 1]);
        return <span key={i} style={{ fontFamily: FONT, fontWeight: peso, fontSize: size, textTransform: "uppercase", color: HL.includes(i) ? ACC : INK, opacity: p, translate: `0 ${(1 - p) * 14}px`, whiteSpace: "nowrap", textShadow: "0 3px 12px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.9)" }}>{WORDS[i][2].replace(/[.,?!]/g, "")}</span>;
      })}
    </div>
  );
};

// título do gancho (aparece em até 0,3 s). PL.titulo = {l1, l2, dest}
export const TituloGancho: React.FC<{ top?: number; size?: number; glass?: boolean }> = ({ top = 300, size = 100, glass }) => {
  const frame = useCurrentFrame(); const T = PL.titulo; if (!T) return null;
  const ate = PL.revela ?? 3.5;
  const out = ci(frame, [sec(ate) - 6, sec(ate) + 2], [1, 0], EIO);
  if (frame > sec(ate) + 2) return null;
  const l1 = ci(frame, [0, 7], [0, 1]), l2 = ci(frame, [3, 9], [0, 1]);
  const box: React.CSSProperties = glass ? { opacity: l1, background: "rgba(255,255,255,0.10)", border: "1.5px solid rgba(255,255,255,0.35)", backdropFilter: "blur(18px)", borderRadius: 34, padding: "26px 40px" } : {};
  const sh = "0 6px 30px rgba(0,0,0,0.6)";
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: out }}>
      <div style={{ textAlign: "center", ...box }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1, color: INK, opacity: l1, textShadow: sh }}>{T.l1}</div>
        {(T.l2 || T.dest) && <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.05, color: INK, opacity: l2, textShadow: sh }}>{T.l2} <span style={{ color: ACC }}>{T.dest}</span></div>}
      </div>
    </div>
  );
};

export const Rotulo: React.FC<{ text: string; style?: React.CSSProperties }> = ({ text, style }) => (
  <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 3, textTransform: "uppercase", color: ACC, ...style }}>{text}</div>
);
export const Pilula: React.FC<{ text: string; p: number; solid?: boolean; size?: number; style?: React.CSSProperties }> = ({ text, p, solid, size = 44, style }) => (
  <div style={{ display: "inline-flex", padding: `${size * 0.34}px ${size * 0.7}px`, borderRadius: 999, background: solid ? ACC : `${ACC}22`, border: `2px solid ${ACC}`, color: solid ? "#04121C" : INK, fontFamily: FONT, fontWeight: 900, fontSize: size, opacity: p, scale: String(0.9 + 0.1 * p), whiteSpace: "nowrap", ...style }}>{text}</div>
);

// pílulas do trecho final + CTA (PL.final, PL.cta)
export const Final: React.FC<{ glass?: boolean }> = ({ glass }) => {
  const frame = useCurrentFrame(); const t = frame / FPS; const F = PL.final; const C = PL.cta;
  return (<>
    {F && t >= F.a && (!C || t < C.a) && (
      <div style={{ position: "absolute", top: 290, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        {F.pilulas.filter((x: any) => t >= x[1] && (x[3] === undefined || t < x[3])).map((x: any, k: number) =>
          <Pilula key={k} text={x[0]} solid={!!x[2]} size={k === 0 ? 48 : 40} p={ci(frame, [sec(x[1]), sec(x[1]) + 10], [0, 1])} style={glass && !x[2] ? { background: "rgba(255,255,255,0.14)", backdropFilter: "blur(18px)" } : undefined} />)}
      </div>)}
    {C && <CTA glass={glass} />}
  </>);
};
export const CTA: React.FC<{ glass?: boolean; top?: number }> = ({ glass, top = 1260 }) => {
  const frame = useCurrentFrame(); const C = PL.cta; const p = ci(frame, [sec(C.a), sec(C.a) + 10], [0, 1]);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top, opacity: p, translate: `0 ${(1 - p) * 40}px` }}>
      <div style={{ borderRadius: 32, padding: "30px 40px", display: "flex", alignItems: "center", gap: 28, background: glass ? "rgba(255,255,255,0.12)" : "rgba(6,12,22,0.88)", border: `2px solid ${glass ? "rgba(255,255,255,0.45)" : ACC}`, backdropFilter: glass ? "blur(20px)" : undefined }}>
        <svg width="62" height="80" viewBox="0 0 62 80"><path d="M4 4h54v72L31 58 4 76z" fill={ACC} /></svg>
        <div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 54, color: INK, lineHeight: 1.05 }}>{C.l1}</div>
          {C.l2 && <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 54, color: ACC, lineHeight: 1.05 }}>{C.l2}</div>}
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: INK, opacity: 0.85, marginTop: 10 }}>{C.handle}</div>
        </div>
      </div>
    </div>
  );
};
export const Grao: React.FC = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: 0.05, backgroundImage: `repeating-radial-gradient(circle at ${(frame * 37) % 100}% ${(frame * 53) % 100}%, #fff 0 1px, transparent 1px 3px)`, mixBlendMode: "overlay" }} />;
};
