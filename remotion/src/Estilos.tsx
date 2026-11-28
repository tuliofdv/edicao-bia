import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ACC, BG, INK, FONT } from "./brand";
import { WORDS, GROUPS, HL } from "./dados";
import { PL, FPS, sec, ci, EIO, win, faceAt, punch, place, Cut, Full, Legenda, TituloGancho, Final, Grao, useFonts } from "./comum";
import { Cartao } from "./Cartoes";

const T = () => ({ revela: PL.revela ?? 3.5, fim: PL.final?.a ?? 1e9, cta: PL.cta?.a ?? 1e9 });
const cartoes: any[] = PL.cartoes ?? [];

// Fundo conforme PL.fundo: "original" | "escurecido" | "escuro"
const Fundo: React.FC<{ modo?: string }> = ({ modo }) => {
  const m = modo ?? PL.fundo ?? "escuro";
  if (m === "original") return <Full />;
  if (m === "escurecido") return <Full style={{ filter: "blur(30px) brightness(0.32) saturate(0.7)", scale: "1.15" }} />;
  return <AbsoluteFill style={{ background: `radial-gradient(900px 1000px at 50% 50%, ${ACC}33 0%, ${BG} 70%)` }} />;
};
const Pessoa: React.FC<{ x?: number; y?: number; s: number; glow?: boolean }> = ({ x, y, s, glow }) => {
  const frame = useCurrentFrame(); const [fx, fy] = faceAt(frame);
  const usaRecorte = (PL.fundo ?? "escuro") !== "original";
  const st = { ...place(fx, fy, x ?? fx, y ?? fy, s), filter: glow ? `drop-shadow(0 0 30px ${ACC}66)` : "drop-shadow(0 20px 40px rgba(0,0,0,0.5))" };
  return usaRecorte ? <Cut frame={frame} style={st} /> : <Full style={st} />;
};
const Bloco: React.FC<{ c: any; p: number; v: "A" | "C" }> = ({ c, p, v }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
      <Cartao c={c} p={p} v={v} />
      {(c.junto ?? []).map((j: any, k: number) => <Cartao key={k} c={{ a: c.a, ...j }} p={p * ci(f, [sec(j.t ?? c.a) - 6, sec(j.t ?? c.a) + 4], [0, 1])} v={v} />)}
    </div>
  );
};
const split = (frame: number) => { const t = T(); return ci(frame, [sec(t.revela), sec(t.revela) + 13], [0, 1], EIO) * (1 - ci(frame, [sec(t.fim), sec(t.fim) + 13], [0, 1], EIO)); };

// 1) LIMPO: só a pessoa em plano cheio, zooms, legenda, título e final
export const Limpo: React.FC = () => {
  useFonts(); const f = useCurrentFrame(); const [, fy, fw] = faceAt(f); const z = punch(f);
  return (<AbsoluteFill style={{ background: BG }}><Fundo /><Pessoa s={z} />
    <TituloGancho /><Legenda y={Math.min(1500, fy * z + fw * z * 0.62 + 110)} fim={T().cta} /><Final /><Grao /></AbsoluteFill>);
};

// 2) TELA DIVIDIDA: explicação em cima (3D), pessoa embaixo
export const Dividido: React.FC = () => {
  useFonts(); const f = useCurrentFrame(); const [fx, fy, fw] = faceAt(f); const z = punch(f); const sp = split(f);
  const cx = fx + (540 - fx) * sp, cy = fy + (1330 - fy) * sp, cs = z * (1 - 0.24 * sp);
  return (<AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
    <Fundo modo={PL.fundo === "original" ? "escuro" : PL.fundo} />
    <Pessoa x={cx} y={cy} s={cs} glow />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 980, opacity: sp, translate: `0 ${(1 - sp) * -80}px`, background: `linear-gradient(180deg, ${BG} 0%, ${BG}EE 85%, ${BG}00 100%)` }}>
      <div style={{ position: "absolute", left: -400, right: -400, top: 560, height: 700, perspective: 600, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, transform: "rotateX(70deg)", transformOrigin: "50% 0%", backgroundImage: `linear-gradient(${ACC}55 2px, transparent 2px), linear-gradient(90deg, ${ACC}55 2px, transparent 2px)`, backgroundSize: "90px 90px", backgroundPosition: `0 ${(f * 3) % 90}px`, opacity: 0.5 }} />
      </div>
      {cartoes.map((c, k) => { const p = win(f, c.a, c.b); if (p <= 0) return null; const e = ci(f, [sec(c.a), sec(c.a) + 14], [0, 1]);
        return (<div key={k} style={{ position: "absolute", left: 0, right: 0, top: 270, height: 650, display: "flex", alignItems: "center", justifyContent: "center", perspective: 1200 }}>
          <div style={{ transform: `rotateX(${(1 - e) * 35}deg) translateZ(${(1 - e) * -300}px)`, transformOrigin: "50% 100%", scale: "1.1" }}><Bloco c={c} p={p} v="A" /></div></div>); })}
    </div>
    <div style={{ position: "absolute", left: 60, right: 60, top: 978, height: 4, background: ACC, opacity: sp, boxShadow: `0 0 20px ${ACC}`, scale: `${sp} 1` }} />
    <TituloGancho /><Legenda y={sp > 0.5 ? 1000 : Math.min(1500, fy * z + fw * z * 0.62 + 110)} size={sp > 0.5 ? 58 : 64} fim={T().cta} />
    <Final /><Grao /></AbsoluteFill>);
};

// 3) VIDRO: cartões de vidro sobre o ambiente escurecido
export const Vidro: React.FC = () => {
  useFonts(); const f = useCurrentFrame(); const [fx, fy, fw] = faceAt(f); const z = punch(f); const sp = split(f);
  const cy = fy + (1230 - fy) * sp, cx = fx + (540 - fx) * sp, cs = z * (1 - 0.12 * sp);
  return (<AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
    <Fundo modo="escurecido" />
    {[[180, 420, 380, ACC], [900, 760, 420, "#7A6CFF"], [300, 1500, 460, ACC]].map(([x, y, r, c], k) => <div key={k} style={{ position: "absolute", left: (x as number) + Math.sin(f / 50 + k) * 40 - (r as number) / 2, top: (y as number) - (r as number) / 2, width: r as number, height: r as number, borderRadius: "50%", background: c as string, opacity: 0.32, filter: "blur(90px)" }} />)}
    <Pessoa x={cx} y={cy} s={cs} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 260, height: 640, perspective: 1400, opacity: sp }}>
      {cartoes.map((c, k) => { const p = win(f, c.a, c.b, 12, 9); if (p <= 0) return null; const e = ci(f, [sec(c.a), sec(c.a) + 16], [0, 1]); const side = k % 2 ? 1 : -1;
        return (<div key={k} style={{ position: "absolute", left: 50, right: 50, top: 0, height: 640, display: "flex", alignItems: "center", justifyContent: "center", transform: `rotateY(${side * (1 - e) * 28}deg) translateX(${side * (1 - e) * 120}px)` }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 44, background: "linear-gradient(135deg, rgba(255,255,255,0.18), rgba(255,255,255,0.05))", border: "1.5px solid rgba(255,255,255,0.38)", backdropFilter: "blur(26px)", opacity: p }} />
          <div style={{ position: "relative", scale: "1.05" }}><Bloco c={c} p={p} v="C" /></div></div>); })}
    </div>
    <TituloGancho glass /><Legenda y={sp > 0.5 ? 1498 : Math.min(1520, fy * z + fw * z * 0.62 + 115)} size={sp > 0.5 ? 56 : 62} fim={T().cta} />
    <Final glass /><Grao /></AbsoluteFill>);
};

// 4) 3D IMERSIVO: palavras orbitando, legenda atrás da pessoa
const Chip: React.FC<{ t: string; on?: boolean }> = ({ t, on }) => <div style={{ padding: "12px 24px", borderRadius: 14, fontFamily: FONT, fontWeight: 900, fontSize: 42, whiteSpace: "nowrap", color: on ? "#04121C" : INK, background: on ? ACC : "rgba(8,20,34,0.75)", border: `2px solid ${on ? ACC : ACC + "77"}` }}>{t}</div>;
export const Imersivo3D: React.FC = () => {
  useFonts(); const f = useCurrentFrame(); const t = f / FPS; const [fx, fy, fw] = faceAt(f); const s = punch(f);
  const ringY = fy + fw * s * 0.95;
  const atual = cartoes.find((c) => t >= c.a && t < c.b);
  const chips: string[] = atual ? (atual.orbita ?? (atual.itens ? atual.itens.map((x: any) => (Array.isArray(x) ? x[0] : x)) : [])) : [];
  const pChips = atual ? win(f, atual.a, atual.b) : 0;
  const orbit = (front: boolean) => chips.map((w, i) => { const ang = i / chips.length * Math.PI * 2 + f * 0.012; const z = Math.cos(ang) * 320; if ((z > 0) !== front) return null; const k = 900 / (900 - z);
    return <div key={i} style={{ position: "absolute", left: fx + Math.sin(ang) * 440 * k, top: ringY + Math.cos(ang) * 80 * k, transform: `translate(-50%,-50%) scale(${k})`, opacity: pChips * (0.45 + 0.55 * (z / 320 + 1) / 2) }}><Chip t={w} on={i === 0} /></div>; });
  const g = GROUPS.find((g) => t >= WORDS[g[0]][0] - 0.06 && t < WORDS[g[g.length - 1]][1] + 0.2);
  const chars = g ? g.reduce((a, i) => a + WORDS[i][2].length, 0) : 1; const fs = Math.min(104, 980 / (chars * 0.66 + 1));
  const hero = atual && ["titulo", "digitando", "comparar"].includes(atual.tipo);
  return (<AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
    <Fundo modo="escuro" />
    {orbit(false)}
    <TituloGancho top={330} />
    {g && t >= T().revela && t < T().cta && <div style={{ position: "absolute", top: 445 + (104 - fs) * 0.8, left: 30, right: 30, display: "flex", justifyContent: "center", gap: fs * 0.25 }}>
      {g.map((i) => <span key={i} style={{ fontFamily: FONT, fontWeight: 700, fontSize: fs, textTransform: "uppercase", color: HL.includes(i) ? ACC : INK, opacity: ci(f, [sec(WORDS[i][0]) - 2, sec(WORDS[i][0]) + 4], [0, 1]), whiteSpace: "nowrap" }}>{WORDS[i][2].replace(/[.,?!]/g, "")}</span>)}</div>}
    <Cut frame={f} style={{ ...place(fx, fy, fx, fy, s), filter: `drop-shadow(0 0 40px ${ACC}77)` }} />
    {orbit(true)}
    {t < T().revela && <Legenda y={Math.min(1500, fy * s + fw * s * 0.62 + 115)} />}
    {hero && <div style={{ position: "absolute", top: 280, left: 0, right: 0, display: "flex", justifyContent: "center", scale: "0.8" }}><Cartao c={atual} p={pChips} v="A" /></div>}
    <Final /><Grao /></AbsoluteFill>);
};

// 5) TREND: só cortes no ritmo + zooms (sem cartões). Música ela coloca no Instagram.
export const Trend: React.FC = () => {
  useFonts(); const f = useCurrentFrame(); const [, fy, fw] = faceAt(f);
  const z = punch(f, Math.round((PL.ritmo ?? 1.5) * FPS));
  return (<AbsoluteFill style={{ background: "#000" }}><Pessoa s={z} />
    <TituloGancho />{PL.legenda !== false && <Legenda y={Math.min(1500, fy * z + fw * z * 0.62 + 110)} />}{PL.cta && <Final />}</AbsoluteFill>);
};

// 6) SÓ LEGENDA: vídeo original + legenda
export const SoLegenda: React.FC = () => {
  useFonts(); const f = useCurrentFrame(); const [, fy, fw] = faceAt(f);
  return (<AbsoluteFill style={{ background: "#000" }}><Full /><Legenda y={Math.min(1500, fy + fw * 0.62 + 110)} /></AbsoluteFill>);
};
