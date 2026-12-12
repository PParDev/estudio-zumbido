import React from 'react';
import {Composition} from 'remotion';
import {EscenaOferta} from './EscenaOferta';
export const PruebasRoot:React.FC=()=> <>
 <Composition id="RecortesPop15s" component={EscenaOferta} defaultProps={{style:'recortes' as const}} durationInFrames={450} fps={30} width={1080} height={1920}/>
 <Composition id="MarionetaMesa15s" component={EscenaOferta} defaultProps={{style:'marioneta' as const}} durationInFrames={450} fps={30} width={1080} height={1920}/>
 </>;