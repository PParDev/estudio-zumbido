import React from 'react';
import {Composition,Img,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {FramePez} from '../pruebas-pez/FramePez';
import {poseRobot} from './actuacion-robot';
import {Robot} from './Robot';

const AnimacionRobot:React.FC=()=>{
 const frame=useCurrentFrame(),{fps}=useVideoConfig();
 return <>
 <Img src={staticFile('propuestas-personajes/10-robot-ferreteria.png')} style={{position:'absolute',width:1,height:1,opacity:0}}/>
 <FramePez acabado="suavizada" prefijo="robot-escenario-">
 <g filter="url(#robot-escenario-sombra)" transform="translate(-350 -550) scale(0.6445672192)">
 <Robot pose={poseRobot(frame,fps)} prefijo="robot-"/>
 </g>
 </FramePez>
 </>;
};
export const RobotAnimacionRoot:React.FC=()=> <Composition id="RobotFerreteriaPrueba10s" component={AnimacionRobot} width={1080} height={1920} fps={30} durationInFrames={300}/>;
