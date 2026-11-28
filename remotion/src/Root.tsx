import React from "react";
import { Composition, Still } from "remotion";
import { Limpo, Dividido, Vidro, Imersivo3D, Trend, SoLegenda } from "./Estilos";
import { Capa } from "./Capa";
import { DUR } from "./dados";

const V = { durationInFrames: Math.max(30, DUR), fps: 30, width: 1080, height: 1920 };
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Limpo" component={Limpo} {...V} />
    <Composition id="Dividido" component={Dividido} {...V} />
    <Composition id="Vidro" component={Vidro} {...V} />
    <Composition id="Imersivo3D" component={Imersivo3D} {...V} />
    <Composition id="Trend" component={Trend} {...V} />
    <Composition id="SoLegenda" component={SoLegenda} {...V} />
    <Still id="Capa" component={Capa} width={1080} height={1920} />
  </>
);
