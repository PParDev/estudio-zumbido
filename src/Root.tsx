// Composiciones del Estudio Zumbido: una por cinta.
import React from 'react';
import { Composition } from 'remotion';
import { TurnoSiguiente, ANCHO, ALTO } from './liminal/turno-siguiente/TurnoSiguiente';
import { CUADROS, FPS } from './liminal/turno-siguiente/tiempos';
import { TurnoSiguiente90, CUADROS as CUADROS_90, FPS as FPS_90, ANCHO as ANCHO_90, ALTO as ALTO_90 } from './liminal/turno-siguiente-90/TurnoSiguiente90';
import { TurnoSiguienteNarrado, CUADROS as CUADROS_N, FPS as FPS_N, ANCHO as ANCHO_N, ALTO as ALTO_N } from './liminal/turno-siguiente-narrado/TurnoSiguienteNarrado';
import { ClienteDetras, CUADROS as CUADROS_CD, FPS as FPS_CD, ANCHO as ANCHO_CD, ALTO as ALTO_CD } from './liminal/cliente-detras/ClienteDetras';
import { NivelMenos4, CUADROS as CUADROS_NM4, FPS as FPS_NM4, ANCHO as ANCHO_NM4, ALTO as ALTO_NM4 } from './liminal/nivel-menos-4/NivelMenos4';
import { Sobrepeso, CUADROS as CUADROS_SP, FPS as FPS_SP, ANCHO as ANCHO_SP, ALTO as ALTO_SP } from './liminal/sobrepeso/Sobrepeso';
import { TunelLavado1, CUADROS as CUADROS_TL1, FPS as FPS_TL1, ANCHO as ANCHO_TL1, ALTO as ALTO_TL1 } from './liminal/tunel-lavado-1/TunelLavado1';
import { TunelLavado2, CUADROS as CUADROS_TL2, FPS as FPS_TL2, ANCHO as ANCHO_TL2, ALTO as ALTO_TL2 } from './liminal/tunel-lavado-2/TunelLavado2';
import { PocosAerogenerador, CUADROS as CUADROS_PA, FPS as FPS_PA, ANCHO as ANCHO_PA, ALTO as ALTO_PA } from './pocos/aerogenerador/PocosAerogenerador';
import { PocosSaturacion, CUADROS as CUADROS_PS, FPS as FPS_PS, ANCHO as ANCHO_PS, ALTO as ALTO_PS } from './pocos/saturacion/PocosSaturacion';
import { PocosMina, CUADROS as CUADROS_PM, FPS as FPS_PM, ANCHO as ANCHO_PM, ALTO as ALTO_PM } from './pocos/mina/PocosMina';
import { PocosNochePolar, CUADROS as CUADROS_PNP, FPS as FPS_PNP, ANCHO as ANCHO_PNP, ALTO as ALTO_PNP } from './pocos/noche-polar/PocosNochePolar';
import { DudasTiloPrueba, CUADROS as CUADROS_DTP, FPS as FPS_DTP, ANCHO as ANCHO_DTP, ALTO as ALTO_DTP } from './dudas/pan-tostado/prueba/DudasTiloPrueba';
import { DudasPanTostado, CUADROS as CUADROS_DPT, FPS as FPS_DPT, ANCHO as ANCHO_DPT, ALTO as ALTO_DPT } from './dudas/pan-tostado/DudasPanTostado';
import { DudasLuzApagada, CUADROS as CUADROS_DLA, FPS as FPS_DLA, ANCHO as ANCHO_DLA, ALTO as ALTO_DLA } from './dudas/luz-apagada/DudasLuzApagada';
import { DudasNube, CUADROS as CUADROS_DNU, FPS as FPS_DNU, ANCHO as ANCHO_DNU, ALTO as ALTO_DNU } from './dudas/nube/DudasNube';
import { DudasDedosArrugados, CUADROS as CUADROS_DDA, FPS as FPS_DDA, ANCHO as ANCHO_DDA, ALTO as ALTO_DDA } from './dudas/dedos-arrugados/DudasDedosArrugados';
import { DudasLuna, CUADROS as CUADROS_DLU, FPS as FPS_DLU, ANCHO as ANCHO_DLU, ALTO as ALTO_DLU } from './dudas/luna/DudasLuna';
import { DudasCielo, CUADROS as CUADROS_DCI, FPS as FPS_DCI, ANCHO as ANCHO_DCI, ALTO as ALTO_DCI } from './dudas/cielo/DudasCielo';
import { DudasCaracol, CUADROS as CUADROS_DCA, FPS as FPS_DCA, ANCHO as ANCHO_DCA, ALTO as ALTO_DCA } from './dudas/caracol/DudasCaracol';
import { DudasCebolla, CUADROS as CUADROS_DCE, FPS as FPS_DCE, ANCHO as ANCHO_DCE, ALTO as ALTO_DCE } from './dudas/cebolla/DudasCebolla';
import { DudasHielo, CUADROS as CUADROS_DHI, FPS as FPS_DHI, ANCHO as ANCHO_DHI, ALTO as ALTO_DHI } from './dudas/hielo/DudasHielo';
import { DudasMarSalado, CUADROS as CUADROS_DMS, FPS as FPS_DMS, ANCHO as ANCHO_DMS, ALTO as ALTO_DMS } from './dudas/mar-salado/DudasMarSalado';
import { DudasAranas, CUADROS as CUADROS_DAR, FPS as FPS_DAR, ANCHO as ANCHO_DAR, ALTO as ALTO_DAR } from './dudas/aranas/DudasAranas';
import { DudasUnas, CUADROS as CUADROS_DUN, FPS as FPS_DUN, ANCHO as ANCHO_DUN, ALTO as ALTO_DUN } from './dudas/unas/DudasUnas';
import { DudasAcaros, CUADROS as CUADROS_DAC, FPS as FPS_DAC, ANCHO as ANCHO_DAC, ALTO as ALTO_DAC } from './dudas/acaros/DudasAcaros';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="TurnoSiguiente" component={TurnoSiguiente} durationInFrames={CUADROS} fps={FPS} width={ANCHO} height={ALTO} />
    <Composition id="TurnoSiguiente90" component={TurnoSiguiente90} durationInFrames={CUADROS_90} fps={FPS_90} width={ANCHO_90} height={ALTO_90} />
    <Composition id="TurnoSiguienteNarrado" component={TurnoSiguienteNarrado} durationInFrames={CUADROS_N} fps={FPS_N} width={ANCHO_N} height={ALTO_N} />
    <Composition id="ClienteDetras" component={ClienteDetras} durationInFrames={CUADROS_CD} fps={FPS_CD} width={ANCHO_CD} height={ALTO_CD} />
    <Composition id="NivelMenos4" component={NivelMenos4} durationInFrames={CUADROS_NM4} fps={FPS_NM4} width={ANCHO_NM4} height={ALTO_NM4} />
    <Composition id="Sobrepeso" component={Sobrepeso} durationInFrames={CUADROS_SP} fps={FPS_SP} width={ANCHO_SP} height={ALTO_SP} />
    <Composition id="TunelLavado1" component={TunelLavado1} durationInFrames={CUADROS_TL1} fps={FPS_TL1} width={ANCHO_TL1} height={ALTO_TL1} />
    <Composition id="TunelLavado2" component={TunelLavado2} durationInFrames={CUADROS_TL2} fps={FPS_TL2} width={ANCHO_TL2} height={ALTO_TL2} />
    <Composition id="PocosAerogenerador" component={PocosAerogenerador} durationInFrames={CUADROS_PA} fps={FPS_PA} width={ANCHO_PA} height={ALTO_PA} />
    <Composition id="PocosSaturacion" component={PocosSaturacion} durationInFrames={CUADROS_PS} fps={FPS_PS} width={ANCHO_PS} height={ALTO_PS} />
    <Composition id="PocosMina" component={PocosMina} durationInFrames={CUADROS_PM} fps={FPS_PM} width={ANCHO_PM} height={ALTO_PM} />
    <Composition id="PocosNochePolar" component={PocosNochePolar} durationInFrames={CUADROS_PNP} fps={FPS_PNP} width={ANCHO_PNP} height={ALTO_PNP} />
    <Composition id="DudasTiloPrueba" component={DudasTiloPrueba} durationInFrames={CUADROS_DTP} fps={FPS_DTP} width={ANCHO_DTP} height={ALTO_DTP} />
    <Composition id="DudasPanTostado" component={DudasPanTostado} durationInFrames={CUADROS_DPT} fps={FPS_DPT} width={ANCHO_DPT} height={ALTO_DPT} />
    <Composition id="DudasLuzApagada" component={DudasLuzApagada} durationInFrames={CUADROS_DLA} fps={FPS_DLA} width={ANCHO_DLA} height={ALTO_DLA} />
    <Composition id="DudasNube" component={DudasNube} durationInFrames={CUADROS_DNU} fps={FPS_DNU} width={ANCHO_DNU} height={ALTO_DNU} />
    <Composition id="DudasDedosArrugados" component={DudasDedosArrugados} durationInFrames={CUADROS_DDA} fps={FPS_DDA} width={ANCHO_DDA} height={ALTO_DDA} />
    <Composition id="DudasLuna" component={DudasLuna} durationInFrames={CUADROS_DLU} fps={FPS_DLU} width={ANCHO_DLU} height={ALTO_DLU} />
    <Composition id="DudasCielo" component={DudasCielo} durationInFrames={CUADROS_DCI} fps={FPS_DCI} width={ANCHO_DCI} height={ALTO_DCI} />
    <Composition id="DudasCaracol" component={DudasCaracol} durationInFrames={CUADROS_DCA} fps={FPS_DCA} width={ANCHO_DCA} height={ALTO_DCA} />
    <Composition id="DudasCebolla" component={DudasCebolla} durationInFrames={CUADROS_DCE} fps={FPS_DCE} width={ANCHO_DCE} height={ALTO_DCE} />
    <Composition id="DudasHielo" component={DudasHielo} durationInFrames={CUADROS_DHI} fps={FPS_DHI} width={ANCHO_DHI} height={ALTO_DHI} />
    <Composition id="DudasMarSalado" component={DudasMarSalado} durationInFrames={CUADROS_DMS} fps={FPS_DMS} width={ANCHO_DMS} height={ALTO_DMS} />
    <Composition id="DudasAranas" component={DudasAranas} durationInFrames={CUADROS_DAR} fps={FPS_DAR} width={ANCHO_DAR} height={ALTO_DAR} />
    <Composition id="DudasUnas" component={DudasUnas} durationInFrames={CUADROS_DUN} fps={FPS_DUN} width={ANCHO_DUN} height={ALTO_DUN} />
    <Composition id="DudasAcaros" component={DudasAcaros} durationInFrames={CUADROS_DAC} fps={FPS_DAC} width={ANCHO_DAC} height={ALTO_DAC} />
  </>
);
