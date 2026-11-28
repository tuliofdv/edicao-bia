import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { ACC, BG, INK, FONT, HANDLE } from "./brand";
import { PL, useFonts, Rotulo } from "./comum";

// Capa 1080x1920. Título dentro do corte 1:1 da grade (y 420..1500). PL.capa = { l1, l2, sub, barras?, foto? ("capa_foto.png" recortada), vidro? }
const glass: React.CSSProperties = { background: "linear-gradient(135deg, rgba(255,255,255,0.20), rgba(255,255,255,0.06))", border: "1.5px solid rgba(255,255,255,0.42)", backdropFilter: "blur(28px)", borderRadius: 44 };
export const Capa: React.FC = () => {
  useFonts(); const C = PL.capa ?? { l1: "TÍTULO", l2: "", sub: "" };
  const box = C.vidro ? { ...glass, padding: "40px 40px 34px" } : {};
  return (
    <AbsoluteFill style={{ background: `radial-gradient(900px 900px at 50% 52%, ${ACC}33 0%, ${BG} 72%)`, overflow: "hidden" }}>
      {C.foto && <Img src={staticFile(C.foto)} style={{ position: "absolute", left: 0, top: 1150, width: 1080 }} />}
      <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 30, color: INK, opacity: 0.8, letterSpacing: 4 }}>{HANDLE}</div>
      <div style={{ position: "absolute", top: 460, left: 70, right: 70, textAlign: "center", ...box }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 140, lineHeight: 0.95, color: INK, letterSpacing: -3 }}>{C.l1}</div>
        {C.l2 && <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 140, lineHeight: 0.95, color: INK, letterSpacing: -3 }}>{C.l2}</div>}
        {C.sub && <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 56, color: ACC, marginTop: 16 }}>{C.sub}</div>}
      </div>
      {C.barras && <div style={{ position: "absolute", top: 930, left: 120, right: 120, ...(C.vidro ? { ...glass, padding: 28 } : {}) }}>
        {C.barras.map(([l, v]: [string, number], i: number) => (
          <div key={l} style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 18 }}>
            <div style={{ width: 170, textAlign: "right", fontFamily: FONT, fontWeight: 900, fontSize: 40, color: i === 0 ? ACC : INK }}>{l}</div>
            <div style={{ flex: 1, height: 44, borderRadius: 22, background: "rgba(255,255,255,0.1)" }}><div style={{ width: `${Math.max(3, v * 100)}%`, height: "100%", borderRadius: 22, background: i === 0 ? ACC : "#5C7A90" }} /></div>
          </div>))}
        <Rotulo text="exemplo ilustrativo" style={{ textAlign: "right", color: INK, opacity: 0.7, fontSize: 22 }} />
      </div>}
    </AbsoluteFill>
  );
};
