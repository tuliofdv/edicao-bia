import React from "react";
import { useCurrentFrame } from "remotion";
import { ACC, INK, FONT, MONO } from "./brand";
import { sec, ci, Rotulo, Pilula } from "./comum";

/* Tipos de cartão do plano.json (campo "tipo"):
  titulo:    { rotulo?, texto, dest? }                         título grande com parte em destaque
  digitando: { texto, resposta?, t_resposta? }                  caixa digitando "O gato subiu no ____"
  barras:    { titulo?, itens: [[nome, 0..1]], t?, rotulo? }   barras de probabilidade/comparação ("exemplo ilustrativo")
  lista:     { titulo, itens: [[texto, t]] }                   itens com check aparecendo no tempo de cada um
  sequencia: { titulo, itens: [texto...], t }                  palavras em fila com seta (a última acesa)
  pilulas:   { titulo?, itens: [[texto, t, solido?]] }
  comparar:  { de, para, t }                                    risca "de" e revela "para"
  icone:     { icone: "cerebro"|"escudo"|"alerta"|"pessoas", titulo, dest? }
*/
type V = "A" | "C";
const box = (v: V, r = 18): React.CSSProperties => v === "C"
  ? { background: "rgba(255,255,255,0.12)", border: "1.5px solid rgba(255,255,255,0.4)", backdropFilter: "blur(22px)", borderRadius: r * 1.8 }
  : { background: "rgba(4,10,18,0.9)", border: `2px solid ${ACC}`, borderRadius: r };
const H: React.FC<{ s: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ s, children, style }) =>
  <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: s, color: INK, lineHeight: 1.08, ...style }}>{children}</div>;
const D: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: ACC }}>{children}</span>;

const Icone: React.FC<{ n: string }> = ({ n }) => {
  const f = useCurrentFrame();
  if (n === "cerebro") return <svg width="170" height="150" viewBox="0 0 170 150">{[[60, 60, 46], [105, 55, 44], [55, 100, 40], [110, 98, 42], [83, 78, 38]].map(([x, y, r], k) => <circle key={k} cx={x} cy={y} r={r} fill="none" stroke={ACC} strokeWidth="6" opacity={0.5 + 0.5 * Math.sin(f / 8 + k)} />)}</svg>;
  if (n === "escudo") return <svg width="160" height="190" viewBox="0 0 170 200"><path d="M85 8 L158 36 V96 Q158 160 85 192 Q12 160 12 96 V36 Z" fill="none" stroke={ACC} strokeWidth="8" /><path d="M48 104 L76 132 L126 72" fill="none" stroke={ACC} strokeWidth="12" strokeLinecap="round" /></svg>;
  if (n === "alerta") return <svg width="150" height="132" viewBox="0 0 70 62"><path d="M35 4 L66 58 H4 Z" fill="none" stroke={ACC} strokeWidth="5" strokeLinejoin="round" /><rect x="32" y="22" width="6" height="18" fill={ACC} /><rect x="32" y="45" width="6" height="6" fill={ACC} /></svg>;
  return <svg width="220" height="130" viewBox="0 0 220 130">{[0, 1, 2].map((k) => <g key={k} transform={`translate(${40 + k * 70},90)`}><circle cy="-40" r="20" fill={INK} /><path d="M-32 30 Q-32 -8 0 -8 Q32 -8 32 30 Z" fill={INK} /></g>)}</svg>;
};

export const Cartao: React.FC<{ c: any; p: number; v: V }> = ({ c, p, v }) => {
  const frame = useCurrentFrame();
  const a = sec(c.a);
  if (c.tipo === "titulo") return (
    <div style={{ opacity: p, textAlign: "center", maxWidth: 920 }}>
      {c.rotulo && <Rotulo text={c.rotulo} />}
      <H s={c.tamanho ?? 74} style={{ marginTop: 12 }}>{c.texto} {c.dest && <D>{c.dest}</D>}</H>
    </div>);
  if (c.tipo === "digitando") {
    const n = Math.max(0, Math.floor((frame - a) * 26 / 30)); const s = c.texto.slice(0, n);
    const r = c.t_resposta ? ci(frame, [sec(c.t_resposta), sec(c.t_resposta) + 8], [0, 1]) : 0;
    return (<div style={{ opacity: p, padding: "28px 36px", ...box(v), fontFamily: FONT, fontWeight: 900, fontSize: 62, color: INK, whiteSpace: "nowrap" }}>
      {s}{c.resposta !== undefined && <span style={{ display: "inline-block", minWidth: 220, marginLeft: 16, borderBottom: `6px solid ${ACC}`, color: ACC, textAlign: "center" }}><span style={{ opacity: r }}>{r > 0 ? c.resposta : ""}</span>{r === 0 && Math.floor(frame / 8) % 2 === 0 && n >= c.texto.length ? "|" : ""}</span>}
    </div>);
  }
  if (c.tipo === "barras") {
    const t0 = sec(c.t ?? c.a);
    return (<div style={{ opacity: p, display: "flex", flexDirection: "column", gap: 24 }}>
      {c.titulo && <H s={56}>{c.titulo}</H>}
      {c.itens.map(([l, val]: [string, number], i: number) => {
        const g = ci(frame, [t0 + i * 4, t0 + i * 4 + 18], [0, 1]); const top = i === 0;
        return (<div key={l} style={{ display: "flex", alignItems: "center", gap: 20, opacity: ci(frame, [t0 - 6 + i * 4, t0 + 6 + i * 4], [0, 1]) }}>
          <div style={{ width: 200, textAlign: "right", fontFamily: FONT, fontWeight: 900, fontSize: 44, color: top ? ACC : INK }}>{l}</div>
          <div style={{ width: 460, height: 60, borderRadius: v === "C" ? 30 : 8, background: "rgba(255,255,255,0.08)", border: `1.5px solid ${v === "C" ? "rgba(255,255,255,0.3)" : ACC + "55"}` }}>
            <div style={{ width: `${Math.max(2, val * g * 100)}%`, height: "100%", borderRadius: v === "C" ? 30 : 8, background: top ? ACC : "#5E7890", boxShadow: top ? `0 0 30px ${ACC}88` : undefined }} />
          </div></div>);
      })}
      {c.rotulo !== null && <Rotulo text={c.rotulo ?? "exemplo ilustrativo"} style={{ alignSelf: "flex-end", color: INK, opacity: 0.75, fontSize: 22 }} />}
    </div>);
  }
  if (c.tipo === "lista") return (
    <div style={{ opacity: p, width: 900 }}>
      <Rotulo text={c.titulo} style={{ fontSize: 34, marginBottom: 20 }} />
      {c.itens.map(([s, t]: [string, number], k: number) => {
        const q = ci(frame, [sec(t) - 3, sec(t) + 7], [0, 1]); if (q <= 0) return null;
        return (<div key={k} style={{ display: "flex", alignItems: "center", gap: 22, padding: "18px 24px", marginBottom: 16, opacity: q, translate: `${(1 - q) * 60}px 0`, ...box(v, 16) }}>
          <svg width="44" height="44" viewBox="0 0 44 44"><circle cx="22" cy="22" r="22" fill={ACC} /><path d="M12 23 L19 30 L32 14" stroke="#04121C" strokeWidth="5" fill="none" strokeLinecap="round" /></svg>
          <H s={46}>{s}</H></div>);
      })}
    </div>);
  if (c.tipo === "sequencia") return (
    <div style={{ opacity: p, width: 920 }}>
      <H s={58}>{c.titulo}</H>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 40, flexWrap: "wrap" }}>
        {c.itens.map((w: string, k: number) => { const q = ci(frame, [sec(c.t ?? c.a) + k * 9, sec(c.t ?? c.a) + k * 9 + 10], [0, 1]); const last = k === c.itens.length - 1;
          return (<React.Fragment key={k}>{k > 0 && <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 50, color: ACC, opacity: q }}>→</span>}
            <div style={{ padding: "16px 22px", fontFamily: FONT, fontWeight: 900, fontSize: 44, color: last ? "#04121C" : INK, opacity: q, ...(last ? { background: ACC, borderRadius: v === "C" ? 26 : 10 } : box(v, 10)) }}>{w}</div></React.Fragment>); })}
      </div>
    </div>);
  if (c.tipo === "pilulas") return (
    <div style={{ opacity: p, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      {c.titulo && <H s={58}>{c.titulo}</H>}
      {c.itens.map((x: any, k: number) => <Pilula key={k} text={x[0]} solid={!!x[2]} p={ci(frame, [sec(x[1]), sec(x[1]) + 10], [0, 1])} />)}
    </div>);
  if (c.tipo === "comparar") {
    const s = ci(frame, [sec(c.t), sec(c.t) + 10], [0, 1]), r = ci(frame, [sec(c.t) + 12, sec(c.t) + 22], [0, 1]);
    return (<div style={{ opacity: p, textAlign: "center" }}>
      <div style={{ position: "relative", display: "inline-block", fontFamily: FONT, fontWeight: 900, fontSize: 74, color: INK, opacity: 1 - 0.45 * s }}>{c.de}
        <div style={{ position: "absolute", left: 0, top: "52%", height: 10, width: `${s * 100}%`, background: ACC, borderRadius: 5 }} /></div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 108, color: ACC, opacity: r, scale: String(0.85 + 0.15 * r) }}>{c.para}</div>
    </div>);
  }
  if (c.tipo === "icone") return (
    <div style={{ opacity: p, display: "flex", alignItems: "center", gap: 34, maxWidth: 920 }}>
      <Icone n={c.icone} />
      <div>{c.rotulo && <Rotulo text={c.rotulo} />}<H s={60}>{c.titulo} {c.dest && <D>{c.dest}</D>}</H></div>
    </div>);
  return <div style={{ fontFamily: MONO, color: INK }}>tipo desconhecido: {c.tipo}</div>;
};
