import React from 'react';
import {Composition} from 'remotion';
import {Noticiero} from './Noticiero';
export const Root: React.FC=()=> <Composition id="AlGranoPiloto" component={Noticiero} width={1080} height={1920} fps={30} durationInFrames={2400}/>;