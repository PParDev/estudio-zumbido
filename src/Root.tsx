// Composiciones del Estudio Zumbido: una por cinta.
import React from 'react';
import { Composition } from 'remotion';
import { TurnoSiguiente, ANCHO, ALTO } from './liminal/turno-siguiente/TurnoSiguiente';
import { CUADROS, FPS } from './liminal/turno-siguiente/tiempos';
import { TurnoSiguiente90, CUADROS as CUADROS_90, FPS as FPS_90, ANCHO as ANCHO_90, ALTO as ALTO_90 } from './liminal/turno-siguiente-90/TurnoSiguiente90';
import { TurnoSiguienteNarrado, CUADROS as CUADROS_N, FPS as FPS_N, ANCHO as ANCHO_N, ALTO as ALTO_N } from './liminal/turno-siguiente-narrado/TurnoSiguienteNarrado';
import { ClienteDetras, CUADROS as CUADROS_CD, FPS as FPS_CD, ANCHO as ANCHO_CD, ALTO as ALTO_CD } from './liminal/cliente-detras/ClienteDetras';
import { NivelMenos4, CUADROS as CUADROS_NM4, FPS as FPS_NM4, ANCHO as ANCHO_NM4, ALTO as ALTO_NM4 } from './liminal/nivel-menos-4/NivelMenos4';
import { PocosAerogenerador, CUADROS as CUADROS_PA, FPS as FPS_PA, ANCHO as ANCHO_PA, ALTO as ALTO_PA } from './pocos/aerogenerador/PocosAerogenerador';
import { PocosSaturacion, CUADROS as CUADROS_PS, FPS as FPS_PS, ANCHO as ANCHO_PS, ALTO as ALTO_PS } from './pocos/saturacion/PocosSaturacion';
import { PocosMina, CUADROS as CUADROS_PM, FPS as FPS_PM, ANCHO as ANCHO_PM, ALTO as ALTO_PM } from './pocos/mina/PocosMina';
import { DudasTiloPrueba, CUADROS as CUADROS_DTP, FPS as FPS_DTP, ANCHO as ANCHO_DTP, ALTO as ALTO_DTP } from './dudas/pan-tostado/prueba/DudasTiloPrueba';
import { DudasPanTostado, CUADROS as CUADROS_DPT, FPS as FPS_DPT, ANCHO as ANCHO_DPT, ALTO as ALTO_DPT } from './dudas/pan-tostado/DudasPanTostado';
import { DudasLuzApagada, CUADROS as CUADROS_DLA, FPS as FPS_DLA, ANCHO as ANCHO_DLA, ALTO as ALTO_DLA } from './dudas/luz-apagada/DudasLuzApagada';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="TurnoSiguiente" component={TurnoSiguiente} durationInFrames={CUADROS} fps={FPS} width={ANCHO} height={ALTO} />
    <Composition id="TurnoSiguiente90" component={TurnoSiguiente90} durationInFrames={CUADROS_90} fps={FPS_90} width={ANCHO_90} height={ALTO_90} />
    <Composition id="TurnoSiguienteNarrado" component={TurnoSiguienteNarrado} durationInFrames={CUADROS_N} fps={FPS_N} width={ANCHO_N} height={ALTO_N} />
    <Composition id="ClienteDetras" component={ClienteDetras} durationInFrames={CUADROS_CD} fps={FPS_CD} width={ANCHO_CD} height={ALTO_CD} />
    <Composition id="NivelMenos4" component={NivelMenos4} durationInFrames={CUADROS_NM4} fps={FPS_NM4} width={ANCHO_NM4} height={ALTO_NM4} />
    <Composition id="PocosAerogenerador" component={PocosAerogenerador} durationInFrames={CUADROS_PA} fps={FPS_PA} width={ANCHO_PA} height={ALTO_PA} />
    <Composition id="PocosSaturacion" component={PocosSaturacion} durationInFrames={CUADROS_PS} fps={FPS_PS} width={ANCHO_PS} height={ALTO_PS} />
    <Composition id="PocosMina" component={PocosMina} durationInFrames={CUADROS_PM} fps={FPS_PM} width={ANCHO_PM} height={ALTO_PM} />
    <Composition id="DudasTiloPrueba" component={DudasTiloPrueba} durationInFrames={CUADROS_DTP} fps={FPS_DTP} width={ANCHO_DTP} height={ALTO_DTP} />
    <Composition id="DudasPanTostado" component={DudasPanTostado} durationInFrames={CUADROS_DPT} fps={FPS_DPT} width={ANCHO_DPT} height={ALTO_DPT} />
    <Composition id="DudasLuzApagada" component={DudasLuzApagada} durationInFrames={CUADROS_DLA} fps={FPS_DLA} width={ANCHO_DLA} height={ALTO_DLA} />
  </>
);
