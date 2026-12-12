import React from 'react';
import {Composition,useCurrentFrame,useVideoConfig} from 'remotion';
import {FramePez,PezImagenRoot} from './FramePez';
import {poseAnimada} from './actuacion-pez';
const AnimacionPez:React.FC=()=>{
 const frame=useCurrentFrame(),{fps}=useVideoConfig();
 return <FramePez acabado="suavizada" prefijo="pez-animacion-" pose={poseAnimada(frame,fps)}/>;
};
export const PezAnimacionRoot:React.FC=()=> <>
 <PezImagenRoot/>
 <Composition id="PezSuavizadoPrueba10s" component={AnimacionPez} width={1080} height={1920} fps={30} durationInFrames={300}/>
 </>;
